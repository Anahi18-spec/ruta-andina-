import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('.', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};
const puerto = Number(process.env.PORT || 5173);

http.createServer(async (req, res) => {
  try {
    const rutaUrl = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const ruta = resolve(raiz, '.' + rutaUrl);

    if (ruta !== resolve(raiz) && !ruta.startsWith(resolve(raiz) + sep)) {
      res.writeHead(403);
      return res.end('Prohibido');
    }

    const archivo = ruta === resolve(raiz) ? resolve(raiz, 'index.html') : ruta;
    const datos = await readFile(archivo);
    res.writeHead(200, {
      'Content-Type': mime[extname(archivo)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(datos);
  } catch {
    res.writeHead(404);
    res.end('No encontrado');
  }
}).listen(puerto, '127.0.0.1', () => {
  console.log(`Ruta Andina: http://localhost:${puerto}`);
});
