"""Real SDK client over a temporary, exclusively bound loopback TCP socket."""
import asyncio
import secrets
import socket
import threading
import time
import unittest
try:
    from mcp import ClientSession
    from mcp.client.streamable_http import streamable_http_client
    import httpx2
    import uvicorn
    from agent_mcp.http import create_app
except ImportError:
    ClientSession = None


@unittest.skipUnless(ClientSession is not None, 'Install optional MCP SDK')
class NetworkMcpTests(unittest.TestCase):
    def test_public_catalog_over_real_tcp(self):
        token = secrets.token_urlsafe(32)
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
            url = f'http://127.0.0.1:{port}/mcp'
            app = create_app(token, port)
            server = uvicorn.Server(uvicorn.Config(app, host='127.0.0.1', port=port,
                proxy_headers=False, access_log=False, limit_concurrency=16,
                timeout_keep_alive=5, timeout_graceful_shutdown=5, log_level='error'))
            thread = threading.Thread(target=server.run, kwargs={'sockets': [sock]}, daemon=True)
            thread.start()
            try:
                deadline = time.monotonic() + 10
                while not server.started and thread.is_alive() and time.monotonic() < deadline:
                    time.sleep(.02)
                self.assertTrue(server.started)
                async def exercise():
                    async with httpx2.AsyncClient(trust_env=False, timeout=5) as raw:
                        unauthorized = await raw.post(url, json={'jsonrpc':'2.0','id':1,'method':'tools/list'})
                        self.assertEqual(unauthorized.status_code, 401)
                    async with httpx2.AsyncClient(headers={'Authorization':'Bearer '+token}, trust_env=False, timeout=5) as client:
                        async with streamable_http_client(url, http_client=client) as (read, write):
                            async with ClientSession(read, write, read_timeout_seconds=5) as session:
                                await session.initialize()
                                tools = await session.list_tools()
                                names = {t.name for t in tools.tools}
                                self.assertIn('search_assets', names)
                                self.assertNotIn('get_premium_component', names)
                                found = await session.call_tool('search_assets', {'kind':'icon','query':'search','release':'0.3.0-alpha.5'})
                                self.assertFalse(found.is_error)
                                self.assertEqual(found.structured_content['license'], 'MIT')
                                self.assertIn('search', [i['id'] for i in found.structured_content['items']])
                asyncio.run(asyncio.wait_for(exercise(), timeout=20))
            finally:
                server.should_exit = True
                thread.join(10)
                self.assertFalse(thread.is_alive(), 'Temporary listener failed to shut down')
