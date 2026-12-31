"""Resource-server tests with synthetic introspection; no live identity provider."""
import time
import unittest
try:
    from mcp.server import MCPServer
    from starlette.testclient import TestClient
except ImportError:
    TestClient=None
if TestClient is not None:
    from agent_mcp.oauth import create_resource_app

ISSUER='https://identity.example.test/'
RESOURCE='https://mcp.example.test/mcp'

@unittest.skipUnless(TestClient is not None,'Optional MCP SDK required')
class OAuthResourceTests(unittest.TestCase):
    def app(self, change=None):
        async def introspect(token):
            if token!='synthetic-good': return {'active':False}
            claims={'active':True,'iss':ISSUER,'aud':[RESOURCE],'exp':int(time.time())+60,'client_id':'fixture-client','sub':'fixture-user','scope':'catalog:read'}
            claims.update(change or {})
            return claims
        return create_resource_app(ISSUER, RESOURCE, introspect)

    def test_resource_metadata_and_no_token(self):
        with TestClient(self.app(),base_url='https://mcp.example.test') as c:
            m=c.get('/.well-known/oauth-protected-resource/mcp')
            self.assertEqual(m.status_code,200,m.text)
            self.assertEqual(m.json()['resource'],RESOURCE)
            self.assertEqual(m.json()['authorization_servers'],[ISSUER])
            denied=c.post('/mcp',json={'jsonrpc':'2.0','id':1,'method':'tools/list'})
            self.assertEqual(denied.status_code,401)
            self.assertIn('resource_metadata=',denied.headers['www-authenticate'])

    def test_valid_scope_and_audience_only_public_tools(self):
        headers={'Authorization':'Bearer synthetic-good','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25'}
        with TestClient(self.app(),base_url='https://mcp.example.test') as c:
            r=c.post('/mcp',headers=headers,json={'jsonrpc':'2.0','id':1,'method':'tools/list'})
            self.assertEqual(r.status_code,200,r.text)
            names={t['name'] for t in r.json()['result']['tools']}
            self.assertEqual(names, {'search_assets', 'search_registry', 'resolve_registry', 'get_go_export', 'search_components', 'get_component', 'get_interaction_contracts', 'get_interaction_recipes', 'lookup_api', 'get_theme_tokens', 'validate_markup', 'browse_registry'})
            manifest=c.post('/mcp', headers=headers, json={'jsonrpc':'2.0','id':2,'method':'tools/call','params':{'name':'get_go_export','arguments':{'target':'templ','release':'0.3.0-alpha.5'}}})
            self.assertEqual(manifest.status_code,200,manifest.text)
            self.assertFalse(manifest.json()['result'].get('isError',False),manifest.text)
            self.assertNotIn('get_premium_component',names)
            # Process-backed authoring stays local until a remote quota is approved.
            self.assertNotIn('generate_glyph',names)
            denied=c.post('/mcp',headers=headers,json={'jsonrpc':'2.0','id':3,'method':'tools/call','params':{'name':'generate_glyph','arguments':{'release':'0.3.0-alpha.5'}}})
            self.assertTrue('error' in denied.json() or denied.json().get('result',{}).get('isError'),denied.text)
            tsx=c.post('/mcp',headers=headers,json={'jsonrpc':'2.0','id':4,'method':'tools/call','params':{'name':'get_component','arguments':{'name':'catalog-buttons-title','release':'0.3.0-alpha.5','format':'tsx'}}})
            self.assertEqual(tsx.status_code,200,tsx.text)
            self.assertFalse(tsx.json()['result'].get('isError',False),tsx.text)
            self.assertIn('tsx',tsx.json()['result']['structuredContent']['component'])
            self.assertGreaterEqual(c.post('/mcp',headers={**headers,'Origin':'https://evil.example'},json={}).status_code,400)

    def test_wrong_claims_fail_closed(self):
        for change in ({'aud':'https://other.example/mcp'},{'iss':'https://other.example/'},{'exp':0},{'scope':'premium:read'},{'sub':''},{'active':False},{'exp':True}):
            with self.subTest(change=change),TestClient(self.app(change),base_url='https://mcp.example.test') as c:
                r=c.post('/mcp',headers={'Authorization':'Bearer synthetic-good','Accept':'application/json, text/event-stream'},json={'jsonrpc':'2.0','id':1,'method':'tools/list'})
                self.assertIn(r.status_code,(401,403),r.text)

    def test_insecure_or_missing_configuration_rejected(self):
        async def introspect(token): return {}
        for issuer,resource in [('http://identity.example.test/',RESOURCE),(ISSUER,'http://mcp.example.test/mcp'),(ISSUER,'https://mcp.example.test/other')]:
            with self.assertRaises(ValueError): create_resource_app(issuer,resource,introspect)
