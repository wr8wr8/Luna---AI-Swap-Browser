"""Run with python tests/mcp_sdk.py /path/to/luna-mcp using mcp 1.29."""
import asyncio
import os
import sys
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from pydantic import AnyUrl

async def run():
    config = StdioServerParameters(command=sys.argv[1],env={k:v for k,v in os.environ.items() if k.lower() in ("https_proxy","no_proxy","ssl_cert_file","curl_ca_bundle")},args=['--origin','https://example.com'])
    async with stdio_client(config) as (read,write):
        async with ClientSession(read,write) as session:
            init=await session.initialize()
            print(init.protocolVersion, init.serverInfo)
            await session.send_ping()
            assert len((await session.list_tools()).tools)==4
            assert len((await session.list_prompts()).prompts)==1
            assert (await session.get_prompt("review_page")).messages
            assert (await session.list_resources()).resources
            assert (await session.read_resource(AnyUrl("luna://session"))).contents
            blocked=await session.call_tool('navigate',{'url':'https://example.com.unauthorized.test/'})
            assert blocked.isError
            if '--live' in sys.argv:
                response=await session.call_tool('navigate',{'url':'https://example.com/'})
                assert 'Example Domain' in response.content[0].text
                response=await session.call_tool('links')
                assert not response.isError
                response=await session.call_tool('find',{'text':'example domain'})
                assert 'Example Domain' in response.content[0].text
            print('MCP SDK checks passed')
asyncio.run(run())
