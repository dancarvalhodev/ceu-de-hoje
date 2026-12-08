<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class RegisterController extends Controller
{
    public function __invoke(RegisterRequest $request): Response
    {
        $user = User::create($request->validated());

        Auth::login($user);
        $request->session()->regenerate();

        $redirect = redirect()->route('locations.index');

        return Inertia::location($redirect);
    }
}
