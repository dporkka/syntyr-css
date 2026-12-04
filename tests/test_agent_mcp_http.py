"""Exercise the real SDK ASGI transport without external listeners."""
import unittest
try:
    from starlette.testclient import TestClient
    from mcp.server import MCPServer
except ImportError:
    TestClient = None
if TestClient is not None:
    from agent_mcp.http import create_app

TOKEN = 'a' * 43  # synthetic test credential only
HEADERS = {'Authorization': 'Bearer ' + TOKEN, 'Accept': 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-11-25'}

@unittest.skipUnless(TestClient is not None, "Install optional MCP SDK to run HTTP integration")
class HttpTransportTests(unittest.TestCase):
    def test_missing_or_short_secret_is_rejected(self):
        for token in ('', 'short'):
            with self.assertRaises(ValueError):
                create_app(token, 8765)

    def test_auth_and_dns_rebinding(self):
        with TestClient(create_app(TOKEN, 8765), base_url='http://127.0.0.1:8765') as client:
            request = {'jsonrpc':'2.0','id':1,'method':'tools/list'}
            self.assertEqual(client.post('/mcp', json=request).status_code, 401)
            self.assertEqual(client.post('/mcp', json=request, headers={**HEADERS,'Authorization':'Bearer bad'}).status_code, 401)
            self.assertGreaterEqual(client.post('/mcp', json=request, headers={**HEADERS,'Host':'evil.example'}).status_code, 400)
            self.assertGreaterEqual(client.post('/mcp', json=request, headers={**HEADERS,'Origin':'https://evil.example'}).status_code, 400)

    def test_real_protocol_and_candidate_registry(self):
        with TestClient(create_app(TOKEN, 8765), base_url='http://127.0.0.1:8765') as client:
            def call(method, params):
                response = client.post('/mcp', headers=HEADERS, json={'jsonrpc':'2.0','id':1,'method':method,'params':params})
                self.assertEqual(response.status_code, 200, response.text)
                return response.json()['result']
            init=call('initialize', {'protocolVersion':'2025-11-25','capabilities':{},'clientInfo':{'name':'syntyr-test','version':'1'}})
            self.assertIn('protocolVersion', init)
            names={tool['name'] for tool in call('tools/list', {})['tools']}
            self.assertIn('search_registry',names)
            self.assertNotIn('get_premium_component',names)
            result=call('tools/call',{'name':'search_registry','arguments':{'query':'activity','release':'0.3.0-alpha.5'}})
            self.assertEqual(result['structuredContent']['license'],'MIT')

    def test_request_size_bound(self):
        with TestClient(create_app(TOKEN, 8765), base_url='http://127.0.0.1:8765') as client:
            response=client.post('/mcp',headers={**HEADERS,'Content-Type':'application/json'},content=b'x'*65537)
            self.assertEqual(response.status_code,413)
