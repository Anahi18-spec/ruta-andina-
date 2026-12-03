from playwright.sync_api import sync_playwright
from pathlib import Path
p=Path(__file__).resolve().parents[1] / 'evidencias'
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,args=['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 root=p.parent; page.set_content((root/'Demo_Ruta_Andina.html').read_text());page.wait_for_timeout(1000)
 assert page.locator('#boxes').inner_text()=='5',errors
 page.screenshot(path=str(p/'01-inicio.png'))
 page.locator('#test').click();page.wait_for_function("document.getElementById('hits').textContent === '1'",timeout=25000)
 assert page.locator('#boxes').inner_text()=='4';assert page.locator('#speed').inner_text()=='00';assert page.locator('#position').inner_text()==page.locator('#safe').inner_text();page.screenshot(path=str(p/'02-impacto.png'))
 page.wait_for_timeout(1300);assert page.locator('#hits').inner_text()=='1'
 page.locator('#test').click();page.wait_for_function("document.getElementById('hits').textContent === '2'",timeout=25000);assert page.locator('#boxes').inner_text()=='3'
 page.locator('#test').click();page.wait_for_function("document.getElementById('hits').textContent === '3'",timeout=25000);assert page.locator('#boxes').inner_text()=='2';assert page.locator('#mode').inner_text()=='DERROTA';page.screenshot(path=str(p/'03-derrota.png'))
 page.locator('#reset').click();assert page.locator('#boxes').inner_text()=='5';assert page.locator('#hits').inner_text()=='0';page.keyboard.down('w');page.wait_for_timeout(500);page.keyboard.up('w');assert page.locator('#position').inner_text()!='0.0 / 12.0';page.keyboard.press('b');assert not page.locator('#debug').is_checked();assert not errors,errors
 result=f'Chromium {b.version} (headless, modo compatible Canvas 2D; WebGL no disponible en este entorno)\nPASS: inicio 5 cajas; impacto 5→4; retorno al punto seguro y velocidad 0; sin duplicados tras 1.3 s; segundo impacto 4→3; tercero 3→2 y derrota; reinicio 5 cajas/0 impactos; W mueve; B oculta AABB.\nSin excepciones JavaScript.\n'
 (p/'pruebas-navegador.txt').write_text(result);print(result);b.close()
