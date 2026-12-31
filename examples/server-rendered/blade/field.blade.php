{{-- Pass a stable, unique host-owned ID; all text and attribute values are escaped. --}}
@props(['id', 'name', 'label', 'value' => '', 'error' => null, 'help' => null])
<div class="syn-field" @if ($error) data-syn-state="error" @endif>
    <label class="syn-label" for="{{ $id }}">{{ $label }}</label>
    <input class="syn-input" type="text" id="{{ $id }}" name="{{ $name }}" value="{{ $value }}"
           aria-invalid="{{ $error ? 'true' : 'false' }}"
           @if ($error) aria-describedby="{{ $id }}-error"
           @elseif ($help) aria-describedby="{{ $id }}-help" @endif
           {{ $attributes->only(['wire:model', 'wire:model.live', 'wire:model.blur']) }}>
    @if ($error)
        <p class="syn-error" id="{{ $id }}-error">{{ $error }}</p>
    @elseif ($help)
        <p class="syn-help" id="{{ $id }}-help">{{ $help }}</p>
    @endif
</div>
