defmodule SyntyrFixture.Endpoint do
  use Phoenix.Endpoint, otp_app: :syntyr_fixture
  @session_options [store: :cookie, key: "_syntyr_fixture", signing_salt: "fixture-session", same_site: "Lax"]
  socket "/live", Phoenix.LiveView.Socket, websocket: [connect_info: [session: @session_options]], longpoll: false
  plug Plug.Static, at: "/", from: :syntyr_fixture, only: ~w(assets)
  plug Plug.RequestId
  plug Plug.Parsers, parsers: [:urlencoded, :multipart, :json], pass: ["*/*"], json_decoder: Phoenix.json_library()
  plug Plug.Session, @session_options
  plug SyntyrFixture.Router
end
