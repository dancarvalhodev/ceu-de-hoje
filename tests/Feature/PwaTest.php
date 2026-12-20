<?php

test('every page links the manifest and the iOS icon', function () {
    $response = $this->get(route('home'));

    $response->assertOk();
    $response->assertSee('<link rel="manifest" href="/manifest.json">', escape: false);
    $response->assertSee('<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">', escape: false);
});

test('the manifest has what browsers ask for to install the app', function () {
    $manifest = json_decode(file_get_contents(public_path('manifest.json')), true, flags: JSON_THROW_ON_ERROR);

    expect($manifest['name'])->toBe('Céu de Hoje')
        ->and($manifest['start_url'])->toBe('/')
        ->and($manifest['display'])->toBe('standalone');

    $sizes = array_column($manifest['icons'], 'sizes');
    expect($sizes)->toContain('192x192', '512x512');

    foreach ($manifest['icons'] as $icon) {
        expect(public_path($icon['src']))->toBeFile();
    }
});

test('the service worker and its offline page exist', function () {
    expect(public_path('sw.js'))->toBeFile()
        ->and(public_path('offline.html'))->toBeFile();
});
