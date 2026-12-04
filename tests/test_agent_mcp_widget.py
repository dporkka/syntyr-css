import asyncio
import unittest
try:
    from mcp import Client
    from agent_mcp import server
except ImportError:
    Client=None

@unittest.skipUnless(Client is not None,'Optional MCP SDK required')
class WidgetTests(unittest.TestCase):
    def test_widget_descriptor_resource_and_data(self):
        async def check():
            async with Client(server.server) as c:
                tools=(await c.list_tools()).tools
                tool=next(t for t in tools if t.name=='browse_registry')
                uri=tool.meta['ui']['resourceUri']
                self.assertEqual(uri,'ui://syntyr/registry-v1.html')
                result=await c.call_tool('browse_registry',{'query':'activity','release':'0.3.0-alpha.5'})
                self.assertFalse(result.is_error)
                self.assertEqual(result.structured_content['license'],'MIT')
                self.assertIn('activity-feed',[x['id'] for x in result.structured_content['items']])
                resource=await c.read_resource(uri)
                html=resource.contents[0]
                self.assertEqual(html.mime_type,'text/html;profile=mcp-app')
                self.assertIn('ui/initialize',html.text)
                self.assertIn('ui/notifications/tool-result',html.text)
                self.assertNotIn('innerHTML',html.text)
                denied=await c.call_tool('browse_registry',{'release':'0.3.0-alpha.4'})
                self.assertTrue(denied.is_error)
        asyncio.run(check())
