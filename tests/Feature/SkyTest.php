<?php

use App\Models\Location;
use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Http::preventStrayRequests();

    Http::fake([
        'api.open-meteo.com/*' => Http::response(['current' => ['cloud_cover' => 0]]),
    ]);

    // Full moon: with a clear sky the score is 5,0.
    $this->travelTo(Carbon::parse('2025-01-13 22:27', 'UTC'));
});

test('the owner sees the score of their location', function () {
    $location = Location::factory()->create([
        'name' => 'Sítio em Cunha',
        'latitude' => -23.074,
        'longitude' => -44.959,
        'timezone' => 'America/Sao_Paulo',
    ]);

    $response = $this->actingAs($location->user)->get(route('sky'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Sky')
        ->where('locations', [['id' => $location->id, 'name' => 'Sítio em Cunha']])
        ->where('location', [
            'id' => $location->id,
            'name' => 'Sítio em Cunha',
            'latitude' => -23.074,
            'longitude' => -44.959,
            'timezone' => 'America/Sao_Paulo',
        ])
        ->where('score', 5)
        ->where('cloudCover', 0)
        ->where('moon.name', 'Cheia')
        ->where('moon.illumination', fn (float $illumination) => $illumination > 0.99)
        ->where('skyUrl', route('sky'))
        ->where('createLocationUrl', route('locations.create'))
    );
});

test('without a location in the URL it opens the first one in alphabetical order', function () {
    $user = User::factory()->create();
    Location::factory()->for($user)->create(['name' => 'Zona rural', 'latitude' => 10]);
    Location::factory()->for($user)->create(['name' => 'Avenida', 'latitude' => 20]);

    $response = $this->actingAs($user)->get(route('sky'));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('location.name', 'Avenida')
        ->where('locations.0.name', 'Avenida')
        ->where('locations.1.name', 'Zona rural')
    );
    Http::assertSent(fn (Request $request) => $request['latitude'] == 20);
});

test('the user switches location through the URL', function () {
    $user = User::factory()->create();
    Location::factory()->for($user)->create(['name' => 'Avenida', 'latitude' => 20]);
    $other = Location::factory()->for($user)->create(['name' => 'Zona rural', 'latitude' => 10]);

    $response = $this->actingAs($user)->get(route('sky', ['location' => $other->id]));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('location.id', $other->id)
    );
    Http::assertSent(fn (Request $request) => $request['latitude'] == 10);
    Http::assertSentCount(1);
});

test('a location of another user returns 404', function () {
    $user = User::factory()->create();
    Location::factory()->for($user)->create();
    $neighbor = Location::factory()->create();

    $this->actingAs($user)->get(route('sky', ['location' => $neighbor->id]))->assertNotFound();

    Http::assertNothingSent();
});

test('a user without locations gets the link to register one', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('sky'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Sky')
        ->has('locations', 0)
        ->where('createLocationUrl', route('locations.create'))
        ->missing('location')
        ->missing('score')
        ->missing('cloudCover')
        ->missing('moon')
    );
    Http::assertNothingSent();
});

test('a visitor is sent to the login page', function () {
    $this->get(route('sky'))->assertRedirect(route('login'));
});
