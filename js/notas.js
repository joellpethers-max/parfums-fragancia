// Dibujos de las notas de un perfume. El administrador escribe "Bergamota, iris" y acá se elige cómo se ve cada una.
let n = 0;
const svg = (dentro, defs = '') => `<svg viewBox="0 0 100 100" aria-hidden="true">${defs ? `<defs>${defs}</defs>` : ''}${dentro}</svg>`;
const rad = (id, a, b, x = 35, y = 30) => `<radialGradient id="${id}" cx="${x}%" cy="${y}%" r="75%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const vuelta = (k, f) => Array.from({ length: k }, (_, i) => f(360 / k * i, i)).join('');
const semillas = (k, r, c) => vuelta(k, (a, i) => `<ellipse cx="50" cy="${50 - r * (.45 + (i * 7 % 10) / 18)}" rx="1.7" ry="2.6" fill="${c}" transform="rotate(${a * 1.7} 50 50)"/>`);
const D = {
  flor: (a = '#fff', b = '#f7a8bd', c = '#f3b63f', k = 5) => { const g = 'n' + ++n; return svg(vuelta(k, t => `<path d="M50 52C30 44 28 14 50 5c22 9 20 39 0 47z" fill="url(#${g})" stroke="${b}" stroke-width=".8" transform="rotate(${t} 50 50)"/>`) + `<circle cx="50" cy="50" r="8" fill="${c}"/>` + vuelta(7, t => `<circle cx="50" cy="44" r="1.3" fill="#fff8" transform="rotate(${t} 50 50)"/>`), `<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`); },
  peonia: (a, b) => svg([[46, 9], [36, 8], [26, 7], [16, 5]].map(([r, k], j) => vuelta(k, t => `<ellipse cx="50" cy="${50 - r * .55}" rx="${r * .42}" ry="${r * .5}" fill="${j % 2 ? a : b}" stroke="#fff5" stroke-width=".7" transform="rotate(${t + j * 21} 50 50)"/>`)).join('')),
  citrico: (a, b, c) => svg(`<circle cx="50" cy="50" r="46" fill="${a}"/><circle cx="50" cy="50" r="41" fill="#fffbe8"/>${vuelta(9, t => `<path d="M50 47 40.5 15q9.5-6 19 0z" fill="${b}" stroke="${c}" stroke-width="1" stroke-linejoin="round" transform="rotate(${t} 50 50)"/>`)}<path d="M20 30A36 36 0 0 1 44 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`),
  maracuya: () => svg(`<circle cx="50" cy="50" r="46" fill="#5a1740"/><circle cx="50" cy="50" r="40" fill="#f6d9d3"/><circle cx="50" cy="50" r="33" fill="#f2a51f"/><circle cx="44" cy="43" r="22" fill="#ffc94a" opacity=".7"/>${semillas(17, 38, '#33101f')}<path d="M16 34A38 38 0 0 1 36 14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>`),
  pitaya: () => svg(`${vuelta(9, t => `<path d="M42 12Q46 0 56-2q2 9 3 14z" fill="#8fc04c" transform="rotate(${t} 50 50) translate(0 4)"/>`)}<circle cx="50" cy="50" r="42" fill="#e0246f"/><circle cx="50" cy="50" r="36" fill="#fff6f8"/>${semillas(38, 44, '#2a0b1e')}`),
  baya: (a, b) => { const g = 'n' + ++n; return svg([[34, 62], [64, 64], [49, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="url(#${g})"/><path d="m${x - 5} ${y - 14} 5 4 5-4-2 6 4 4H${x - 7}l4-4z" fill="${b}"/>`).join('') + '<path d="M50 20q8-14 24-13-4 13-22 14z" fill="#6f9b45"/>', rad(g, a, b)); },
  vainilla: () => svg(`<path d="M12 90C30 60 40 40 78 8" fill="none" stroke="#3b2013" stroke-width="6" stroke-linecap="round"/><path d="M26 94C42 66 56 50 90 26" fill="none" stroke="#54301b" stroke-width="5" stroke-linecap="round"/>${vuelta(5, t => `<path d="M42 56C30 50 30 32 42 26c12 6 12 24 0 30z" fill="#fffaf0" stroke="#ecd9a8" stroke-width=".8" transform="rotate(${t} 42 56)"/>`)}<circle cx="42" cy="56" r="6" fill="#efc24d"/>`),
  madera: (a = '#d9a066', b = '#8d5a33') => svg(`<ellipse cx="50" cy="56" rx="46" ry="38" fill="#5b371f"/><ellipse cx="50" cy="48" rx="46" ry="38" fill="${b}"/><ellipse cx="50" cy="48" rx="41" ry="33" fill="${a}"/>${[33, 25, 17, 9].map(r => `<ellipse cx="${50 + r % 4}" cy="48" rx="${r}" ry="${r * .8}" fill="none" stroke="${b}" stroke-width="1.6" opacity=".75"/>`).join('')}`),
  mar: () => { const g = 'n' + ++n; return svg(`<path d="M50 4C66 32 82 46 82 65a32 32 0 0 1-64 0C18 46 34 32 50 4z" fill="url(#${g})"/><path d="M30 62a21 21 0 0 0 13 21" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`, rad(g, '#e9fbff', '#4aa3c4')); },
  hoja: () => svg('<path d="M8 90C4 40 40 8 94 8 94 60 60 98 8 90z" fill="#7ea650"/><path d="M8 90C34 64 58 40 94 8" fill="none" stroke="#e4f0cf" stroke-width="2.5"/><path d="M30 68 26 42M48 51 46 26M36 63l28 6M54 45l26 4" stroke="#e4f0cf" stroke-width="1.5" fill="none"/>'),
  iris: () => svg(`${vuelta(3, t => `<path d="M50 50C24 62 22 90 50 97c28-7 26-35 0-47z" fill="#6a4bb0" stroke="#b9a5e6" transform="rotate(${t} 50 50)"/><path d="M50 56v24" stroke="#f5c542" stroke-width="4" stroke-linecap="round" transform="rotate(${t} 50 50)"/>`)}${vuelta(3, t => `<path d="M50 50C34 42 34 16 50 8c16 8 16 34 0 42z" fill="#9c82db" transform="rotate(${t} 50 50)"/>`)}`),
  ambar: (a = '#ffd98a', b = '#c0701a') => { const g = 'n' + ++n; return svg(`<path d="M22 22 54 6l32 22 6 36-28 30-42-6L6 54z" fill="url(#${g})"/><path d="m22 22 26 22 38-16M48 44l16 50M48 44 6 54" stroke="#fff" stroke-width="1.5" fill="none" opacity=".55"/>`, rad(g, a, b)); },
  perla: () => { const g = 'n' + ++n; return svg(`<circle cx="50" cy="50" r="44" fill="url(#${g})"/><ellipse cx="36" cy="30" rx="12" ry="7" fill="#fff" opacity=".85" transform="rotate(-35 36 30)"/>`, rad(g, '#fff', '#d9c3cf')); },
  haba: () => { const g = 'n' + ++n; return svg(`<path d="M14 62C10 34 34 12 60 14c24 2 34 24 24 38-8 11-20 6-30 14S42 92 28 86C20 82 16 74 14 62z" fill="url(#${g})"/><path d="M28 48C34 34 46 26 60 26" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`, rad(g, '#8a5636', '#2f170d')); },
};
const REGLAS = [
  [/maracuy|pasion/, D.maracuya], [/pitah?aya|dragon/, D.pitaya], [/limon|cidra|pomelo/, () => D.citrico('#f3cf2f', '#f9e36b', '#ecc52a')], [/bergamota|lima/, () => D.citrico('#9fbf3b', '#d6e27a', '#a9c343')], [/naranja|mandarina|citric/, () => D.citrico('#ef8a24', '#fbb257', '#ec8a2c')],
  [/azahar|jazmin|nardo|tuberosa|neroli|magnolia/, () => D.flor('#fff', '#f3e3c3', '#f0c04a', 6)], [/frangipani|plumeria/, () => D.flor('#ffd9e2', '#ee4d78', '#ffc94a')], [/peonia|rosa|clavel/, () => D.peonia('#f58bae', '#dc3f77')], [/iris|violeta(?!.*hoja)|lavanda|orris/, D.iris], [/flor|ylang|orquidea|lirio/, () => D.flor('#fff', '#f6b8cc', '#f0b437', 6)],
  [/hoja|menta|te verde|pachuli|patchuli|vetiver|albahaca/, D.hoja], [/grosella|mora|cereza|frutilla|frambuesa|baya/, () => D.baya('#a2467a', '#3d0f33')], [/ciruela|higo|uva/, () => D.baya('#a06bc4', '#4a2270')], [/manzana|pera|durazno|fruta/, () => D.baya('#ffb68a', '#d8542f')], [/ruibarbo/, () => D.baya('#f490ab', '#b3264f')],
  [/vainilla/, D.vainilla], [/tonka|cacao|chocolate|cafe|almendra/, D.haba], [/miel|caramelo|azucar/, () => D.ambar('#ffe08a', '#e39a12')], [/ambar|mirra|incienso|resina|benjui/, () => D.ambar()], [/madera|cedro|sandalo|oud|roble/, () => D.madera()], [/mar|sal|agua|oceano/, D.mar], [/almizcle|musk|algodon/, D.perla],
];
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const separar = s => String(s || '').split(/[,;/\n•·+|]+|\s+y\s+/).map(x => x.trim().replace(/^[-–.\s]+|[.\s]+$/g, '')).filter(Boolean).slice(0, 8);
export const dibujo = nota => (REGLAS.find(([r]) => r.test(plano(nota)))?.[1] || D.perla)();

// Fotos reales de ingredientes (licencias en img/notas/creditos.html). Si una nota no tiene foto, queda el dibujo.
const FOTOS = [
  [/algodon de azucar|algodon dulce/, 'algodondulce'],
  [/merengue/, 'merengue'],
  [/malvavisco/, 'malvavisco'],
  [/caramelo|toffee|dulce de leche/, 'caramelo'],
  [/pistacho/, 'pistacho'],
  [/avellana/, 'avellana'],
  [/\bron\b/, 'ron'],
  [/whisk|bourbon|conac/, 'whisky'],
  [/tabaco/, 'tabaco'],
  [/gamuza|\bante\b/, 'gamuza'],
  [/cuero/, 'cuero'],
  [/cebada/, 'cebada'],
  [/heno/, 'heno'],
  [/anana|\bpina\b/, 'anana'],
  [/nectarina/, 'nectarina'],
  [/frutos (rojos|silvestres|del bosque)/, 'bayas'],
  [/sauco/, 'sauco'],
  [/flor(es)? blancas?/, 'florblanca'],
  [/loto/, 'loto'],
  [/fresia/, 'fresia'],
  [/hibisco/, 'hibisco'],
  [/narciso/, 'narciso'],
  [/clavel/, 'clavel'],
  [/petitgrain/, 'petitgrain'],
  [/cipres|enebro/, 'cipres'],
  [/coriandro|cilantro/, 'coriandro'],
  [/tomillo/, 'tomillo'],
  [/albahaca/, 'albahaca'],
  [/sandalo|caoba/, 'sandalo'],
  [/frangipani.*roj|plumeria roj/, 'frangipanirojo'],
  [/frangipani|plumeria/, 'frangipani'],
  [/maracuy|pasion/, 'maracuya'],
  [/pitah?aya|dragon/, 'pitahaya'],
  [/bergamota/, 'bergamota'],
  [/\blima\b/, 'lima'],
  [/limon|cidra|yuzu/, 'limon'],
  [/pomelo|toronja/, 'pomelo'],
  [/mandarina|clementina/, 'mandarina'],
  [/azahar|neroli/, 'azahar'],
  [/naranja|citric/, 'naranja'],
  [/grosella/, 'grosella'],
  [/frambuesa/, 'frambuesa'],
  [/\bcoco\b/, 'coco'],
  [/ruibarbo/, 'ruibarbo'],
  [/mora\b|baya/, 'mora'],
  [/flor.*(vainilla)|orquidea/, 'orquidea'],
  [/peonia/, 'peonia'],
  [/cereza|guinda/, 'cereza'],
  [/frutilla|fresa\b/, 'frutilla'],
  [/manzana/, 'manzana'],
  [/pera\b/, 'pera'],
  [/durazno|melocoton|albaricoque|damasco/, 'durazno'],
  [/ciruela/, 'ciruela'],
  [/mango/, 'mango'],
  [/lichi|litchi/, 'lichi'],
  [/higo/, 'higo'],
  [/granada/, 'granada'],
  [/cedro|abedul|abeto|cachemira|maderas? de|papiro/, 'madera'],
  [/jazmin/, 'jazmin'],
  [/gardenia/, 'gardenia'],
  [/magnolia/, 'magnolia'],
  [/nardo|tuberosa/, 'nardo'],
  [/ylang/, 'ylang'],
  [/lirio|azucena/, 'lirio'],
  [/^(?!.*pimienta).*\brosa\b/, 'rosa'],
  [/hoja.*violeta/, 'hoja'],
  [/violeta/, 'violeta'],
  [/iris|orris/, 'iris'],
  [/lavanda/, 'lavanda'],
  [/menta\b|hierbabuena/, 'menta'],
  [/pachuli|patchuli|hoja|geranio|verbena|\bte\b/, 'hoja'],
  [/salvia/, 'salvia'],
  [/romero/, 'romero'],
  [/tonka/, 'tonka'],
  [/vainilla/, 'vainilla'],
  [/incienso|mirra|benjui|ladano|olibano|resina/, 'resina'],
  [/cacao|chocolate/, 'cacao'],
  [/cafe\b/, 'cafe'],
  [/almendra/, 'almendra'],
  [/castana/, 'castana'],
  [/canela/, 'canela'],
  [/pimienta ros/, 'pimientarosa'],
  [/pimienta/, 'pimienta'],
  [/cardamomo/, 'cardamomo'],
  [/jengibre/, 'jengibre'],
  [/nuez moscada/, 'nuezmoscada'],
  [/anis|especia/, 'anis'],
  [/azafran/, 'azafran'],
  [/miel\b/, 'miel'],
  [/praline/, 'praline'],
  [/musgo/, 'musgo'],
  [/madera|oud|roble|vetiver|caoba/, 'madera'],
  [/ambar/, 'ambar'],
  [/marin|\bmar\b|ocean|acuatic/, 'caracol'],
  [/\bsal\b|salad/, 'sal'],
  [/almizcle|musk|algodon(?! de)/, 'algodon'],
];
// Notas que el administrador sumó desde el panel: su foto está en la base. Mientras baja se ve un lugar vacío, y después aparece sola.
export const claveNota = n => plano(n).replace(/[^a-z0-9 ]/g, '').replace(/s\b/g, '').replace(/\s+/g, ' ').trim();
const propias = new Map(), porEspera = new Map(), VACIA = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'/%3E#"; let oye = false;
export function usarPropias(notas, traer) {
  if (!oye) { oye = true; document.addEventListener('load', e => { const u = e.target.tagName === 'IMG' && porEspera.get(e.target.src)?.url; if (u) e.target.src = u; }, true); }
  for (const [k, x] of Object.entries(notas || {})) {
    if (propias.get(k)?.foto === x.foto) continue; const q = { ...x, espera: VACIA + encodeURIComponent(k) }; propias.set(k, q); porEspera.set(q.espera, q);
    traer(x.foto).then(async d => { if (!d) throw new Error('sin foto'); q.url = URL.createObjectURL(await (await fetch(d)).blob()); document.querySelectorAll('img').forEach(i => { if (i.src === q.espera) i.src = q.url; }); }).catch(e => { console.warn('Nota', k, e.message); propias.delete(k); });
  }
}
const propia = n => propias.get(claveNota(n));
export const creditoNota = n => { const q = propia(n); return q?.autor || q?.titulo ? q : null; };
export const fotoNota = nota => { const q = propia(nota); if (q) return q.url || q.espera; const k = FOTOS.find(([r]) => r.test(plano(nota)))?.[1]; return k ? new URL(`../img/notas/${k}.webp`, import.meta.url).href : null; };
// Las mismas fotos en 320 px para donde se ven chicas. Al sumar una foto a img/notas hay que sumar también su versión en img/notas/chica.
export const notaChica = nota => fotoNota(nota)?.replace('/img/notas/', '/img/notas/chica/') ?? null;

// Color del fondo de cada ingrediente (r,g,b): combina con la fruta y contrasta con las flores claras.
const TONOS = Object.entries({
  '196,92,28': 'naranja mandarina durazno mango azafran nectarina anana', '176,138,24': 'limon bergamota nuezmoscada miel', '84,128,42': 'lima pera hoja menta ylang romero salvia musgo cardamomo manzanaverde albahaca coriandro tomillo cipres petitgrain pistacho',
  '176,44,52': 'cereza frutilla manzana granada pomelo grosella lichi frambuesa ruibarbo pimientarosa', '184,58,112': 'peonia rosa frangipanirojo pitahaya magnolia', '104,72,168': 'lavanda violeta iris algodondulce', '122,44,92': 'mora ciruela higo maracuya bayas clavel',
  '52,104,96': 'jazmin gardenia nardo lirio azahar frangipani orquidea loto narciso florblanca fresia hibisco sauco', '58,112,148': 'algodon sal caracol malvavisco merengue', '138,82,40': 'cacao cafe almendra canela pimienta jengibre anis praline ambar castana madera vainilla tonka resina coco caramelo avellana ron whisky tabaco cuero gamuza cebada heno sandalo',
}).flatMap(([t, l]) => l.split(' ').map(k => [k, t]));
const clave = nota => FOTOS.find(([r]) => r.test(plano(nota)))?.[1];
export const tonoNota = nota => propia(nota)?.tono || TONOS.find(([k]) => k === clave(nota))?.[1] || '150,104,58';
const LIVIANAS = new Set('jazmin gardenia nardo lirio azahar frangipani frangipanirojo orquidea peonia rosa magnolia lavanda violeta iris hoja menta ylang romero salvia azafran algodon loto narciso florblanca fresia hibisco sauco clavel albahaca coriandro tomillo cipres algodondulce'.split(' '));
export const esLiviana = nota => propia(nota)?.liviana ?? LIVIANAS.has(clave(nota));

// Para elegir ingredientes tocando la foto, en el panel.
export const INGREDIENTES = 'Bergamota,Limón,Lima,Naranja,Mandarina,Pomelo,Manzana,Pera,Durazno,Ciruela,Cereza,Frutilla,Frambuesa,Grosella negra,Lichi,Coco,Ruibarbo,Mango,Maracuyá,Pitahaya,Higo,Granada,Rosa,Jazmín,Peonía,Gardenia,Nardo,Magnolia,Lirio,Azahar,Ylang-ylang,Iris,Violeta,Orquídea,Lavanda,Frangipani,Frangipani rojo,Vainilla,Haba tonka,Almizcle,Ámbar,Menta,Pachulí,Sándalo,Incienso,Musgo,Caramelo,Miel,Cacao,Café,Almendra,Castaña,Canela,Pimienta rosa,Pimienta negra,Cardamomo,Jengibre,Nuez moscada,Anís,Azafrán,Salvia,Romero,Notas marinas,Sal,Tabaco,Cuero,Gamuza,Whisky,Ron,Avellana,Pistacho,Malvavisco,Merengue,Algodón de azúcar,Ananá,Nectarina,Frutos rojos,Saúco,Loto,Fresia,Hibisco,Narciso,Clavel,Flores blancas,Petitgrain,Ciprés,Albahaca,Tomillo,Coriandro,Cebada tostada,Heno'.split(',');
