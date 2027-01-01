import asyncio,sys
from pathlib import Path
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
from playwright.async_api import async_playwright

async def test():
    cfg=StdioServerParameters(command=sys.executable,args=[str(Path(__file__).with_name('server.py'))]+sys.argv[1:])
    async with stdio_client(cfg) as (r,w), ClientSession(r,w) as client, async_playwright() as pw:
        await client.initialize()
        print([t.name for t in (await client.list_tools()).tools])
        browser=await pw.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
        p=await browser.new_page()
        p.on('pageerror',lambda err:print(err))
        p.on('dialog',lambda d:d.accept())
        await p.goto('http://127.0.0.1:4317/')
        await p.wait_for_selector('.frame',timeout=4000)
        async def run(name,**kw):
            return await client.call_tool(name,{'slide':1,**kw})
        assert (await run('inspect_slide')).isError
        await p.get_by_text('Hubungkan MCP').click()
        await p.get_by_text('Putus MCP').wait_for(timeout=3000)
        read=await run('inspect_slide')
        assert not read.isError,read.content
        doc=read.structuredContent
        rev=doc['revision']
        change=dict(revision=rev,changes=[dict(layer=3,text='Tes',center_x=True),dict(layer=10,scale=1.1)])
        edited=await run('edit_slide',**change)
        assert not edited.isError,edited.content
        assert edited.structuredContent['layers'][3]['text']=='Tes'
        assert (await run('edit_slide',**change)).isError
        assert not (await run('focus_slide')).isError
        assert (await run('render_slide')).content[0].mimeType=='image/png'
        import base64,struct
        png=base64.b64decode((await run('render_slide',full_size=True)).content[0].data)
        assert struct.unpack('>II',png[16:24])==(1080,1350)
        await p.click('#back')
        assert (await run('inspect_slide')).structuredContent['layers'][3]['text']==doc['layers'][3]['text']
        canvas = (await client.call_tool('get_canvas',{})).structuredContent
        created = await client.call_tool('create_slide',dict(slide=1,revision=canvas['slides'][0]['revision']))
        assert len(created.structuredContent['slides'])==7
        assert len((await client.call_tool('undo',{})).structuredContent['slides'])==6
        kit = (await client.call_tool('get_brand_kit',{})).structuredContent
        assert len(kit['colors'])==6
        changed = await client.call_tool('update_brand_kit',{'body':'Georgia'})
        assert changed.structuredContent['body']=='Georgia'
        items = (await client.call_tool('list_assets',{})).structuredContent['assets']
        rev = (await run('inspect_slide')).structuredContent['revision']
        placed = await run('add_image',revision=rev,asset_id=items[0]['id'])
        assert placed.structuredContent['layers'][-1]['type']=='image'
        await p.get_by_text('Putus MCP').click()
        await browser.close()
        print('OK')
asyncio.run(test())
