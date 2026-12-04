require_relative "../config/environment"
require "minitest/autorun"
require "action_dispatch/testing/integration"
require "nokogiri"

class NativeTest < ActionDispatch::IntegrationTest
  def document
    Nokogiri::HTML(response.body)
  end

  def test_filtered_native_erb_and_frame_response
    get "/syntyr/projects", params: {q: "  AIRPORT  "}, headers: {"Turbo-Frame" => "syntyr-project-results"}
    assert_response :success
    assert_equal "AIRPORT", document.at_css("#syntyr-project-query")["value"]
    assert_equal 1, document.css("turbo-frame#syntyr-project-results tbody tr").length
    assert_includes document.at_css("tbody").text, "Airport displays"
    assert_equal "1 project found", document.at_css("[role=status]").text.strip
    assert_equal "Search projects", document.at_css("label[for=syntyr-project-query]").text.strip
  end

  def test_hostile_input_escapes_attribute
    hostile = '"><img src=x onerror=alert(1)>'
    get "/syntyr/projects", params: {q: hostile}
    assert_response :success
    assert_equal hostile, document.at_css("#syntyr-project-query")["value"]
    assert_empty document.css("img")
    assert_includes response.body, "No matching projects"
  end

  def test_query_bounds_and_array_input
    get "/syntyr/projects", params: {q: "x" * 120}
    assert_equal "x" * 100, document.at_css("#syntyr-project-query")["value"]
    get "/syntyr/projects", params: {q: ["airport"]}
    assert_equal "", document.at_css("#syntyr-project-query")["value"]
    assert_equal 3, document.css("tbody tr").length
  end

  def test_native_partial_escapes_and_disables
    html = ApplicationController.render(partial: "syntyr/button", locals: {label: "<b>unsafe</b>", primary: true, submit: true, disabled: true})
    node = Nokogiri::HTML.fragment(html).at_css("button")
    assert_equal "<b>unsafe</b>", node.text
    assert_empty node.css("b")
    assert_equal "submit", node["type"]
    assert node.key?("disabled")
  end

  def test_search_is_get_only_and_csrf_rejection_is_real
    post "/syntyr/projects", params: {q: "airport"}
    assert_response :not_found
    post "/reject", params: {name: "test"}
    assert_response :unprocessable_entity
  end
end
