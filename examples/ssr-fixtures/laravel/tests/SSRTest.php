<?php
use Illuminate\Foundation\Testing\TestCase;
use Livewire\Livewire;
use App\Livewire\Campaign;

final class SSRTest extends TestCase {
    public function test_native_components_escape_hostile_text_and_associate_errors(): void {
        $this->get('/')->assertOk()
            ->assertSee('syn-field', false)
            ->assertSee('aria-describedby="fixture-name-error"', false)
            ->assertSee('<img src=x onerror=alert(1)>')
            ->assertDontSee('<img src=x onerror=alert(1)>', false);
    }

    public function test_livewire_validation_and_save(): void {
        Livewire::test(Campaign::class)
            ->set('name', '')
            ->call('save')
            ->assertHasErrors(['name' => 'required'])
            ->assertSee('campaign-name-error', false)
            ->set('name', 'Campaign alpha')
            ->call('save')
            ->assertHasNoErrors()
            ->assertSet('saved', 'Campaign alpha')
            ->assertSee('Saved: Campaign alpha');
    }

    public function test_client_cannot_forge_the_server_owned_saved_state(): void {
        $this->expectException(\Livewire\Features\SupportLockedProperties\CannotUpdateLockedPropertyException::class);
        Livewire::test(Campaign::class)->set('saved', 'forged');
    }

    public function test_livewire_hostile_text_is_escaped(): void {
        Livewire::test(Campaign::class)
            ->set('name', '<img src=x onerror=alert(1)>')
            ->call('save')
            ->assertHasNoErrors()
            ->assertDontSee('<img src=x onerror=alert(1)>', false)
            ->assertSee('Saved: <img src=x onerror=alert(1)>');
    }
}
