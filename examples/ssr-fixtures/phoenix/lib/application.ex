defmodule SyntyrFixture.Application do
  use Application
  def start(_type, _args) do
    Supervisor.start_link([
      {Phoenix.PubSub, name: SyntyrFixture.PubSub},
      SyntyrFixture.Endpoint
    ], strategy: :one_for_one, name: SyntyrFixture.Supervisor)
  end
end
