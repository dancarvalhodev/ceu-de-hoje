<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Public places only: one usually clear (Atacama) and one often cloudy (London).
     *
     * @var list<array{name: string, latitude: float, longitude: float, timezone: string}>
     */
    private const DEMO_LOCATIONS = [
        ['name' => 'São Paulo', 'latitude' => -23.55, 'longitude' => -46.63, 'timezone' => 'America/Sao_Paulo'],
        ['name' => 'San Pedro de Atacama', 'latitude' => -22.91, 'longitude' => -68.20, 'timezone' => 'America/Santiago'],
        ['name' => 'Londres', 'latitude' => 51.51, 'longitude' => -0.13, 'timezone' => 'Europe/London'],
    ];

    public function run(): void
    {
        $demo = User::firstOrCreate(
            ['email' => 'demo@example.com'],
            ['name' => 'Demo', 'password' => 'password'],
        );

        foreach (self::DEMO_LOCATIONS as $location) {
            $demo->locations()->firstOrCreate(['name' => $location['name']], $location);
        }
    }
}
