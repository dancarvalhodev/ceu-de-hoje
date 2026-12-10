<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('a guest sees the home page with no user', function () {
    $response = $this->get(route('home'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Home')
        ->where('auth.user', null)
    );
});

test('a logged in user sees the home page with their name', function () {
    $user = User::factory()->create(['name' => 'Dan']);

    $response = $this->actingAs($user)->get(route('home'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Home')
        ->where('auth.user.name', 'Dan')
    );
});
