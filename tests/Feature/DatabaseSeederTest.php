<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('the seeder creates the demo user with three public locations', function () {
    $this->seed();

    $demo = User::where('email', 'demo@example.com')->firstOrFail();

    expect(Hash::check('password', $demo->password))->toBeTrue();
    expect($demo->locations()->pluck('name')->sort()->values()->all())
        ->toBe(['Londres', 'San Pedro de Atacama', 'São Paulo']);
});

test('running the seeder twice does not duplicate anything', function () {
    $this->seed();
    $this->seed();

    $this->assertDatabaseCount('users', 1);
    $this->assertDatabaseCount('locations', 3);
});
