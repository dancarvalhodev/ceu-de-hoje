<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\LoginPageController;
use App\Http\Controllers\Auth\LogoutController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\RegisterPageController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\SkyController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'Home')->name('home');

Route::middleware('guest')->group(function () {
    Route::get('/register', RegisterPageController::class)->name('register');
    Route::post('/register', RegisterController::class)->name('register.store');

    Route::get('/login', LoginPageController::class)->name('login');
    Route::post('/login', LoginController::class)->name('login.store');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', LogoutController::class)->name('logout');

    Route::resource('locations', LocationController::class)->except('show');

    Route::get('/sky', SkyController::class)->name('sky');
});
