<?php

test('public registration screen is closed', function () {
    $this->get('/register')->assertNotFound();
});

test('visitors cannot create staff accounts', function () {
    $response = $this->post('/register', [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertGuest();
    $this->assertDatabaseMissing('users', ['email' => 'test@example.com']);
    $response->assertNotFound();
});
