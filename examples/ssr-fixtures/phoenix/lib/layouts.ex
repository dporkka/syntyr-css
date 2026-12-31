defmodule SyntyrFixture.Layouts do
  use Phoenix.Component
  def root(assigns) do
    ~H"""
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="csrf-token" content={Plug.CSRFProtection.get_csrf_token()} />
        <title>Syntyr LiveView fixture</title>
        <link rel="stylesheet" href="/assets/syntyr.core.css" />
        <link rel="stylesheet" href="/assets/syntyr.server.css" />
        <script defer src="/assets/phoenix.js"></script>
        <script defer src="/assets/phoenix_live_view.js"></script>
        <script defer src="/assets/fixture.js"></script>
      </head>
      <body>{@inner_content}</body>
    </html>
    """
  end
end

defmodule SyntyrFixture.ErrorHTML do
  def render(template, _assigns), do: Phoenix.Controller.status_message_from_template(template)
end
