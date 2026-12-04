<?php
use Illuminate\Support\Facades\Route;
Route::get('/', fn () => view('fixture'));
Route::get('/livewire', fn () => view('livewire-page'));
