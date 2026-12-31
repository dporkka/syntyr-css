"""Optional read-only MCP Apps view of a bounded public registry page."""
from pathlib import Path
from typing import Any

URI='ui://syntyr/registry-v1.html'
MIME='text/html;profile=mcp-app'


def register_widget(server, search, annotations):
    @server.resource(URI, name='Syntyr public registry', mime_type=MIME,
                     meta={'ui':{'csp':{'connectDomains':[], 'resourceDomains':[]}}})
    def registry_view() -> str:
        return Path(__file__).with_name('registry_widget.html').read_text(encoding='utf-8')

    @server.tool(name='browse_registry', annotations=annotations, structured_output=True,
                 meta={'ui':{'resourceUri':URI}})
    def browse_registry(query: str='', release: str='0.3.0-alpha.4', offset: int=0) -> dict[str, Any]:
        """Show a paginated public source-candidate registry page; filter visible entries locally."""
        return search(query, release, offset)
