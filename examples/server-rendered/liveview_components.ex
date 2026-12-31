defmodule Syntyr.ServerComponents do
  @moduledoc "Copy-owned HEEx primitives. The host owns validation, actions and lifecycle."
  use Phoenix.Component

  attr :type, :string, default: "button", values: ["button", "submit"]
  attr :primary, :boolean, default: false
  attr :disabled, :boolean, default: false
  attr :phx_disable_with, :string, default: nil
  slot :inner_block, required: true

  def button(assigns) do
    ~H"""
    <button type={if @type == "submit", do: "submit", else: "button"}
            class={["syn-button", @primary && "syn-button--primary"]}
            disabled={@disabled} phx-disable-with={@phx_disable_with}>
      {render_slot(@inner_block)}
    </button>
    """
  end

  attr :id, :string, required: true
  attr :name, :string, required: true
  attr :label, :string, required: true
  attr :value, :string, default: ""
  attr :error, :string, default: nil
  attr :help, :string, default: nil

  def field(assigns) do
    ~H"""
    <div class="syn-field" data-syn-state={if @error, do: "error", else: nil}>
      <label class="syn-label" for={@id}>{@label}</label>
      <input class="syn-input" type="text" id={@id} name={@name} value={@value}
             aria-invalid={if @error, do: "true", else: "false"}
             aria-describedby={if @error, do: @id <> "-error", else: if(@help, do: @id <> "-help", else: nil)} />
      <p :if={@error} class="syn-error" id={@id <> "-error"}>{@error}</p>
      <p :if={!@error && @help} class="syn-help" id={@id <> "-help"}>{@help}</p>
    </div>
    """
  end
end
