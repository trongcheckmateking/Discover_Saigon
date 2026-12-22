"""Verify film subtitle treatment, control grouping and all-area map navigation."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

html=Path(sys.argv[1]).resolve()
screens=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else None
if screens: screens.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(
        executable_path=os.environ.get('CHROME_BIN',str(Path(__file__).resolve().parent.parent/'browsers/chrome')),
        args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-zygote'])
    for width,height in [(1280,720),(390,844),(320,640),(750,385)]:
        mobile=width<=500
        ctx=browser.new_context(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile,offline=True)
        page=ctx.new_page()
        errs=[];external=[]
        page.on('pageerror',lambda e:errs.append(str(e)))
        page.on('console',lambda msg: errs.append(msg.text) if msg.type=='error' else None)
        page.on('request',lambda req:external.append(req.url) if req.url.startswith(('http:','https:')) else None)
        page.goto(html.as_uri()+'#qa')
        page.locator('#status').wait_for(state='hidden',timeout=60000)
        page.evaluate('document.fonts.ready')
        time_ok=page.evaluate('document.fonts.check("24px LoraFilm", "Hẹn nhau ở Sài Gòn")')
        assert time_ok
        assert page.locator('#stage').is_visible()
        assert page.locator('#caption').evaluate('el=>getComputedStyle(el).textAlign')=='center'
        assert page.locator('#openRoute + #openFunctions').count()==1
        assert page.locator('#functionsMenu').is_hidden()
        if screens: page.screenshot(path=screens/f'{width}-{height}-film.jpg',type='jpeg')
        page.locator('#openFunctions').click()
        assert page.locator('#functionsMenu').is_visible()
        page.locator('#toggleCaptions').click()
        assert page.locator('#captions').is_hidden()
        page.locator('#toggleCaptions').click()
        assert page.locator('#captions').is_visible()
        if screens: page.screenshot(path=screens/f'{width}-{height}-menu.jpg',type='jpeg')
        page.keyboard.press('Escape')
        assert page.locator('#functionsMenu').is_hidden()
        assert page.evaluate('document.activeElement.id')=='openFunctions'
        page.locator('#openFunctions').click()
        page.locator('#showMap').click()
        page.locator('#mapGraphic svg').wait_for()
        assert page.locator('#mapSelection').is_visible()
        assert page.locator('#captions').evaluate('e=>getComputedStyle(e).visibility')=='hidden'
        assert page.locator('#mapGraphic [data-pin]').count()>=8
        if screens: page.screenshot(path=screens/f'{width}-{height}-map.jpg',type='jpeg')
        for region,min_pins in [('center',6),('east',5),('south',4)]:
            page.locator(f'[data-region={region}]').click()
            assert page.locator(f'[data-region={region}]').get_attribute('aria-pressed')=='true'
            assert page.locator('#mapGraphic [data-pin]').count()>=min_pins
            if screens and region=='center': page.screenshot(path=screens/f'{width}-{height}-center.jpg',type='jpeg')
        target=page.locator('#mapGraphic [aria-label*="Rừng ngập mặn"]')
        target.press('Enter')
        assert page.locator('#mapFocusTitle').inner_text()=='Rừng ngập mặn Cần Giờ'
        assert page.evaluate('document.activeElement.id')=='mapJump'
        page.locator('#mapJump').click()
        page.wait_for_function("studio.state().title.includes('Cần Giờ')",timeout=60000)
        assert page.locator('#mapviz').is_hidden()
        page.locator('#openRoute').click()
        assert page.locator('.chapter').count()==41
        assert page.locator('.chapter[aria-current="true"]').inner_text().startswith('41')
        page.locator('#routeSheet .close').click()
        assert page.evaluate('document.activeElement.id')=='openRoute'
        page.locator('#openFunctions').click()
        page.locator('#walk').click()
        assert page.locator('#pad').is_visible()
        assert page.locator('#captions').get_attribute('data-walking')=='true'
        assert not errs,errs
        assert not external,external
        ctx.close()
        print(f'PASS {width}×{height}: 41 chapters, font, subtitles, one functions menu, map regions, map jump, keyboard, walking, offline.')
    browser.close()
