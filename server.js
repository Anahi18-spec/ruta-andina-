import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('.', import.meta.url)));

const TIPOS_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2'
};

export function resolverRutaArchivo(urlPeticion, raiz = RAIZ) {
  const raizAbsoluta = resolve(raiz);
  const sinConsulta = (urlPeticion || '/').split(/[?#]/, 1)[0];
  const rutaDecodificada = decodeURIComponent(sinConsulta);
  const rutaBase = rutaDecodificada === '/favicon.ico' ? '/favicon.svg' : rutaDecodificada;
  const rutaRelativa = rutaBase.startsWith('/') ? rutaBase : `/${rutaBase}`;
  const destino = resolve(raizAbsoluta, `.${rutaRelativa}`);
  if (destino !== raizAbsoluta && !destino.startsWith(`${raizAbsoluta}${sep}`)) {
    return null;
  }
  return destino === raizAbsoluta ? resolve(raizAbsoluta, 'index.html') : destino;
}

export function crearServidor(raiz = RAIZ) {
  return http.createServer(async (req, res) => {
    try {
      const archivo = resolverRutaArchivo(req.url, raiz);
      if (!archivo) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Prohibido');
        return;
      }
      const datos = await readFile(archivo);
      const tipo = TIPOS_MIME[extname(archivo).toLowerCase()] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'no-store' });
      res.end(datos);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('No encontrado');
    }
  });
}

const esEjecucionDirecta =
  Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (esEjecucionDirecta) {
  const puerto = Number(process.env.PORT || 5173);
  crearServidor().listen(puerto, '127.0.0.1', () => {
    console.log(`Ruta Andina: http://127.0.0.1:${puerto}`);
  });
}
