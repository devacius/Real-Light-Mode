"""Run after npm run build. Pass the path to a Chromium binary."""
import functools
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright


def trace(page, entry):
    page.goto(url + entry)
    page.wait_for_selector('mask', state='attached')
    return page.evaluate("""async () => {
      const frames = []
      const observer = new MutationObserver(changes => writes += changes.length)
      let writes = 0
      const host = document.querySelector('section') || document.body
      observer.observe(document.querySelector('mask'), {attributes:true,subtree:true})
      for (let frame=0;frame<20;frame++) {
        await new Promise(requestAnimationFrame)
        for (let n=0;n<50;n++){
          const event = {bubbles:true,clientX:100+frame*5+n,clientY:230,isPrimary:true}
          host.dispatchEvent(new PointerEvent('pointermove',event))
          host.dispatchEvent(new MouseEvent('mousemove',event))
        }
        await new Promise(requestAnimationFrame)
        await new Promise(done=>setTimeout(done,10))
        frames.push(writes)
        writes=0
      }
      observer.disconnect()
      return frames
    }""")


with tempfile.TemporaryDirectory(dir='dist') as tmp, sync_playwright() as p:
    folder = Path(tmp)
    old = subprocess.check_output(['git','show','91d4f74b8af5d318bf52bc4b63f83f2248b57be9:RealLightMode.tsx'])
    (folder / 'old.tsx').write_bytes(old)
    (folder / 'demo.tsx').write_text("""
        import React from 'react'
        import {createRoot} from 'react-dom/client'
        import Old from './old'
        createRoot(document.getElementById('root')).render(<Old/>)
    """)
    subprocess.run(['node_modules/.bin/esbuild',str(folder/'demo.tsx'),'--bundle','--minify',
                    '--outfile='+str(folder/'demo.js')],check=True)
    (folder/'index.html').write_text('<div id="root"></div><script src="demo.js"></script>')
    server = ThreadingHTTPServer(('127.0.0.1',0), functools.partial(SimpleHTTPRequestHandler,directory='dist'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    browser = p.chromium.launch(executable_path=sys.argv[1])
    page = browser.new_page()
    page.set_default_timeout(5000)
    page.on('pageerror',lambda e: print(e))
    before = trace(page,folder.name+'/')
    after = trace(page,'')
    print('mask attribute writes per burst',before,after,flush=True)
    assert sum(before)>0 and 0 < sum(after) <= 20
    scene = page.locator('section')
    group = page.locator('mask g')
    def position():
        page.wait_for_timeout(100)
        return group.get_attribute('transform')
    start = position()
    scene.press('ArrowRight')
    assert start != position()
    page.emulate_media(reduced_motion='reduce')
    start = position()
    scene.hover(position={'x':10,'y':20})
    assert start == position()
    page.locator('.scene').click()
    assert 'night' in scene.get_attribute('class')
    page.locator('header button').click()
    assert not group.count()
    mobile = browser.new_page(viewport={'width':360,'height':740},has_touch=True)
    mobile.goto(url)
    mobile.locator('section').tap(position={'x':40,'y':45})
    mobile.wait_for_timeout(200)
    transform = mobile.locator('mask g').get_attribute('transform')
    x, y = map(float, transform.split('(')[1].split(')')[0].split())
    print('tap coordinates', x, y)
    assert abs(x - 40) <= 1 and abs(y - 45) <= 1
    assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
    browser.close()
    server.shutdown()
    print('Keyboard, reduced motion, toggle, controls, touch and mobile width passed')
