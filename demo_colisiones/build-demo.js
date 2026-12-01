import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const js=['src/render.js','src/colisiones.js','src/demo.js'].map(read).join('\n').replace(/^import .*;\s*$/gm,'').replace(/\bexport function\b/g,'function');
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>').replace('<script type="module" src="src/demo.js"></script>','<script type="module">'+js+'</script>');
writeFileSync(new URL('Demo_Ruta_Andina.html',import.meta.url),html);
