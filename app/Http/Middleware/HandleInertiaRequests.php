<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * @var string
     */
    protected $rootView = 'app';

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = null;
        if ($request->user() !== null) {
            $user = $request->user()->only('name');
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'flash' => [
                'status' => $request->session()->get('status'),
            ],
            'urls' => [
                'home' => route('home'),
                'sky' => route('sky'),
                'locations' => route('locations.index'),
                'login' => route('login'),
                'register' => route('register'),
                'logout' => route('logout'),
            ],
        ];
    }
}
