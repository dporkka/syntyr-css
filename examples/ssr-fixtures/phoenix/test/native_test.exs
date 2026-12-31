defmodule SyntyrFixture.NativeTest do
  use ExUnit.Case, async: true
  import Phoenix.ConnTest
  import Phoenix.LiveViewTest
  @endpoint SyntyrFixture.Endpoint

  test "canonical template validates and saves using live events" do
    {:ok, view, html} = live(build_conn(), "/")
    assert html =~ "campaign-name"
    assert render_change(element(view, "#campaign-form"), %{"campaign" => %{"name" => ""}}) =~ "Name is required"
    assert has_element?(view, "#campaign-name[aria-invalid=true][aria-describedby=campaign-name-error]")
    assert render_submit(element(view, "#campaign-form"), %{"campaign" => %{"name" => "Campaign alpha"}}) =~ "Saved: Campaign alpha"
    refute has_element?(view, "#campaign-name-error")
  end

  test "hostile names are escaped in actual LiveView rendered status" do
    {:ok, view, _} = live(build_conn(), "/")
    html = render_submit(element(view, "#campaign-form"), %{"campaign" => %{"name" => "<b>hostile</b>"}})
    assert html =~ "&lt;b&gt;hostile&lt;/b&gt;"
    refute has_element?(view, "#campaign-status b")
  end

  test "canonical HEEx field escapes error, value and help" do
    html = render_component(&Syntyr.ServerComponents.field/1,
      id: "fixture-name", name: "name", label: "Campaign", value: "<b>hostile</b>",
      error: "<em>invalid</em>", help: "unused")
    assert html =~ "&lt;b&gt;hostile&lt;/b&gt;"
    assert html =~ "&lt;em&gt;invalid&lt;/em&gt;"
    assert html =~ ~s(aria-describedby="fixture-name-error")
    refute html =~ "<em>invalid</em>"
  end
end
