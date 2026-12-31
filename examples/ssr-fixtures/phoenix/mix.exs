defmodule SyntyrFixture.MixProject do
  use Mix.Project
  def project do
    [app: :syntyr_fixture, version: "0.1.0", elixir: "~> 1.19",
     start_permanent: false, deps: deps()]
  end
  def application do
    [extra_applications: [:logger, :crypto], mod: {SyntyrFixture.Application, []}]
  end
  defp deps do
    [{:phoenix, "~> 1.8"}, {:phoenix_live_view, "~> 1.2"},
     {:phoenix_html, "~> 4.3"}, {:bandit, "~> 1.8"},
     {:jason, "~> 1.4"}, {:lazy_html, ">= 0.1.0", only: :test}]
  end
end
