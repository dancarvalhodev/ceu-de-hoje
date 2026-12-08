<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class LoginController extends Controller
{
    public function __invoke(LoginRequest $request): Response
    {
        $credentials = $request->validated();

        if (! Auth::attempt($credentials)) {
            // The same message for unknown e-mail and wrong password, so nobody can probe accounts
            return back()
                ->withErrors(['email' => 'E-mail ou senha incorretos.'])
                ->onlyInput('email');
        }

        $request->session()->regenerate();

        $redirect = redirect()->intended(route('locations.index'));

        return Inertia::location($redirect);
    }
}
