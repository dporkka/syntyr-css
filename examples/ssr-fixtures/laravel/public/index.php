<?php
// Only serve explicitly staged CSS assets through the fixture dev server.
if (PHP_SAPI === "cli-server" && in_array(parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH), ["/syntyr.core.css", "/syntyr.server.css"], true)) {
    return false;
}
require __DIR__.'/../vendor/autoload.php';
$app = require __DIR__.'/../bootstrap/app.php';
$app->handleRequest(Illuminate\Http\Request::capture());
