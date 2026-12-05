{{-- Copy-owned anonymous Blade component. The host owns requests and state. --}}
@props(['type' => 'button', 'primary' => false, 'disabled' => false])
<button type="{{ $type === 'submit' ? 'submit' : 'button' }}"
        class="syn-button{{ $primary ? ' syn-button--primary' : '' }}"
        @disabled($disabled)
        {{ $attributes->only(['id', 'wire:loading.attr', 'wire:target']) }}>{{ $slot }}</button>
