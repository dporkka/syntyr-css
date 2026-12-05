<?php
use Illuminate\Foundation\Application;
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php')
    ->withMiddleware()
    ->withExceptions()
    ->withProviders([Livewire\LivewireServiceProvider::class])
    ->booted(fn () => Livewire\Livewire::component("campaign", App\Livewire\Campaign::class))
    ->create();
