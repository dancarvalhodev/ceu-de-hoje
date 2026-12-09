<?php

namespace App\Http\Controllers;

use App\Models\Location;
use App\Services\ForecastService;
use App\Services\MoonPhase;
use App\Services\SkyScore;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class SkyController extends Controller
{
    public function __invoke(Request $request, ForecastService $forecast, MoonPhase $moonPhase, SkyScore $skyScore): Response
    {
        $locations = $request->user()->locations()->orderBy('name')->get();

        $options = $locations->map(fn (Location $location) => $location->only('id', 'name'));

        if ($locations->isEmpty()) {
            return Inertia::render('Sky', [
                'locations' => $options,
                'skyUrl' => route('sky'),
                'createLocationUrl' => route('locations.create'),
            ]);
        }

        $location = $locations->first();
        if ($request->filled('location')) {
            $location = $request->user()->locations()->findOrFail($request->query('location'));
        }

        $now = now();
        $moonIllumination = $moonPhase->illumination($now);

        $cloudCover = null;
        $score = null;
        try {
            $cloudCover = $forecast->currentCloudCover($location);
            $score = $skyScore->calculate($cloudCover, $moonIllumination);
        } catch (HttpClientException $exception) {
            // The page shows "forecast unavailable"; nothing was cached, so the next visit retries.
            Log::warning('Open-Meteo unavailable', [
                'location_id' => $location->id,
                'error' => $exception->getMessage(),
            ]);
        }

        return Inertia::render('Sky', [
            'locations' => $options,
            'location' => $location->only('id', 'name', 'latitude', 'longitude', 'timezone'),
            'score' => $score,
            'cloudCover' => $cloudCover,
            'moon' => [
                'name' => $moonPhase->name($now),
                'illumination' => $moonIllumination,
            ],
            'skyUrl' => route('sky'),
            'createLocationUrl' => route('locations.create'),
        ]);
    }
}
