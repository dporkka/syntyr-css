defmodule SyntyrFixture.Campaign do
  use Phoenix.LiveView, layout: false
  embed_templates "templates/*"

  def mount(_params, _session, socket) do
    {:ok, assign(socket, name: "", error: nil, saved: "")}
  end

  def render(assigns) do
    ~H"""
    <main>
      <.campaign name={@name} error={@error} />
      <p role="status" id="campaign-status">{if @saved != "", do: "Saved: " <> @saved}</p>
    </main>
    """
  end

  def handle_event(event, params, socket) when event in ["validate", "save"] do
    name = get_in(params, ["campaign", "name"])
    {name, error} = validate(name)
    socket = assign(socket, name: name, error: error)
    socket = if event == "save" and is_nil(error), do: assign(socket, saved: name), else: socket
    {:noreply, socket}
  end

  def handle_event(_event, _params, socket), do: {:noreply, socket}

  defp validate(name) when is_binary(name) do
    trimmed = String.trim(name)
    cond do
      trimmed == "" -> {"", "Name is required"}
      String.length(trimmed) > 100 -> {String.slice(trimmed, 0, 100), "Name must be at most 100 characters"}
      true -> {trimmed, nil}
    end
  end
  defp validate(_), do: {"", "Name is required"}
end
