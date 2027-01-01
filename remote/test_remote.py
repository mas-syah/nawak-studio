import asyncio, json, httpx
from playwright.async_api import async_playwright
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client
from contextlib import AsyncExitStack

async def main():
    async with async_playwright() as pw, AsyncExitStack() as stack:
        browser = await pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        url = 'http://127.0.0.1:8787/mcp'
        http = await stack.enter_async_context(httpx.AsyncClient())
        async def connect():
            page = await browser.new_page()
            page.set_default_timeout(5000)
            page.on('pageerror', lambda err: print(err))
            await page.goto('http://127.0.0.1:8098')
            await page.get_by_text('Hubungkan MCP', exact=True).click()
            await page.locator('dialog[data-mcp] input').first.fill(url)
            await page.locator('dialog .primary').click()
            await page.wait_for_function("document.querySelector('dialog input[type=password]').value.length>0")
            token = await page.locator('dialog input[type=password]').input_value()
            await page.locator('dialog').get_by_text('Tutup').click()
            headers = {'Authorization':'Bearer '+token}
            r,w,sid = await stack.enter_async_context(streamablehttp_client(url,headers=headers,terminate_on_close=False))
            client = await stack.enter_async_context(ClientSession(r,w))
            await client.initialize()
            assert len((await client.list_tools()).tools)==17
            request = {'id':1,'jsonrpc':'2.0','method':'initialize'}
            assert (await http.post(url,headers=headers,json=request)).status_code==409
            return page,client,{**headers,'Mcp-Session-Id':sid()}
        page,a,ha = await connect()
        second,b,hb = await connect()
        async def inspect(client):
            result = await client.call_tool('inspect_slide',{'slide':1})
            return json.loads(result.content[0].text)
        before = await inspect(a)
        other = await inspect(b)
        args = dict(slide=1,revision=before['revision'],background='#abcdfe',changes=[])
        assert not (await a.call_tool('edit_slide',args)).isError
        assert (await a.call_tool('edit_slide',args)).isError
        assert (await inspect(a))['background']=='#abcdfe'
        assert (await inspect(b))==other
        async def invoke(name, **args):
            result = await a.call_tool(name,args)
            assert not result.isError, result.content
            return json.loads(result.content[0].text)
        brand = await invoke('get_brand_kit')
        assert len(brand['colors'])==6
        edited = await invoke('update_brand_kit',heading='Georgia',guide='Gunakan warna laut')
        assert edited['heading']=='Georgia'
        assert json.loads((await b.call_tool('get_brand_kit',{})).content[0].text)==brand
        items = (await invoke('list_assets'))['assets']
        initial = await inspect(a)
        image = await invoke('add_image',slide=1,revision=initial['revision'],asset_id=items[0]['id'])
        assert image['layers'][-1]['type']=='image'
        layer = await invoke('add_layer',slide=1,revision=image['revision'],kind='text',role='heading')
        assert layer['layers'][-1]['font']=='Georgia'
        canvas = await invoke('get_canvas')
        assert len(canvas['slides']) == 6
        canvas = await invoke('create_slide',slide=6,revision=canvas['slides'][-1]['revision'])
        assert len(canvas['slides']) == 7
        info = await invoke('add_layer',slide=7,revision=canvas['slides'][-1]['revision'],kind='text',text='Tes')
        info = await invoke('add_layer',slide=7,revision=info['revision'],kind='circle')
        info = await invoke('reorder_layer',slide=7,revision=info['revision'],layer=1,to=0)
        assert info['layers'][0]['type']=='circle'
        info = await invoke('delete_layer',slide=7,revision=info['revision'],layer=0)
        assert info['layers'][0]['text']=='Tes'
        canvas = await invoke('duplicate_slide',slide=7,revision=info['revision'])
        assert len(canvas['slides'])==8
        canvas = await invoke('delete_slide',slide=8,revision=canvas['slides'][-1]['revision'])
        assert len(canvas['slides'])==7
        assert len((await invoke('undo'))['slides'])==8
        assert len((await invoke('redo'))['slides'])==7
        assert not (await a.call_tool('focus_slide',{'slide':1})).isError
        assert (await a.call_tool('render_slide',{'slide':1})).content[0].data.startswith('iVBOR')
        assert (await http.delete(url,headers={**ha,'Mcp-Session-Id':hb['Mcp-Session-Id']})).status_code==404
        await page.get_by_text('MCP · Aktif').click()
        await page.locator('dialog .primary').click()
        await asyncio.sleep(.2)
        assert (await http.delete(url,headers=ha)).status_code==401
        await second.click('#home')
        await second.click('#makeProject')
        await second.fill('#nameField','Proyek lain')
        await second.click('#acceptName')
        await second.wait_for_selector('#projectName:has-text("Proyek lain")')
        await asyncio.sleep(.5)
        assert (await http.delete(url,headers=hb)).status_code==401
        print('PASS')

asyncio.run(main())
