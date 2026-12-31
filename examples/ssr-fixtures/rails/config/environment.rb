require "bundler/setup"
require "rails"
require "action_controller/railtie"
require "action_view/railtie"
require "turbo-rails"

module SyntyrFixture
  class Application < Rails::Application
    config.load_defaults 8.1
    config.root = File.expand_path("..", __dir__)
    config.secret_key_base = SecureRandom.hex(48)
    config.eager_load = false
    config.consider_all_requests_local = false
    config.hosts = ["127.0.0.1", "localhost", "www.example.com"]
    config.public_file_server.enabled = true
    config.action_controller.allow_forgery_protection = true
    config.action_dispatch.show_exceptions = :all
    config.logger = Logger.new($stderr)
    config.log_level = :warn
  end
end
Rails.application.initialize!
Rails.application.routes.draw do
  get "/syntyr/projects", to: "syntyr_projects#index", as: :syntyr_projects
  post "/reject", to: "application#reject"
end
