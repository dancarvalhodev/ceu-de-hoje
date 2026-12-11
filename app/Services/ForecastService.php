<?php

namespace App\Services;

use App\Models\Location;
use Illuminate\Contracts\Cache\Repository;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\RequestException;

class ForecastService
{
    private const URL = 'https://api.open-meteo.com/v1/forecast';

    private const CACHE_SECONDS = 3600;

    private const TIMEOUT_SECONDS = 5;

    public function __construct(
        private Factory $http,
        private Repository $cache,
    ) {}

    /**
     * Cloud cover (0 to 100%) at the location right now.
     */
    public function currentCloudCover(Location $location): int
    {
        $cacheKey = "cloud-cover:{$location->latitude},{$location->longitude}";

        return $this->cache->remember($cacheKey, self::CACHE_SECONDS, function () use ($location) {
            $response = $this->http->timeout(self::TIMEOUT_SECONDS)->get(self::URL, [
                'latitude' => $location->latitude,
                'longitude' => $location->longitude,
                'current' => 'cloud_cover',
            ])->throw();

            $cloudCover = $response->json('current.cloud_cover');

            // A 200 without the value is treated like an HTTP error: callers already handle it
            if ($cloudCover === null) {
                throw new RequestException($response);
            }

            return $cloudCover;
        });
    }
}
