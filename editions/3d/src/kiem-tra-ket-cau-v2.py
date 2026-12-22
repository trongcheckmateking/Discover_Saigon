"""Raycast through local scene meshes to verify that modeled stair endpoints meet their landings.

Usage: CHROME_BIN=/path/to/chrome python kiem-tra-ket-cau-v2.py [output.json]
Run with npm dependencies installed alongside the scene modules and Python playwright.
"""
import json,os,subprocess,sys
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
report=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path('ket-cau-v2-kiem-tra.json')
with TemporaryDirectory() as d:
    js=Path(d)/'contacts.bundle.js'
    subprocess.run([str(root/'node_modules/.bin/esbuild'),str(root/'stair-contacts-v2.js'),'--bundle','--outfile='+str(js)],check=True,cwd=root)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN',str(root.parent/'browsers/chrome')),args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote'])
        p=b.new_page(offline=True)
        p.add_script_tag(path=str(js))
        r=p.evaluate('bearingCheck()')
        b.close()
    report.write_text(json.dumps(r,indent=2))
    missed=[x for x in r if not x['passed']]
    assert not missed,missed
    print('PASS',len(r),'stair and landing surface checks')
