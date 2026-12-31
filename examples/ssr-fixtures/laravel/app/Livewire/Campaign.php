<?php
namespace App\Livewire;
use Livewire\Component;
final class Campaign extends Component {
    public string $name = '';
    #[\Livewire\Attributes\Locked]
    public string $saved = '';
    public function save(): void {
        $this->validate(['name' => 'required|string|max:100']);
        $this->saved = $this->name;
    }
    public function render() {
        return view('livewire.campaign');
    }
}
