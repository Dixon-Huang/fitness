# 先跑 node icons/make.js，再用这个把 icon.svg 转成三种大小的 PNG
import os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__)); s=open(D+'/icon.svg').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for z in (180,192,512):
        pg=b.new_page(viewport={'width':z,'height':z}); pg.set_content('<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+s); pg.screenshot(path=D+'/icon-%d.png'%z)
    b.close()
