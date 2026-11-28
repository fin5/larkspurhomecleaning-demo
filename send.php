<?php
/**
 * OPTIONAL shared-hosting example for Larkspur Home Cleaning (demo).
 *
 * The page normally posts to Netlify via JavaScript (fetch to "/").
 * If you host on plain PHP/shared hosting instead:
 *   1. In index.html, change the form's action from "/" to "/send.php".
 *   2. Keep data-netlify="true" and the hidden form-name field; they are harmless here.
 *   3. Replace the fictional addresses below with real ones before any real use.
 *
 * The JavaScript sends application/x-www-form-urlencoded, so $_POST works as-is.
 * There is no email field on the public form, so replies come to the phone number.
 * No database, no dependencies, no external calls.
 */

declare(strict_types=1);

// Change these two values for a real deployment.
$to = 'hello@larkspurhomecleaning.example';
$from = 'website@larkspurhomecleaning.example';

header('Content-Type: text/plain; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo 'This endpoint only accepts POST requests.';
    exit;
}

// Hidden form-name must match the HTML form to reject random posts.
if (($_POST['form-name'] ?? '') !== 'quote') {
    http_response_code(400);
    echo 'Invalid form.';
    exit;
}

// Honeypot: real users never see this field, so a filled value means a bot.
if (!empty($_POST['bot-field'])) {
    echo 'Thanks — we will be in touch soon.';
    exit;
}

$name = trim((string) ($_POST['name'] ?? ''));
$phone = trim((string) ($_POST['phone'] ?? ''));
$service = trim((string) ($_POST['service'] ?? ''));
$message = trim((string) ($_POST['message'] ?? ''));

$allowedServices = [
    'Regular home cleaning',
    'Deep cleaning',
    'Move-in/move-out cleaning',
    'Office cleaning',
    'Not sure yet',
];

$errors = [];

if (mb_strlen($name) < 2 || mb_strlen($name) > 80) {
    $errors[] = 'Please add your name.';
}
if (!preg_match('/^[0-9+()\s.\-]{7,30}$/', $phone)) {
    $errors[] = 'Please add a phone number.';
}
if (!in_array($service, $allowedServices, true)) {
    $errors[] = 'Please pick a service.';
}
if (mb_strlen($message) > 600) {
    $errors[] = 'Your note is too long.';
}

if ($errors) {
    http_response_code(422);
    echo implode(' ', $errors);
    exit;
}

// Escape everything before placing it in an email body.
$clean = static function (string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};

$subject = 'New quote request from ' . $clean($name);
$body = "Name: {$clean($name)}\r\n"
      . "Phone: {$clean($phone)}\r\n"
      . "Service: {$clean($service)}\r\n"
      . "Note: {$clean($message)}\r\n";

$headers = "From: {$from}\r\n"
         . "Reply-To: {$from}\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n";

if (mail($to, $subject, $body, $headers)) {
    echo 'Thanks — we have your note. We reply within one working day.';
} else {
    http_response_code(500);
    echo 'That did not send. Please call (734) 555-0148 instead.';
}
