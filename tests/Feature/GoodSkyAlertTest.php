<?php

use App\Mail\GoodSkyAlert;
use App\Models\Location;

test('the e-mail shows the location, the score and a link to its sky page', function () {
    $location = Location::factory()->create(['name' => 'Sítio em Cunha']);

    $mailable = new GoodSkyAlert($location, 8.5, 10, 'Nova', 0.02);

    $mailable->assertHasSubject('O céu está bom para observar em Sítio em Cunha');
    $mailable->assertSeeInHtml('Sítio em Cunha');
    $mailable->assertSeeInHtml('8,5');
    $mailable->assertSeeInHtml(route('sky', ['location' => $location->id]));
});

test('the e-mail uses the crepusculo theme', function () {
    $location = Location::factory()->create();

    $mailable = new GoodSkyAlert($location, 8.5, 10, 'Nova', 0.02);

    $mailable->assertSeeInHtml('background-color: #c2552e', false);
});

test('the e-mail footer is in Portuguese', function () {
    $location = Location::factory()->create();

    $mailable = new GoodSkyAlert($location, 8.5, 10, 'Nova', 0.02);

    $mailable->assertSeeInHtml('Todos os direitos reservados.');
    $mailable->assertDontSeeInHtml('All rights reserved.');
});

test('a location name written as a Markdown link stays text', function () {
    $location = Location::factory()->create(['name' => '[clique](http://example.com/golpe)']);

    $mailable = new GoodSkyAlert($location, 8.5, 10, 'Nova', 0.02);

    $mailable->assertDontSeeInHtml('href="http://example.com/golpe"', false);
});
