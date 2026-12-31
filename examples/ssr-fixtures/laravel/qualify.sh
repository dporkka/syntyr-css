#!/bin/sh
set -eu
cd "$(dirname "$0")"
export APP_KEY=base64:$(php -r 'echo base64_encode(random_bytes(32));')
vendor/bin/phpunit
sh tests/http-acceptance.sh
