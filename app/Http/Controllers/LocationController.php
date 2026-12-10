<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLocationRequest;
use App\Http\Requests\UpdateLocationRequest;
use App\Models\Location;
use DateTimeZone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class LocationController extends Controller
{
    public function index(Request $request): Response
    {
        $locations = $request->user()->locations()->orderBy('name')->get();

        $items = $locations->map(fn (Location $location) => [
            'id' => $location->id,
            'name' => $location->name,
            'latitude' => $location->latitude,
            'longitude' => $location->longitude,
            'timezone' => $location->timezone,
            'editUrl' => route('locations.edit', $location),
            'destroyUrl' => route('locations.destroy', $location),
        ]);

        return Inertia::render('Locations/Index', [
            'locations' => $items,
            'createUrl' => route('locations.create'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Locations/Create', [
            'location' => [
                'name' => '',
                'latitude' => '',
                'longitude' => '',
                'timezone' => 'America/Sao_Paulo',
            ],
            'timezones' => DateTimeZone::listIdentifiers(),
            'action' => route('locations.store'),
        ]);
    }

    public function store(StoreLocationRequest $request): RedirectResponse
    {
        $request->user()->locations()->create($request->validated());

        return redirect()->route('locations.index')->with('status', 'Local cadastrado.');
    }

    public function edit(Location $location): Response
    {
        Gate::authorize('update', $location);

        return Inertia::render('Locations/Edit', [
            'location' => $location->only('name', 'latitude', 'longitude', 'timezone'),
            'timezones' => DateTimeZone::listIdentifiers(),
            'action' => route('locations.update', $location),
        ]);
    }

    public function update(UpdateLocationRequest $request, Location $location): RedirectResponse
    {
        Gate::authorize('update', $location);

        $location->update($request->validated());

        return redirect()->route('locations.index')->with('status', 'Local atualizado.');
    }

    public function destroy(Location $location): RedirectResponse
    {
        Gate::authorize('delete', $location);

        $location->delete();

        return redirect()->route('locations.index')->with('status', 'Local excluído.');
    }
}
