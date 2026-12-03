import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const EXPORTS_DIR = path.join(ROOT, 'exports');
const PORT = Number(process.env.QA_PORT || 5179);

async function cargarPlaywright() {
  try {
    return await import('playwright');
  } catch {}
  const rutasAlternativas = [
    path.join(ROOT, '..', 'chicha-overdrive-greenfield', 'node_modules', 'playwright', 'index.mjs'),
    path.join(ROOT, '..', 'chicha-overdrive-greenfield', 'node_modules', 'playwright', 'index.js'),
    'C:\\Proyectos\\chicha-overdrive-greenfield\\node_modules\\playwright\\index.mjs',
    'C:\\Proyectos\\chicha-overdrive-greenfield\\node_modules\\playwright\\index.js'
  ];
  for (const candidata of rutasAlternativas) {
    if (fs.existsSync(candidata)) {
      const mod = await import(pathToFileURL(candidata).href);
      return mod.default || mod;
    }
  }
  return null;
}

async function esperarServidor(url, timeoutMs = 15000) {
  const inicio = Date.now();
  while (Date.now() - inicio < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

async function ejecutarQA() {
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });
  const playwright = await cargarPlaywright();
  if (!playwright || !playwright.chromium) {
    console.error('[QA ERROR] Playwright no disponible. Ejecuta npm install -D playwright && npx playwright install chromium');
    process.exit(1);
  }

  const servidor = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'ignore'
  });

  const url = `http://127.0.0.1:${PORT}/`;
  const listo = await esperarServidor(url);
  if (!listo) {
    servidor.kill();
    console.error(`[QA ERROR] server.js no respondio en ${url}`);
    process.exit(1);
  }

  const pageErrors = [];
  const consoleErrors = [];
  let browser;
  let canvasStats = null;

  try {
    browser = await playwright.chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--autoplay-policy=no-user-gesture-required'
      ]
    });

    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();

    page.on('pageerror', (err) => {
      pageErrors.push(err?.stack || err?.message || String(err));
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!txt.includes('chrome-extension://') && !txt.includes('favicon.ico')) {
          consoleErrors.push(txt);
        }
      }
    });

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(1600);

    const estadoMenuInicial = await page.evaluate(() => ({
      menuRanuras: Boolean(document.getElementById('ruta-andina-menu-ranuras')),
      cantidadRanuras: document.querySelectorAll('#ruta-andina-menu-ranuras [data-slot-id]').length,
      cineMontada: Boolean(document.getElementById('ruta-andina-hud-cinematica')),
      cargaMontada: Boolean(document.getElementById('ruta-andina-pantalla-carga')),
      hudOculto: Boolean(document.querySelector('.hud')?.hidden),
      overlaysGameplay: [
        'aviso-puntero-ruta',
        'minimapa-radar-circular',
        'walkie-talkie-rogelio',
        'hud-radio-andina',
        'hud-telemetria-frenos',
        'hud-telemetria-altitud',
        'hud-evento-dinamico'
      ].filter(id => Boolean(document.getElementById(id)))
    }));

    if (!estadoMenuInicial.menuRanuras || estadoMenuInicial.cantidadRanuras !== 3 || !estadoMenuInicial.hudOculto || estadoMenuInicial.overlaysGameplay.length > 0) {
      throw new Error(`Fallo aislamiento DOM en INITIAL_MENU: ${JSON.stringify(estadoMenuInicial)}`);
    }

    const botonRanura = page.locator('[data-slot-id="SLOT_1"]').first();
    await botonRanura.click({ timeout: 2500 });
    await page.waitForTimeout(550);

    const estadoIntro = await page.evaluate(() => ({
      menuRanuras: Boolean(document.getElementById('ruta-andina-menu-ranuras')),
      cineMontada: Boolean(document.getElementById('ruta-andina-hud-cinematica')),
      hudOculto: Boolean(document.querySelector('.hud')?.hidden),
      overlaysGameplay: [
        'aviso-puntero-ruta',
        'minimapa-radar-circular',
        'walkie-talkie-rogelio',
        'hud-radio-andina'
      ].filter(id => Boolean(document.getElementById(id)))
    }));

    if (estadoIntro.menuRanuras || !estadoIntro.cineMontada || !estadoIntro.hudOculto || estadoIntro.overlaysGameplay.length > 0) {
      throw new Error(`Fallo aislamiento DOM en INTRO_CINEMATIC: ${JSON.stringify(estadoIntro)}`);
    }

    await page.keyboard.press('Space');
    await page.waitForTimeout(1600);

    await page.keyboard.press('KeyB');
    await page.keyboard.press('KeyT');
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(550);
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(250);

    const estadoGameplay = await page.evaluate(() => {
      const rect = id => {
        const el = document.getElementById(id);
        if (!el || el.hidden) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const intersecta = (a, b) => Boolean(a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
      const rWalkie = rect('walkie-talkie-rogelio');
      const rRadio = rect('hud-radio-andina');
      const rRadar = rect('minimapa-radar-circular');
      const rEvento = rect('hud-evento-dinamico');
      const rAvisoPuntero = rect('aviso-puntero-ruta');
      const rBrujula = rect('brujula-puesto');
      return {
        menuRanuras: Boolean(document.getElementById('ruta-andina-menu-ranuras')),
        cineMontada: Boolean(document.getElementById('ruta-andina-hud-cinematica')),
        cargaMontada: Boolean(document.getElementById('ruta-andina-pantalla-carga')),
        hudVisible: Boolean(document.querySelector('.hud') && !document.querySelector('.hud').hidden),
        frenosSub: document.getElementById('hud-frenos-sub')?.textContent || '',
        altitudTexto: document.getElementById('hud-altitud-msnm')?.textContent || '',
        eventoTexto: document.getElementById('hud-evento-titulo')?.textContent || '',
        radioTexto: document.getElementById('hud-radio-estacion')?.textContent || '',
        solapamientoWalkieRadio: intersecta(rWalkie, rRadio),
        solapamientoRadarRadio: intersecta(rRadar, rRadio),
        solapamientoEventoRadio: intersecta(rEvento, rRadio),
        solapamientoAvisoBrujula: intersecta(rAvisoPuntero, rBrujula)
      };
    });

    if (
      estadoGameplay.menuRanuras ||
      estadoGameplay.cineMontada ||
      estadoGameplay.cargaMontada ||
      !estadoGameplay.hudVisible ||
      !estadoGameplay.frenosSub.includes('E1/3') ||
      !estadoGameplay.altitudTexto.includes('msnm') ||
      !estadoGameplay.eventoTexto ||
      !estadoGameplay.radioTexto.includes('AM') ||
      estadoGameplay.solapamientoWalkieRadio ||
      estadoGameplay.solapamientoRadarRadio ||
      estadoGameplay.solapamientoEventoRadio ||
      estadoGameplay.solapamientoAvisoBrujula
    ) {
      throw new Error(`Fallo HUD GoldSrc o solapamiento en GAMEPLAY: ${JSON.stringify(estadoGameplay)}`);
    }

    await page.screenshot({ path: path.join(EXPORTS_DIR, 'qa_last_frame.png') });

    await page.keyboard.press('KeyC');
    await page.keyboard.press('KeyC');
    await page.keyboard.press('KeyC');
    await page.keyboard.down('KeyW');
    await page.keyboard.down('KeyA');
    await page.waitForTimeout(350);
    await page.keyboard.up('KeyA');
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(180);
    const estadoCabina = await page.evaluate(() => ({
      camaraTexto: document.getElementById('hud-modo-camara')?.textContent || ''
    }));
    if (!estadoCabina.camaraTexto.includes('Cabina')) {
      throw new Error(`Fallo activacion camara primera persona cabina (tecla C): ${JSON.stringify(estadoCabina)}`);
    }
    await page.keyboard.press('KeyC');
    await page.waitForTimeout(160);

    await page.keyboard.press('F9');
    await page.waitForTimeout(250);
    await page.keyboard.down('KeyI');
    await page.waitForTimeout(180);
    await page.keyboard.up('KeyI');
    const estadoTrailerActivo = await page.evaluate(() => {
      const hud = document.querySelector('.hud');
      const estiloHud = hud ? getComputedStyle(hud) : null;
      return {
        modoTrailer: document.body.dataset.modoTrailer,
        hudOcultoVisual: Boolean(estiloHud && (estiloHud.visibility === 'hidden' || Number(estiloHud.opacity) === 0))
      };
    });
    if (estadoTrailerActivo.modoTrailer !== 'true' || !estadoTrailerActivo.hudOcultoVisual) {
      throw new Error(`Fallo activacion camara trailer F9: ${JSON.stringify(estadoTrailerActivo)}`);
    }
    await page.keyboard.press('F9');
    await page.waitForTimeout(250);
    const estadoTrailerCerrado = await page.evaluate(() => ({
      modoTrailer: document.body.dataset.modoTrailer,
      hudVisible: Boolean(document.querySelector('.hud') && !document.querySelector('.hud').hidden)
    }));
    if (estadoTrailerCerrado.modoTrailer !== 'false' || !estadoTrailerCerrado.hudVisible) {
      throw new Error(`Fallo salida camara trailer F9: ${JSON.stringify(estadoTrailerCerrado)}`);
    }

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const botonRanurasPausa = page.locator('#boton-ranuras-pausa').first();
    if (await botonRanurasPausa.count()) {
      await botonRanurasPausa.click({ timeout: 2500 });
      await page.waitForTimeout(500);
      const retornoMenu = await page.evaluate(() => ({
        menuRanuras: Boolean(document.getElementById('ruta-andina-menu-ranuras')),
        cantidadRanuras: document.querySelectorAll('#ruta-andina-menu-ranuras [data-slot-id]').length,
        hudOculto: Boolean(document.querySelector('.hud')?.hidden),
        overlaysResiduales: [
          'aviso-puntero-ruta',
          'panel-pausa-ruta',
          'minimapa-radar-circular',
          'walkie-talkie-rogelio',
          'hud-radio-andina',
          'hud-telemetria-frenos',
          'hud-telemetria-altitud',
          'hud-evento-dinamico'
        ].filter(id => Boolean(document.getElementById(id)))
      }));
      if (!retornoMenu.menuRanuras || retornoMenu.cantidadRanuras !== 3 || !retornoMenu.hudOculto || retornoMenu.overlaysResiduales.length > 0) {
        throw new Error(`Fallo desmontaje completo al regresar a INITIAL_MENU: ${JSON.stringify(retornoMenu)}`);
      }
    }

    canvasStats = await page.evaluate(() => {
      const c = document.querySelector('canvas');
      if (!c) return { exists: false };
      const r = c.getBoundingClientRect();
      return { exists: true, width: r.width, height: r.height };
    });

    await context.close();
  } finally {
    if (browser) await browser.close();
    servidor.kill();
  }

  const reporte = {
    url,
    canvasStats,
    modoTrailerVerificado: true,
    pageErrorCount: pageErrors.length,
    consoleErrorCount: consoleErrors.length,
    pageErrors,
    consoleErrors,
    screenshot: path.join('exports', 'qa_last_frame.png')
  };
  fs.writeFileSync(path.join(EXPORTS_DIR, 'qa_browser_report.json'), JSON.stringify(reporte, null, 2), 'utf8');

  if (!canvasStats?.exists || canvasStats.width < 100 || canvasStats.height < 100) {
    console.error('[QA FAIL] No se detecto canvas WebGL visible:', canvasStats);
    process.exit(1);
  }

  if (pageErrors.length > 0 || consoleErrors.length > 0) {
    console.error('[QA FAIL] Errores reales detectados en Chromium:');
    for (const e of pageErrors) console.error('  [PAGEERROR]', e);
    for (const e of consoleErrors) console.error('  [CONSOLE]', e);
    process.exit(1);
  }

  console.log('[QA BROWSER PASS] Ruta Andina verificada en Chromium real con 0 errores JS/WebGL.');
}

ejecutarQA().catch((err) => {
  console.error('[QA CRASH]', err);
  process.exit(1);
});
