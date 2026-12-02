# PLAN MAESTRO v2 · RUTA ANDINA: EDITION STEAM (TOTALLY RELIABLE STYLE)

## 0. Principios de Arquitectura y Reglas Estrictas
- **Arquitectura Modular Obligatoria (5 archivos en `src/`):**
  1. `src/escenario.js` (`feature/escenario`) — Biomas, 10 rutas, Hub 3D de la casa evolutiva, tráfico/fauna viva, clima dinámico, obstáculos y generador de Turno Infinito.
  2. `src/vehiculo.js` (`feature/vehiculo`) — Flota de 4 vehículos, físicas de suspensión arcade, 4 tipos de carga física en tolva, onda de bocina, mejoras mecánicas, repartidores IA y 2do jugador en pantalla dividida.
  3. `src/colisiones.js` (`feature/colisiones`) — Hitboxes OBB precisas al 85 % del volumen visual, visor debug (`F3`), detección de salida de pista (sistema de multas), explosiones y debouncing estricto.
  4. `src/partida.js` (`feature/entregas`) — Historia, economía (`S/`), multas, temporizadores por paquete, garaje/tienda/mejoras de casa en `localStorage`, 12 logros, Modo Carrera (IA / Split-Screen / Sala P2P) y motor musical/sonoro adaptativo Web Audio API.
  5. `src/interfaz.js` (`feature/interfaz`) — Cinemática inicial, pantallas de carga temáticas, Pointer Lock real, HUD Toy-Box Arcade, Walkie-Talkie de Don Rogelio, minimapa radar circular, garaje/casa interactiva y Cámara de Tráiler (`F9`).
- **CERO COMENTARIOS:** No incluir comentarios (`//` ni `/* */`) en ningún archivo `.js`, `.html` o `.css`.
- **CERO DEPENDENCIAS EXTERNAS DE ASSETS:** Todos los modelos 3D (geometrías compuestas estilizadas al nivel de la camioneta), texturas PBR (`CanvasTexture`), iconos (SVG inline) y música/SFX (Web Audio API) se generan proceduralmente en tiempo real.
- **Compatibilidad de Entrada:** Mantener intacto el punto de arranque de `index.html`, `package.json` y `server.js`, validando compilación con `npm run build` y sin errores en consola.

---

## 1. Ajustes Técnicos de Calidad Comercial (Base Obligatoria)
1. **Hitboxes OBB al 85 % + Depurador `F3`:**
   - Calcular cajas orientadas (`OBB`) en `colisiones.js` ajustadas exactamente al 85 % de la geometría visual de cada roca, barril, barrera, auto o animal (nunca esferas sobredimensionadas).
   - Rozar ligeramente un borde aplica sacudida de suspensión y chispas sin perder carga; el impacto real ejecuta colisión completa.
   - Al pulsar `F3` se alterna un wireframe verde/rojo sobre todas las hitboxes activas para auditoría instantánea.
2. **Pointer Lock Real y Cámara Fija Dinámica:**
   - Al pulsar **Jugar** o hacer clic sobre el canvas en partida, capturar el puntero con `canvas.requestPointerLock()` para ocultar el mouse.
   - Cámara fija trasera con anticipación suave en curvas, inclinación dinámica con nitro y liberación automática del puntero al pausar (`ESC`), abrir Garaje/Casa o terminar carrera.
3. **Pantallas de Carga Temáticas con Progreso Real:**
   - Al entrar a cualquier mapa o al Hub, mostrar pantalla de carga estilizada con icono SVG del bioma, consejo divertido de Don Rogelio y barra de progreso real mientras se construyen las texturas procedurales `CanvasTexture` y las mallas 3D.
4. **Cámara de Tráiler (`F9`) y Game Juice:**
   - Tecla `F9`: oculta el HUD y habilita modo cámara libre/cinemática suave a 60 FPS para grabar material promocional.
   - **Slow-Mo Dramático (`0.35x` durante `0.45s`) + Hit-Stop:** Se dispara cuando explota un barril químico, cuando esquivas un choque por centímetros o al completar la última entrega con menos de 3 segundos en el reloj.

---

## 2. Historia Jugable y Hub 3D Vivo ("De Choza a Mansión")
1. **Cinemática de Introducción (`25–30s`, saltable con `Espacio`):**
   - Secuencia animada en 3D frente a la humilde choza andina del protagonista. Un cartel desgastado de *"SE BUSCA REPARTIDOR — PAGO AL DÍA"* vuela con el viento hasta la puerta; el repartidor se coloca su sombrero, sube a *La Chatita* prestada y arranca su carrera con **`S/ 50`** en el bolsillo.
2. **La Casa del Protagonista como Menú Principal 3D Interactivo:**
   - La cámara orbita suavemente el terreno real del protagonista mientras navegas el menú, y la casa **se reconstruye y evoluciona físicamente en 3D** al comprar mejoras:
     - **Nivel 1 (Inicial — `S/ 0`):** Choza de adobe con techo de calamina oxidada, fogata humeante y camioneta destartalada.
     - **Nivel 2 (`S/ 600`):** Casa de ladrillo tarrajeada, garaje techado de madera y jardín con flores andinas.
     - **Nivel 3 (`S/ 1,600`):** Casa andina de dos pisos con balcón de madera, taller mecánico iluminado y mascota animada (llama o perro pastor) caminando por el patio.
     - **Nivel 4 (`S/ 3,500`):** Mansión Andina en la cima con mirador panorámico, vitrina de trofeos 3D y tu flota completa estacionada.

---

## 3. Economía, Multas de Tránsito, Temporizadores y Logros
1. **Temporizador por Paquete y Bonificaciones:**
   - Cada puesto asigna un límite de tiempo visible. Entregar a tiempo otorga **Pago Base + Propina por Velocidad + Bono de Carga Intacta**.
   - **Evento Aleatorio "Paquete Exprés Dorado":** En rutas avanzadas aparece un encargo urgente con pago `x3` anunciado por el Walkie-Talkie.
2. **Sistema de Multas por Salir de la Carretera:**
   - El juego se centra en dominar la carretera y sus atajos autorizados. Salir del asfalto activa una alerta de **Radar de Tránsito** con **2.5 segundos de gracia** para regresar.
   - Superar el margen de gracia o atropellar fauna/peatones dispara una **Multa en vivo (`-S/ 25` a `-S/ 60`)** con flash rojo/azul de sirena, sonido policial y boleta animada en pantalla.
   - Si el dinero llega a `S/ 0` y pierdes todas las cajas, pierdes el turno y puedes reintentar o aceptar un adelanto de Don Rogelio.
3. **12 Logros Estilo Steam (Persistentes en `localStorage`):**
   - Pop-up dorado deslizable al desbloquear hitos como: *Primer Sueldo*, *Intocable (0 choques)*, *Rey de la Bocina (aparta 20 obstáculos)*, *Bomba Desactivada*, *De Choza a Mansión*, *As del Volante (3 estrellas en 5 mapas)*, *Sobreviviente Infinito (10 entregas seguidas)*, *Campeón Andino*, etc.

---

## 4. Tipos de Paquetes Especiales (Caos Físico en la Tolva)
Implementar 4 clases físicas distintas dentro de la tolva en `src/vehiculo.js` y `src/partida.js`:
1. **Caja Estándar (`FRAGILE`):** Peso equilibrado, rebota con baches y sale volando en choques sin red de sujeción.
2. **Barril Químico / Explosivo:** Tiene luz parpadeante y cuenta regresiva; un golpe fuerte o llegar a `0s` provoca detonación con partículas y lanza la camioneta por los aires con física estilo *Totally Reliable Delivery Service*.
3. **Carga Ultra-Pesada (Estatua Inca / Caja Fuerte):** Hunde la suspensión trasera, reduce la aceleración cuesta arriba y obliga a tomar impulso en rampas.
4. **Carga Delicada (Cristalería / Pastel VIP):** Muestra un medidor de estabilidad/vibración; sacudidas bruscas o conducir fuera del asfalto la agrietan reduciendo la propina hasta romperse.

---

## 5. Garaje, Flota de 4 Vehículos y Taller de Mejoras
Modelado 3D compuesto de alto detalle (al mismo nivel de la camioneta actual) con diferencias reales de conducción:
1. **Flota Desbloqueable:**
   - **La Chatita (Pickup Oxidada — Gratis):** Ágil, equilibrada y divertida.
   - **El Toro (Furgoneta Cerrada — `S/ 900`):** Tolva cerrada que reduce caídas laterales de cajas, mayor peso e inercia en curvas.
   - **El Cóndor (Buggy Todo-Terreno — `S/ 1,800`):** Suspensión de recorrido largo, alta velocidad punta y gran respuesta en saltos/atajos.
   - **El Titán (Camión 6x6 — `S/ 3,000`):** Tracción total imparable en hielo, barro y cargas ultra-pesadas.
2. **Mejoras del Taller (Niveles 1–3 por pieza):**
   - **Red de Sujeción:** Reduce drásticamente el rebote y expulsión de cajas en baches.
   - **Parachoques Reforzado:** Absorbe 1 impacto por recorrido sin descontar caja ni activar multa de daño.
   - **Neumáticos Todo-Clima:** Mejora agarre en hielo (Nevado) y lluvia (Selva).
   - **Tanque de Nitro:** Mayor duración y recarga más rápida con `Shift`.
   - **Bocina Sónica:** Duplica el radio de la onda expansiva (`H`) para apartar tráfico y animales desde más lejos.
   - **Personalización Cosmética:** 6 paletas de pintura + sombreros 3D para el repartidor en cabina (Chullo Andino, Gorra Clásica, Casco de Rally, Sombrero de Copa, Corona Dorada).

---

## 6. 10 Biomas Temáticos + Tráfico Vivo + Modo Turno Infinito
Cada mapa debe construirse con su propia geometría de carretera (curvas, pendientes, puentes, túneles, rampas), paleta de iluminación, props 3D detallados (al nivel del vehículo), peligros únicos y capa musical propia:
1. **Valle del Cóndor (Día Soleado):** Puestos de feria, llamas cruzando, perros callejeros, puentes de piedra y melodía alegre de quena/charango.
2. **Puente del Abismo (Atardecer Ventoso):** Puente colgante extenso con ráfagas de viento lateral visibles (partículas de viento que empujan la camioneta) y desprendimientos anunciados.
3. **Nevado Huascarán (Crepúsculo Helado):** Placas de hielo de baja fricción, camiones quitanieves en circulación y bolas de nieve rodando por las laderas.
4. **Cañón de los Faroles (Noche Clara):** Iluminación cálida de faroles, autos imprudentes en sentido contrario, faros altos (`L`) y música nocturna de tensión.
5. **Ceja de Selva (Lluvia Tropical):** Lluvia 3D, charcos con aquaplaning, lodo en bordes, vegetación tropical densa y fauna cruzando la vía.
6. **Dunas Costeras (Mediodía Dorado):** Curvas peraltadas sobre arena, palmeras, viento con polvo dorado y rampas naturales.
7. **Mina Subterránea (Caverna con Antorchas):** Tramos techados con vigas de madera, cristales brillantes, vagonetas cruzando rieles y eco acústico.
8. **Pueblo en Fiesta (Tarde Festiva):** Calles empedradas con arcos de aguayo, guirnaldas de colores y peatones bailando que saltan a la acera al tocar la bocina (`H`).
9. **Ruta del Tren (Valle Industrial):** Dos cruces ferroviarios con barreras animadas, semáforos y un tren 3D que atraviesa periódicamente la vía.
10. **Cumbre Volcánica (Clímax Final):** Nubes ceniza, grietas con brillo de lava, rocas incandescentes y el reto más técnico del juego.

- **Mecánica de Tráfico Vivo y Bocina (`H`):**
  - Peatones, llamas, perros y autos lentos recorren o cruzan la pista.
  - Al pulsar `H` se dibuja una **onda sonora 3D expansiva** desde la parrilla del vehículo que hace saltar a los peatones a la acera, espanta a los animales fuera del camino y hace que los autos lentos se orillen.
- **Modo Turno Infinito (Procedural por Semilla):**
  - Genera segmentos infinitos (rectas, curvas, puentes, biomas rotativos y nuevos puestos) a partir de una semilla numérica. Cada entrega exitosa suma `+18s` al reloj y eleva el multiplicador de dinero (`x1.0`, `x1.5`, `x2.0`...) hasta quedarte sin tiempo o sin cajas.

---

## 7. Modo Carrera Competitivo ("Copa Repartidor Andino")
Accesible desde el menú principal con podio final basado en fórmula compuesta (**Velocidad + Paquetes Intactos - Multas**):
1. **Carrera vs 3 Repartidores IA:** Rivales con modelos distintos de la flota, suspensión real, cajas en su tolva e IA que sigue la carretera y esquiva obstáculos.
2. **Pantalla Dividida Local (2 Jugadores):** Renderizado dual en el mismo canvas (`setViewport` / `setScissor`) con Jugador 1 (`WASD + E + H + Shift`) y Jugador 2 (`Flechas + Enter + K + CtrlDerecho`).
3. **Salas Online / Red Local por Código de 4 Letras:**
   - Implementación ligera P2P (WebRTC DataChannel con señalización sencilla / sincronización instantánea por `BroadcastChannel` para pruebas locales en dos pestañas) mostrando posición, rotación, cajas y puntaje del amigo en tiempo real.

---

## 8. Rediseño del HUD ("Toy-Box Arcade") y Audio Procedural Adaptativo
1. **HUD Expresivo y Llamativo (`src/interfaz.js`):**
   - Tarjetas estilo *Toy-Box* con bordes gruesos cálidos, sombras dinámicas e iconos SVG diseñados a medida (dinero `S/`, temporizador pulsante, cajas por tipo, escudo de parachoques, barra de nitro, medidor de vibración/explosivo).
   - Pop-ups flotantes animados al centro: `+S/ 150 ¡ENTREGA PERFECTA!`, `-$25 MULTA FUERA DE VÍA`, `¡BOCINAZO LIMPIO!`.
   - **Walkie-Talkie de Don Rogelio:** Radio en esquina inferior izquierda con retrato SVG animado que vibra al transmitir consejos en vivo, alertas de clima/tren/radar y voz procedural tipo radio (pitido *roger beep* + modulación suave).
   - **Minimapa Radar Circular:** Muestra el trazado de la carretera, puestos pendientes, posición de tráfico/rivales, radares de multa y atajos de trocha.
2. **Música y Sonido Impecable (`Web Audio API` en `src/partida.js`):**
   - Secuenciador procedural ligero con tema musical distinto por bioma (escalas pentatónicas andinas, percusión suave, sintetizador nocturno, ritmo épico en volcán).
   - **Dinámica adaptativa:** Al quedar menos de `10s` en una entrega, el tempo musical sube un 15 % y se añade pulso de tensión.
   - SFX completos: motor acorde a vehículo/RPM, derrape, viento, lluvia, bocina sónica, sirena de multa, explosión de barril, ruptura de vidrio, fanfarria de victoria y caja registradora al cobrar dinero.

---

## 9. Orden de Ejecución Recomendado para Myrmex Studio (6 Fases)
Para evitar desincronización entre módulos, ejecutar el desarrollo en este orden secuencial validando tras cada fase:
- **Fase 1 (Core Técnico y Colisiones):** Hitboxes OBB al 85 % + debug `F3`, Pointer Lock + cámara fija dinámica, pantalla de carga temática y cámara de tráiler `F9`.
- **Fase 2 (Economía, Historia y Hub 3D):** Cinemática inicial, sistema de dinero/multas/temporizadores, `localStorage`, 12 logros y Casa del Protagonista evolutiva (Niveles 1–4).
- **Fase 3 (Flota, Taller y 4 Tipos de Carga):** 4 vehículos 3D detallados, mejoras mecánicas/cosméticas y físicas de cajas (estándar, explosiva, ultra-pesada, delicada) + Slow-Mo.
- **Fase 4 (10 Biomas, Tráfico Vivo y Turno Infinito):** Construir los 10 mapas variados con props de alto detalle, tráfico/peatones/animales que reaccionan a la bocina (`H`), trenes, viento y el generador de Turno Infinito.
- **Fase 5 (Modo Carrera Multijugador):** Carrera contra 3 repartidores IA, Pantalla Dividida 2 Jugadores y Salas por código de 4 letras.
- **Fase 6 (HUD Toy-Box, Walkie-Talkie y Música Adaptativa):** Rediseño visual completo del HUD, minimapa radar circular, Walkie-Talkie de Don Rogelio, música procedural por bioma y verificación final (`npm run build` + auditoría sin errores).