<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLocationRequest;
use App\Http\Requests\UpdateLocationRequest;
use App\Models\Location;
use DateTimeZone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\View\View;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class LocationController extends Controller
{
    public function index(Request $request): View
    {
        $locations = $request->user()->locations()->orderBy('name')->get();

        return view('locations.index', ['locations' => $locations]);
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

    public function store(StoreLocationRequest $request): SymfonyResponse
    {
        $request->user()->locations()->create($request->validated());

        $redirect = redirect()->route('locations.index')->with('status', 'Local cadastrado.');

        return Inertia::location($redirect);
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

    public function update(UpdateLocationRequest $request, Location $location): SymfonyResponse
    {
        Gate::authorize('update', $location);

        $location->update($request->validated());

        $redirect = redirect()->route('locations.index')->with('status', 'Local atualizado.');

        return Inertia::location($redirect);
    }

    public function destroy(Location $location): RedirectResponse
    {
        Gate::authorize('delete', $location);

        $location->delete();

        return redirect()->route('locations.index')->with('status', 'Local excluído.');
    }
}
