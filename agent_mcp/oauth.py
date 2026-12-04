"""Optional OAuth resource server. The host supplies an authenticated introspector.

No issuer is provisioned here; the public catalog is the only exposed data.
The supplied async callable must use a trusted authorization server, never parse
unverified JWT claims or accept a client-controlled introspection URL.
"""
from __future__ import annotations

import asyncio
import time
from urllib.parse import urlsplit
from pydantic import AnyHttpUrl
from mcp.server import MCPServer
from mcp.server.auth.provider import AccessToken
from mcp.server.auth.settings import AuthSettings
from mcp.server.transport_security import TransportSecuritySettings
from starlette.responses import PlainTextResponse
from . import server as public

SCOPE = 'catalog:read'


def _https(url, *, resource=False):
    u = urlsplit(url)
    if u.scheme != 'https' or not u.hostname or u.username or u.password or u.query or u.fragment:
        raise ValueError('Explicit HTTPS issuer and resource URLs are required')
    if resource and u.path != '/mcp':
        raise ValueError('Resource must be the canonical /mcp URL')
    return u


class IntrospectionVerifier:
    def __init__(self, issuer, resource, introspect):
        self.issuer, self.resource, self.introspect = issuer, resource, introspect

    async def verify_token(self, token):
        if not isinstance(token, str) or not 1 <= len(token) <= 8192:
            return None
        try:
            claims = await asyncio.wait_for(self.introspect(token), timeout=3)
        except Exception:
            # Do not disclose provider errors, credentials or bearer token.
            return None
        if not isinstance(claims, dict) or claims.get('active') is not True or claims.get('iss') != self.issuer:
            return None
        audience = claims.get('aud')
        if isinstance(audience, str):
            audience = [audience]
        if not isinstance(audience, list) or self.resource not in audience or not all(isinstance(a, str) for a in audience):
            return None
        now = int(time.time())
        expiry = claims.get('exp')
        nbf = claims.get('nbf', 0)
        if type(expiry) is not int or expiry <= now or type(nbf) is not int or nbf > now:
            return None
        subject, client, scope = claims.get('sub'), claims.get('client_id'), claims.get('scope')
        if not all(isinstance(v, str) and 0 < len(v) <= 1024 for v in (subject, client, scope)):
            return None
        scopes = scope.split()
        if SCOPE not in scopes:
            return None
        return AccessToken(token=token, client_id=client, subject=subject,
                           scopes=[SCOPE], expires_at=expiry, resource=self.resource)


def create_resource_app(issuer, resource, introspect):
    _https(issuer)
    endpoint = _https(resource, resource=True)
    if not callable(introspect):
        raise ValueError('Trusted asynchronous introspection authority required')
    # Pydantic URL normalization must not silently change token audience.
    if str(AnyHttpUrl(resource)) != resource or str(AnyHttpUrl(issuer)) != issuer:
        raise ValueError('Use canonical issuer and resource URLs')
    authority = endpoint.netloc
    origin = f'https://{authority}'
    server = MCPServer('Syntyr public catalog', token_verifier=IntrospectionVerifier(issuer, resource, introspect),
        auth=AuthSettings(issuer_url=AnyHttpUrl(issuer), resource_server_url=AnyHttpUrl(resource),
                          required_scopes=[SCOPE], validate_token_resource=True))
    for fn in (public.search_assets, public.search_registry, public.resolve_registry, public.get_go_export, public.search_components,
               public.get_component, public.get_interaction_contracts, public.get_interaction_recipes,
               public.lookup_api, public.get_theme_tokens, public.validate_markup):
        server.add_tool(fn, annotations=public.READ_ONLY, structured_output=True)
    from .widget import register_widget
    register_widget(server, public.search_registry, public.READ_ONLY)
    app = server.streamable_http_app(streamable_http_path='/mcp', json_response=True, stateless_http=True,
        max_request_body_size=65536, transport_security=TransportSecuritySettings(
            enable_dns_rebinding_protection=True, allowed_hosts=[authority], allowed_origins=[origin]))

    async def guarded(scope, receive, send):
        if scope['type'] == 'http':
            hosts = [v for k,v in scope['headers'] if k.lower()==b'host']
            origins = [v for k,v in scope['headers'] if k.lower()==b'origin']
            auth = [v for k,v in scope['headers'] if k.lower()==b'authorization']
            if hosts != [authority.encode('ascii')] or len(origins)>1 or (origins and origins[0]!=origin.encode('ascii')) or len(auth)>1:
                return await PlainTextResponse('Invalid request headers', status_code=400)(scope,receive,send)
        return await app(scope,receive,send)
    return guarded
