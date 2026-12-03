<?php

use App\Models\User;

test('a logged in user logs out', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('logout'));

    $response->assertRedirect(route('home'));
    $this->assertGuest();
});

test('a logout sent by Inertia leaves for the Blade home page', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->withHeader('X-Inertia', 'true')->post(route('logout'));

    $response->assertStatus(409);
    $response->assertHeader('X-Inertia-Location', route('home'));
    $this->assertGuest();
});
