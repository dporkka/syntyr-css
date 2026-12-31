"""Opt-in authenticated, loopback-only Streamable HTTP for the public MCP catalog.

Not an OAuth resource server, premium service, or public deployment. A remote
operator may use an authorized encrypted tunnel to the loopback listener.
"""
from __future__ import annotations

import argparse
import hmac
import os
import re

from mcp.server.transport_security import TransportSecuritySettings
from starlette.responses import PlainTextResponse

from .server import server

MAX_BODY = 65536


def create_app(token: str, port: int):
    if not isinstance(token, str) or not re.fullmatch(r'[A-Za-z0-9_-]{43,128}', token):
        raise ValueError('Set SYNTYR_MCP_HTTP_TOKEN to a securely generated base64url token')
    if type(port) is not int or not 1024 <= port <= 65535:
        raise ValueError('Port must be between 1024 and 65535')
    authority = f'127.0.0.1:{port}'
    security = TransportSecuritySettings(enable_dns_rebinding_protection=True,
        allowed_hosts=[authority], allowed_origins=[f'http://{authority}'])
    app = server.streamable_http_app(host='127.0.0.1', streamable_http_path='/mcp',
        json_response=True, stateless_http=True, max_request_body_size=MAX_BODY,
        transport_security=security)
    expected = b'Bearer ' + token.encode('ascii')

    async def guarded(scope, receive, send):
        if scope['type'] != 'http':
            return await app(scope, receive, send)
        credentials = [v for k, v in scope['headers'] if k.lower() == b'authorization']
        if len(credentials) != 1 or not hmac.compare_digest(credentials[0], expected):
            return await PlainTextResponse('Unauthorized', status_code=401,
                headers={'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store'})(scope, receive, send)
        # Do not trust forwarded headers, nor allow proxy-origin rewriting.
        hosts = [v for k, v in scope['headers'] if k.lower() == b'host']
        origins = [v for k, v in scope['headers'] if k.lower() == b'origin']
        if hosts != [authority.encode()] or len(origins) > 1 or (origins and origins[0] != f'http://{authority}'.encode()):
            return await PlainTextResponse('Invalid host or origin', status_code=403)(scope, receive, send)
        return await app(scope, receive, send)

    return guarded


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8765)
    args = parser.parse_args()
    try:
        app = create_app(os.environ.get('SYNTYR_MCP_HTTP_TOKEN', ''), args.port)
    except ValueError as exc:
        parser.error(str(exc))
    import uvicorn
    uvicorn.run(app, host='127.0.0.1', port=args.port, proxy_headers=False,
                access_log=False, limit_concurrency=16, timeout_keep_alive=5,
                timeout_graceful_shutdown=5)


if __name__ == '__main__':
    main()
