"""Browser regression test. All AI calls are intercepted, no keys or credits required."""
import json, os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(os.getenv('STUDIO_URL','http://127.0.0.1:8129'))
    page.wait_for_function('!busy')
    page.click('#newSlide')
    page.wait_for_function('!busy && boards.length===7')
    for button in ['#rect','#oval','#rect']:
        page.click(button)
    rows=page.locator('#tree .sub')
    rows.nth(0).click()
    rows.nth(1).click(modifiers=['Shift'])
    rows.nth(2).click(modifiers=['Shift'])
    assert page.evaluate('selectedLayers().length')==3
    page.click('[data-align=bottom]')
    page.click('[data-flow=horizontal]')
    page.click('#designPanel summary')
    page.click('#addGuide')
    assert page.locator('.ruler').count()==7
    page.click('#groupBtn')
    page.wait_for_function("obj()?.type==='group'")
    assert page.evaluate("c.getObjects().length===1 && obj().size()===3")
    page.evaluate('lastSave')
    page.reload()
    page.wait_for_selector('.ruler')
    page.wait_for_function('!busy')
    page.locator('#tree .row:not(.sub)').nth(1).click()
    rows.first.click()
    page.click('#ungroupBtn')
    expect(rows).to_have_count(3)
    rows.first.click()
    page.click('[data-align=left]')
    assert abs(page.evaluate('obj().getBoundingRect(true,true).left'))<.1
    page.evaluate('snap(c,frames[k],obj(),{})')
    assert page.locator('.snapline').count()>0
    page.evaluate('snap(c,frames[k],obj(),{altKey:true})')
    assert not page.locator('.snapline').count()
    page.click('#chatTab')
    def mock(route):
        prompt=route.request.post_data_json
        assert prompt['model']
        text=json.dumps(dict(message='Warna',changes=[dict(layer=0,color='#112233')]))
        route.fulfill(json={'choices':[{'message':{'content':text}}],'content':[{'text':text}]})
    page.route('**/chat/completions',mock)
    page.route('**/v1/messages',mock)
    for model in ['OpenAI','Gemini','Claude','OpenRouter','Ollama']:
        page.select_option('#provider',model)
        if model!='Ollama':
            page.fill('#aiKey','mock')
        page.fill('#promptAI','Ubah warna')
        page.click('#askAI')
        expect(page.locator('#proposal')).to_be_visible()
        assert page.evaluate('c.item(0).fill')!='#112233'
        page.click('#applyAI')
        assert page.evaluate('c.item(0).fill')=='#112233'
        page.click('#back')
        page.wait_for_function("!busy && c.item(0).fill!=='#112233'")
    assert not errors,errors
    browser.close()
    print('Layout and chat PASS')
