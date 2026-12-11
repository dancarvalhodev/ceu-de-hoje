<?php

use App\Models\Location;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->location = Location::factory()->create();
});

test('an Open-Meteo error sends no score instead of a 500', function () {
    Http::fake(['api.open-meteo.com/*' => Http::response('Internal Server Error', 500)]);

    $response = $this->actingAs($this->location->user)->get(route('sky'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Sky')
        ->where('score', null)
        ->where('cloudCover', null)
        ->has('moon.name')
    );
});

test('a connection failure sends no score either', function () {
    Http::fake(['api.open-meteo.com/*' => Http::failedConnection()]);

    $response = $this->actingAs($this->location->user)->get(route('sky'));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('score', null)
        ->where('cloudCover', null)
    );
});

test('the failure is logged as a warning with the location', function () {
    Log::spy();
    Http::fake(['api.open-meteo.com/*' => Http::response('Internal Server Error', 500)]);

    $this->actingAs($this->location->user)->get(route('sky'));

    Log::shouldHaveReceived('warning')
        ->once()
        ->withArgs(fn (string $message, array $context) => $message === 'Open-Meteo unavailable'
            && $context['location_id'] === $this->location->id);
});

test('a failed forecast is not cached, so the next visit tries again', function () {
    Http::fake(['api.open-meteo.com/*' => Http::response('Internal Server Error', 500)]);

    $this->actingAs($this->location->user)->get(route('sky'));
    $this->actingAs($this->location->user)->get(route('sky'));

    Http::assertSentCount(2);
});

test('a response without the cloud cover sends no score either', function () {
    Http::fake(['api.open-meteo.com/*' => Http::response(['current' => []])]);

    $response = $this->actingAs($this->location->user)->get(route('sky'));

    $response->assertInertia(fn (Assert $page) => $page
        ->where('score', null)
        ->where('cloudCover', null)
    );
});
