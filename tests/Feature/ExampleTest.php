<?php

use Inertia\Testing\AssertableInertia as Assert;

test('visitors can open public pages without an account', function (string $url, string $component) {
    $this->get($url)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    ['/', 'welcome'],
    ['/courses', 'courses'],
    ['/about', 'about'],
]);
