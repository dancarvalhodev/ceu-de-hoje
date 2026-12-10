<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class RegisterPageController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('Auth/Register', [
            'action' => route('register.store'),
        ]);
    }
}
