defmodule SyntyrFixture.Router do
  use Phoenix.Router
  import Phoenix.LiveView.Router
  pipeline :browser do
    plug :accepts, ["html"]
    plug :fetch_session
    plug :put_root_layout, html: {SyntyrFixture.Layouts, :root}
    plug :protect_from_forgery
    plug :put_secure_browser_headers
  end
  scope "/" do
    pipe_through :browser
    live "/", SyntyrFixture.Campaign
    post "/reject", SyntyrFixture.MethodController, :reject
  end
end

defmodule SyntyrFixture.MethodController do
  use Phoenix.Controller, formats: [:html]
  def reject(conn, _params), do: send_resp(conn, 405, "Read-only fixture")
end
