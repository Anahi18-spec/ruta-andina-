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
    await page.waitForTimeout(1800);

    const botonRanura = page.locator('[data-slot-id="SLOT_1"], button:has-text("Jugar"), button:has-text("Nueva Partida"), button:has-text("Cargar Partida")').first();
    if (await botonRanura.count()) {
      try {
        await botonRanura.click({ timeout: 2500 });
        await page.waitForTimeout(900);
      } catch {}
    }

    await page.keyboard.press('Space');
    await page.waitForTimeout(900);

    await page.keyboard.down('KeyW');
    await page.waitForTimeout(600);
    await page.keyboard.up('KeyW');
    await page.waitForTimeout(300);

    canvasStats = await page.evaluate(() => {
      const c = document.querySelector('canvas');
      if (!c) return { exists: false };
      const r = c.getBoundingClientRect();
      return { exists: true, width: r.width, height: r.height };
    });

    await page.screenshot({ path: path.join(EXPORTS_DIR, 'qa_last_frame.png') });
    await context.close();
  } finally {
    if (browser) await browser.close();
    servidor.kill();
  }

  const reporte = {
    url,
    canvasStats,
    pageErrorCount: pageErrors.length,
    consoleErrorCount: consoleErrors.length,
    pageErrors,
    consoleErrors,
    screenshot: path.join('exports', 'qa_last_frame.png')
  };
  fs.writeFileSync(path.join(EXPORTS_DIR, 'qa_browser_report.json'), JSON.stringify(report, null, 2), 'utf8');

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
