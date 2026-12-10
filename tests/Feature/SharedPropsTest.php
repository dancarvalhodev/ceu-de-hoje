<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('every page receives the logged in user name, the status and the menu URLs', function () {
    $user = User::factory()->create(['name' => 'Dan']);

    $response = $this->actingAs($user)->withSession(['status' => 'Local cadastrado.'])->get(route('locations.create'));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('auth.user', ['name' => 'Dan'])
        ->where('flash.status', 'Local cadastrado.')
        ->where('urls.home', route('home'))
        ->where('urls.sky', route('sky'))
        ->where('urls.locations', route('locations.index'))
        ->where('urls.login', route('login'))
        ->where('urls.register', route('register'))
        ->where('urls.logout', route('logout'))
    );
});

test('only the name of the user is shared, never the e-mail or other columns', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('locations.create'));

    $response->assertInertia(fn (Assert $page) => $page
        ->has('auth.user', 1)
        ->has('auth.user.name')
    );
});
