<?php

use Illuminate\Http\Request;

if (($_SERVER['HTTP_HOST'] ?? '') !== '127.0.0.1:4318') {
    http_response_code(403);
    exit;
}

$path = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$public = __DIR__.'/runtime/public';
if (preg_match('#^/(css|js|fonts)/[a-zA-Z0-9./_@-]+$#', $path) && ! str_contains($path, '..') && is_file($public.$path)) {
    return false;
}

$app = require __DIR__.'/bootstrap.php';
$app->handleRequest(Request::capture());
