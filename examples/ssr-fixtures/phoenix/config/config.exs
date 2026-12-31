import Config
config :phoenix, :json_library, Jason
config :syntyr_fixture, SyntyrFixture.Endpoint,
  url: [host: "127.0.0.1"],
  http: [ip: {127, 0, 0, 1}, port: 8123],
  adapter: Bandit.PhoenixAdapter,
  secret_key_base: :crypto.strong_rand_bytes(48) |> Base.encode64(),
  live_view: [signing_salt: "fixture-only"],
  pubsub_server: SyntyrFixture.PubSub,
  render_errors: [formats: [html: SyntyrFixture.ErrorHTML], layout: false],
  server: System.get_env("FIXTURE_SERVER") == "1"
config :logger, level: :warning
