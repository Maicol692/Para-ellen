/* ============================================
   UTILIDADES
   ============================================ */
const $ = (selector, contexto = document) => contexto.querySelector(selector);
const aleatorio = (min, max) => Math.random() * (max - min) + min;

function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function celebrar() {
  if (typeof confetti !== "function") return;
  const colors = ["#7b1e3a", "#a63a56", "#d98ca0", "#f4b6c4", "#5a1229"];
  const fin = Date.now() + 1800;
  (function cuadro() {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0 }, colors });
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1 }, colors });
    if (Date.now() < fin) requestAnimationFrame(cuadro);
  })();
}

function confetiPequeno() {
  if (typeof confetti !== "function") return;
  confetti({
    particleCount: 70,
    spread: 70,
    origin: { y: 0.7 },
    colors: ["#7b1e3a", "#a63a56", "#d98ca0", "#f4b6c4"]
  });
}

function explosionDeCorazones(x, y, contenedor) {
  for (let i = 0; i < 10; i++) {
    const c = document.createElement("span");
    c.className = "particula-corazon";
    c.textContent = "❤";
    c.style.left = x + "px";
    c.style.top = y + "px";
    c.style.fontSize = aleatorio(14, 26) + "px";
    c.style.setProperty("--dx", aleatorio(-90, 90) + "px");
    c.style.setProperty("--dy", aleatorio(-90, 60) + "px");
    contenedor.appendChild(c);
    setTimeout(() => c.remove(), 950);
  }
}

/* ============================================
   FONDO: LLUVIA DE CORAZONES
   ============================================ */
const lluvia = $("#lluvia-corazones");

function nuevoCorazonDeFondo() {
  if (document.hidden || lluvia.children.length > 22) return;
  const c = document.createElement("span");
  c.className = "corazon-cae";
  c.textContent = "❤";
  c.style.left = aleatorio(0, 100) + "vw";
  c.style.fontSize = aleatorio(14, 34) + "px";
  c.style.animationDuration = aleatorio(9, 16) + "s";
  lluvia.appendChild(c);
  c.addEventListener("animationend", () => c.remove());
}
setInterval(nuevoCorazonDeFondo, 800);

/* ============================================
   1. GLOBOS
   ============================================ */
const MENSAJES_GLOBOS = [
  "Te amo",
  "Eres la niña más hermosa del mundo",
  "Estoy muy orgulloso de ti",
  "Feliz cumpleaños",
  "Deseo que seas muy feliz",
  "Tienes los ojos más bellos del mundo",
  "Amo tus rizos",
  "Mi dinoñellen",
  "Hoy es tu día, mi niña hermosa",
  "Eres muy especial para mí"
];

const COLORES_GLOBOS = ["#7b1e3a", "#9b2c4b", "#b5465f", "#5a1229", "#c96a80"];

const areaGlobos = $("#area-globos");
const mensajeGlobo = $("#mensaje-globo");
const contadorGlobos = $("#contador-globos");
$("#total-globos").textContent = MENSAJES_GLOBOS.length;

let globosEnPantalla = 0;
let ordenMensajes = barajar(MENSAJES_GLOBOS.map((_, i) => i));
let posicionMensaje = 0;
const descubiertos = new Set();
let celebradoGlobos = false;

function crearGlobo() {
  if (document.hidden || globosEnPantalla >= 7) return;

  const globo = document.createElement("div");
  globo.className = "globo";
  globo.style.setProperty("--w", aleatorio(62, 86) + "px");
  globo.style.setProperty("--dur", aleatorio(7, 11) + "s");
  globo.style.setProperty("--sway", aleatorio(-30, 30) + "px");
  globo.style.setProperty("--color", COLORES_GLOBOS[Math.floor(Math.random() * COLORES_GLOBOS.length)]);
  globo.style.left = aleatorio(2, 84) + "%";

  globo.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    explotarGlobo(globo);
  });

  globo.addEventListener("animationend", () => quitarGlobo(globo));

  areaGlobos.appendChild(globo);
  globosEnPantalla++;
}

function quitarGlobo(globo) {
  if (globo.dataset.quitado) return;
  globo.dataset.quitado = "1";
  globo.remove();
  globosEnPantalla--;
}

function explotarGlobo(globo) {
  const area = areaGlobos.getBoundingClientRect();
  const caja = globo.getBoundingClientRect();
  const x = caja.left - area.left + caja.width / 2;
  const y = caja.top - area.top + caja.height / 2;

  quitarGlobo(globo);
  explosionDeCorazones(x, y, areaGlobos);

  // siguiente mensaje (se reparten todos antes de repetir)
  if (posicionMensaje >= ordenMensajes.length) {
    ordenMensajes = barajar(ordenMensajes);
    posicionMensaje = 0;
  }
  const indice = ordenMensajes[posicionMensaje++];
  const texto = MENSAJES_GLOBOS[indice];

  mostrarTextoFlotante(texto, x, y, area.width);

  mensajeGlobo.textContent = texto + " ❤";
  mensajeGlobo.classList.remove("nuevo");
  void mensajeGlobo.offsetWidth;
  mensajeGlobo.classList.add("nuevo");

  descubiertos.add(indice);
  contadorGlobos.textContent = descubiertos.size;

  if (descubiertos.size === MENSAJES_GLOBOS.length && !celebradoGlobos) {
    celebradoGlobos = true;
    celebrar();
  }
}

function mostrarTextoFlotante(texto, x, y, anchoArea) {
  const t = document.createElement("div");
  t.className = "texto-flotante";
  t.textContent = texto;
  areaGlobos.appendChild(t);

  const ancho = t.offsetWidth;
  const izquierda = Math.min(Math.max(x - ancho / 2, 8), anchoArea - ancho - 8);
  t.style.left = izquierda + "px";
  t.style.top = Math.max(y - 20, 10) + "px";
  setTimeout(() => t.remove(), 2500);
}

setInterval(crearGlobo, 1000);
crearGlobo();
crearGlobo();

/* ============================================
   2. PASTEL CON 17 VELAS
   ============================================ */
const TOTAL_VELAS = 17;
const contenedorVelas = $("#velas");
const contadorVelas = $("#contador-velas");
const btnReencender = $("#btn-reencender");
const btnLeerMensaje = $("#btn-leer-mensaje");
const modal = $("#modal-mensaje");
let velasApagadas = 0;

function armarVelas() {
  contenedorVelas.innerHTML = "";
  velasApagadas = 0;
  contadorVelas.textContent = "0";
  btnLeerMensaje.hidden = true;

  for (let i = 1; i <= TOTAL_VELAS; i++) {
    const vela = document.createElement("button");
    vela.type = "button";
    vela.className = "vela";
    vela.setAttribute("aria-label", "Apagar vela " + i);

    const llama = document.createElement("span");
    llama.className = "llama";
    vela.appendChild(llama);

    vela.addEventListener("click", () => apagarVela(vela));
    contenedorVelas.appendChild(vela);
  }
}

function apagarVela(vela) {
  if (vela.classList.contains("apagada")) return;
  vela.classList.add("apagada");

  const humo = document.createElement("span");
  humo.className = "humo";
  vela.appendChild(humo);
  setTimeout(() => humo.remove(), 1500);

  velasApagadas++;
  contadorVelas.textContent = velasApagadas;

  if (velasApagadas === TOTAL_VELAS) {
    btnLeerMensaje.hidden = false;
    setTimeout(abrirMensaje, 900);
  }
}

function abrirMensaje() {
  modal.classList.add("abierto");
  celebrar();
}

function cerrarMensaje() {
  modal.classList.remove("abierto");
}

btnReencender.addEventListener("click", armarVelas);
btnLeerMensaje.addEventListener("click", abrirMensaje);
$("#cerrar-modal").addEventListener("click", cerrarMensaje);
modal.addEventListener("click", (ev) => { if (ev.target === modal) cerrarMensaje(); });
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") cerrarMensaje(); });

armarVelas();

/* ============================================
   3. JUEGO DE MEMORIA
   ============================================ */
const IMAGENES_MEMORIA = [
  { id: "abrazo",  src: "img/bubu y dudu abrazandose.png", chroma: true },
  { id: "corazon", src: "img/bubu y dudu corazon.png" },
  { id: "paleta",  src: "img/dudu comiendo paleta.gif" },
  { id: "girando", src: "img/dudu girando.gif" }
];

const tablero = $("#tablero");
const contadorIntentos = $("#contador-intentos");
const mensajeMemoria = $("#mensaje-memoria");
let primera = null;
let bloqueado = false;
let intentos = 0;
let parejasHechas = 0;

function armarMemoria() {
  tablero.innerHTML = "";
  primera = null;
  bloqueado = false;
  intentos = 0;
  parejasHechas = 0;
  contadorIntentos.textContent = "0";
  mensajeMemoria.hidden = true;

  const cartas = barajar([...IMAGENES_MEMORIA, ...IMAGENES_MEMORIA]);

  cartas.forEach((dato) => {
    const carta = document.createElement("button");
    carta.type = "button";
    carta.className = "carta";
    carta.dataset.id = dato.id;
    carta.setAttribute("aria-label", "Carta");

    carta.innerHTML =
      '<div class="carta-interior">' +
        '<div class="cara frente">❤</div>' +
        '<div class="cara dorso"><img src="' + dato.src + '" alt=""' + (dato.chroma ? " data-chroma" : "") + "></div>" +
      "</div>";

    carta.addEventListener("click", () => voltear(carta));
    tablero.appendChild(carta);
  });

  aplicarFondoTransparente();
}

function voltear(carta) {
  if (bloqueado || carta.classList.contains("volteada") || carta.classList.contains("acertada")) return;

  carta.classList.add("volteada");

  if (!primera) {
    primera = carta;
    return;
  }

  intentos++;
  contadorIntentos.textContent = intentos;

  if (primera.dataset.id === carta.dataset.id) {
    primera.classList.add("acertada");
    carta.classList.add("acertada");
    primera = null;
    parejasHechas++;

    if (parejasHechas === IMAGENES_MEMORIA.length) {
      mensajeMemoria.textContent = "Las encontraste todas, mi niña hermosa. Dudu y yo estamos muy orgullosos de ti ❤";
      mensajeMemoria.hidden = false;
      mensajeMemoria.classList.remove("nuevo");
      void mensajeMemoria.offsetWidth;
      mensajeMemoria.classList.add("nuevo");
      celebrar();
    }
  } else {
    bloqueado = true;
    const anterior = primera;
    primera = null;
    setTimeout(() => {
      anterior.classList.remove("volteada");
      carta.classList.remove("volteada");
      bloqueado = false;
    }, 900);
  }
}

$("#btn-reiniciar-memoria").addEventListener("click", armarMemoria);
armarMemoria();

/* ============================================
   4. RAZONES POR LAS QUE TE AMO
   ============================================ */
const RAZONES = [
  "Porque tu sonrisa me alegra cualquier día",
  "Porque amo tus rizos",
  "Porque tienes los ojos más bellos del mundo",
  "Porque contigo todo se siente más bonito",
  "Porque eres más fuerte de lo que crees",
  "Porque estoy muy orgulloso de ti",
  "Porque el día que te conocí sentí una conexión única",
  "Porque quiero verte sonreír todos los días",
  "Porque mereces solo cosas buenas",
  "Porque eres la mujer más especial y única",
  "Porque contigo quiero ser mejor cada día",
  "Porque eres mi niña hermosa",
  "Porque siempre quiero estar a tu lado",
  "Porque eres mi dinoñellen"
];

const razonTexto = $("#razon-texto");
const contadorRazones = $("#contador-razones");
const duduPaleta = $("#dudu-paleta");
$("#total-razones").textContent = RAZONES.length;

let ordenRazones = barajar(RAZONES.map((_, i) => i));
let posicionRazon = 0;
let razonesVistas = 0;

$("#btn-razon").addEventListener("click", () => {
  if (posicionRazon >= ordenRazones.length) {
    ordenRazones = barajar(ordenRazones);
    posicionRazon = 0;
  }
  const indice = ordenRazones[posicionRazon++];

  razonTexto.textContent = RAZONES[indice] + " ❤";
  razonTexto.classList.remove("nuevo");
  void razonTexto.offsetWidth;
  razonTexto.classList.add("nuevo");

  duduPaleta.classList.remove("salto");
  void duduPaleta.offsetWidth;
  duduPaleta.classList.add("salto");

  if (razonesVistas < RAZONES.length) {
    razonesVistas++;
    contadorRazones.textContent = razonesVistas;
    if (razonesVistas === RAZONES.length) confetiPequeno();
  }
});

/* ============================================
   5. RASPA Y DESCUBRE (VALES)
   ============================================ */
const VALES = [
  "Vale por un muchisisimo abrazos",
  "Vale por un 5 chistes malos niejejej",
  "Vale para que te cante una cancion, si? okay",
  "Vale por todo un dia consintiendote",
  "Vale por 50 picos para ti",
  "Vale por 10 crepas",
  "Vale para hablar toda una tarde conmigo awww"
];

const cajaRaspa = $("#raspa-caja");
const lienzo = $("#raspa-lienzo");
const ctx = lienzo.getContext("2d", { willReadFrequently: true });
const valeTexto = $("#vale-texto");

let valeActual = Math.floor(Math.random() * VALES.length);
let raspando = false;
let revelado = false;
let movimientos = 0;

function prepararRaspa() {
  const ancho = cajaRaspa.clientWidth;
  const alto = cajaRaspa.clientHeight;
  lienzo.width = ancho;
  lienzo.height = alto;

  revelado = false;
  lienzo.style.transition = "none";
  lienzo.style.opacity = "1";
  lienzo.style.pointerEvents = "auto";

  valeTexto.textContent = VALES[valeActual] + " ❤";

  ctx.globalCompositeOperation = "source-over";
  const degradado = ctx.createLinearGradient(0, 0, ancho, alto);
  degradado.addColorStop(0, "#7b1e3a");
  degradado.addColorStop(1, "#a63a56");
  ctx.fillStyle = degradado;
  ctx.fillRect(0, 0, ancho, alto);

  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.font = "26px Arial, sans-serif";
  ctx.textAlign = "center";
  for (let fila = 0; fila < alto / 34 + 1; fila++) {
    for (let col = 0; col < ancho / 44 + 1; col++) {
      ctx.fillText("❤", col * 44 + (fila % 2) * 22, fila * 34 + 24);
    }
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "500 24px Fredoka, Arial, sans-serif";
  ctx.fillText("Raspa aquí", ancho / 2, alto / 2 + 8);

  // se reactiva la transición después de dibujar
  requestAnimationFrame(() => { lienzo.style.transition = "opacity 0.6s ease"; });
}

function posicionEnLienzo(ev) {
  const r = lienzo.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (lienzo.width / r.width),
    y: (ev.clientY - r.top) * (lienzo.height / r.height)
  };
}

function raspar(ev) {
  if (!raspando || revelado) return;
  const p = posicionEnLienzo(ev);
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
  ctx.fill();

  movimientos++;
  if (movimientos % 6 === 0) revisarProgreso();
}

function revisarProgreso() {
  const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height).data;
  let transparentes = 0;
  let total = 0;
  for (let i = 3; i < datos.length; i += 16) {
    total++;
    if (datos[i] === 0) transparentes++;
  }
  if (transparentes / total > 0.5) {
    revelado = true;
    lienzo.style.opacity = "0";
    lienzo.style.pointerEvents = "none";
    confetiPequeno();
  }
}

lienzo.addEventListener("pointerdown", (ev) => {
  raspando = true;
  lienzo.setPointerCapture(ev.pointerId);
  raspar(ev);
});
lienzo.addEventListener("pointermove", raspar);
lienzo.addEventListener("pointerup", () => { raspando = false; });
lienzo.addEventListener("pointercancel", () => { raspando = false; });

$("#btn-otro-vale").addEventListener("click", () => {
  valeActual = (valeActual + 1) % VALES.length;
  prepararRaspa();
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(prepararRaspa);
} else {
  prepararRaspa();
}

/* ============================================
   QUITAR EL FONDO VERDE DE "bubu y dudu abrazandose"
   (funciona cuando abres la página con un servidor local,
    por ejemplo Live Server de VS Code. Si no funciona,
    simplemente se ve la imagen original.)
   ============================================ */
function aplicarFondoTransparente() {
  const imagenes = document.querySelectorAll("img[data-chroma]");
  if (!imagenes.length) return;

  const origen = new Image();
  origen.onload = () => {
    try {
      const c = document.createElement("canvas");
      c.width = origen.naturalWidth;
      c.height = origen.naturalHeight;
      const x = c.getContext("2d");
      x.drawImage(origen, 0, 0);

      const d = x.getImageData(0, 0, c.width, c.height);
      const p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const r = p[i], g = p[i + 1], b = p[i + 2];
        if (g > 140 && g > r * 1.5 && g > b * 1.5) p[i + 3] = 0;
      }
      x.putImageData(d, 0, 0);

      const url = c.toDataURL("image/png");
      document.querySelectorAll("img[data-chroma]").forEach((img) => { img.src = url; });
    } catch (error) {
      /* sin servidor local el navegador bloquea esto: se deja la imagen original */
    }
  };
  origen.src = imagenes[0].getAttribute("src");
}

aplicarFondoTransparente();

/* ============================================
   APARICIÓN SUAVE DE LAS SECCIONES
   ============================================ */
document.documentElement.classList.add("js");

if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observador.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((s) => observador.observe(s));
} else {
  document.querySelectorAll(".reveal").forEach((s) => s.classList.add("visible"));
}