// Perfumes conocidos: con el nombre se completan solas las notas, en el panel y también en la ficha si se guardaron vacías.
// nombre | marca | para | salida | corazón | fondo | familia | para sentirse | momento | ml habitual
const M = 'Mujer', H = 'Hombre', U = 'Unisex', D = 'De día', N = 'De noche', T = 'Día y noche', Fr = 'Fresco', Du = 'Dulce', El = 'Elegante', Se = 'Seductor';
const L = [
  ['La Bomba', 'Carolina Herrera', M, 'Pitahaya', 'Frangipani rojo, peonía cereza', 'Vainilla', 'Floral frutal', Se, T],
  ['Good Girl', 'Carolina Herrera', M, 'Almendra, café', 'Nardo, jazmín sambac', 'Haba tonka, cacao', 'Ámbar floral', Se, N],
  ['212 VIP', 'Carolina Herrera', M, 'Maracuyá, ron', 'Gardenia, almizcle', 'Vainilla, haba tonka', 'Ámbar floral', Du, N],
  ['212 VIP Men', 'Carolina Herrera', H, 'Maracuyá, lima, jengibre', 'Vodka, menta', 'Ámbar, maderas', 'Ámbar amaderado', Se, N],
  ['Bad Boy', 'Carolina Herrera', H, 'Pimienta blanca, bergamota', 'Salvia, cedro', 'Haba tonka, cacao', 'Ámbar especiado', Se, N],
  ['Millésime Imperial', 'Creed', U, 'Bergamota, grosella negra, hojas de violeta', 'Iris, acorde marino', 'Cedro, sándalo, almizcle', 'Cítrico, marino y amaderado', Fr, D],
  ['Aventus', 'Creed', H, 'Piña, bergamota, grosella negra, manzana', 'Abedul, pachulí, rosa, jazmín', 'Almizcle, musgo de roble, ámbar gris, vainilla', 'Frutal amaderado', El, T],
  ['Green Irish Tweed', 'Creed', H, 'Limón, verbena', 'Iris, hojas de violeta', 'Sándalo, ámbar gris', 'Verde amaderado', Fr, D],
  ['Silver Mountain Water', 'Creed', U, 'Bergamota, mandarina', 'Té verde, grosella negra', 'Almizcle, sándalo', 'Fresco almizclado', Fr, D],
  ['Power of You', 'Emporio Armani', M, 'Maracuyá', 'Frangipani', 'Vainilla de Madagascar', 'Floral frutal', Du, N],
  ['Stronger With You', 'Emporio Armani', H, 'Cardamomo, pimienta rosa, hojas de violeta', 'Salvia, canela', 'Vainilla, castaña', 'Ámbar especiado', Du, N],
  ['Sì', 'Giorgio Armani', M, 'Grosella negra', 'Rosa de mayo, fresia', 'Vainilla, pachulí, ámbar', 'Chipre frutal', El, T],
  ['My Way', 'Giorgio Armani', M, 'Bergamota, azahar', 'Nardo, jazmín', 'Vainilla de Madagascar, cedro, almizcle', 'Floral amaderado', El, D],
  ['Acqua di Giò', 'Giorgio Armani', H, 'Lima, limón, bergamota, mandarina', 'Notas marinas, jazmín, romero', 'Cedro, pachulí, almizcle', 'Aromático acuático', Fr, D],
  ['Perfect Elixir', 'Marc Jacobs', M, 'Ruibarbo, ciruela, miel', 'Azahar, maderas ámbar', 'Vainilla, mirra, pachulí', 'Ámbar floral', Du, T],
  ['Perfect', 'Marc Jacobs', M, 'Ruibarbo, narciso', 'Leche de almendra', 'Cedro, cachemira', 'Floral', El, D],
  ['Daisy', 'Marc Jacobs', M, 'Frutilla, hojas de violeta, pomelo', 'Gardenia, violeta, jazmín', 'Almizcle, vainilla, maderas', 'Floral amaderado', Fr, D],
  ['Gaultier Divine Elixir', 'Jean Paul Gaultier', M, 'Notas saladas', 'Nardo', 'Haba tonka', 'Floral, marino y ambarado', Se, N],
  ['Gaultier Divine', 'Jean Paul Gaultier', M, 'Notas marinas', 'Lirio, jazmín, ylang-ylang', 'Merengue', 'Floral marino dulce', Se, T],
  ['Scandal', 'Jean Paul Gaultier', M, 'Naranja sanguina, mandarina', 'Miel, gardenia, azahar', 'Pachulí, caramelo', 'Chipre floral', Se, N],
  ['La Belle', 'Jean Paul Gaultier', M, 'Pera, bergamota', 'Flor de vainilla', 'Vainilla, haba tonka, ámbar', 'Ámbar vainilla', Du, N],
  ['Le Male', 'Jean Paul Gaultier', H, 'Menta, lavanda, cardamomo, bergamota', 'Canela, azahar, comino', 'Vainilla, haba tonka, sándalo', 'Ámbar aromático', Se, N],
  ['Le Beau', 'Jean Paul Gaultier', H, 'Bergamota', 'Coco', 'Haba tonka', 'Ámbar amaderado', Se, T],
  ['La Vie est Belle', 'Lancôme', M, 'Grosella negra, pera', 'Iris, jazmín, azahar', 'Praliné, vainilla, pachulí, haba tonka', 'Floral dulce', Du, T],
  ['La Vie est Belle Vanille Nude', 'Lancôme', M, 'Bergamota, naranja, pimienta rosa', 'Jazmín, iris, coco', 'Vainilla, almizcle blanco, sándalo', 'Floral vainilla', Du, T],
  ['Idôle', 'Lancôme', M, 'Bergamota, pera', 'Rosa, jazmín', 'Almizcle blanco, vainilla, pachulí', 'Floral almizclado', El, D],
  ['La Nuit Trésor', 'Lancôme', M, 'Pera, bergamota', 'Rosa, orquídea de vainilla', 'Praliné, vainilla, incienso, pachulí', 'Ámbar vainilla', Se, N],
  ['Paradoxe', 'Prada', M, 'Pera, bergamota, azahar', 'Jazmín, neroli', 'Ámbar, vainilla, almizcle blanco', 'Ámbar floral', El, T],
  ['Candy', 'Prada', M, 'Caramelo', 'Almizcle', 'Benjuí, vainilla', 'Ámbar vainilla', Du, T],
  ['Luna Rossa Carbon', 'Prada', H, 'Bergamota, pimienta', 'Lavanda', 'Ámbar gris, pachulí', 'Aromático', Fr, D],
  ['Miss Dior', 'Dior', M, 'Iris, peonía, lirio de los valles', 'Rosa', 'Vainilla, almizcle, sándalo', 'Floral', El, D],
  ['Dior Addict Rosy Glow', 'Dior', M, 'Lichi', 'Rosa de Damasco', 'Vainilla', 'Floral frutal', Fr, D],
  ["J'adore", 'Dior', M, 'Pera, melón, bergamota, magnolia', 'Jazmín, rosa, lirio de los valles', 'Almizcle, vainilla, cedro', 'Floral', El, T],
  ['Hypnotic Poison', 'Dior', M, 'Almendra, ciruela, coco', 'Jazmín, nardo, rosa', 'Vainilla, sándalo, almizcle', 'Ámbar vainilla', Se, N],
  ['Sauvage', 'Dior', H, 'Bergamota, pimienta', 'Lavanda, pimienta rosa, geranio, vetiver', 'Ámbar gris, cedro, ládano', 'Aromático', Fr, T],
  ['Fahrenheit', 'Dior', H, 'Mandarina, lavanda, nuez moscada', 'Hojas de violeta, cedro', 'Cuero, vetiver, haba tonka', 'Amaderado', El, N],
  ['Coco Mademoiselle', 'Chanel', M, 'Naranja, bergamota, mandarina', 'Rosa, jazmín, ylang-ylang', 'Pachulí, vetiver, vainilla, almizcle', 'Ámbar floral', El, T],
  ['Chance Eau Tendre', 'Chanel', M, 'Pomelo, membrillo', 'Jazmín, jacinto', 'Almizcle, cedro, iris', 'Floral frutal', Fr, D],
  ['Bleu de Chanel', 'Chanel', H, 'Limón, menta, pimienta rosa, pomelo', 'Jengibre, nuez moscada, jazmín', 'Incienso, cedro, sándalo, vetiver', 'Amaderado aromático', El, T],
  ['Black Opium', 'Yves Saint Laurent', M, 'Pera, pimienta rosa, azahar', 'Café, jazmín, almendra', 'Vainilla, pachulí, cedro', 'Ámbar vainilla', Se, N],
  ['Libre', 'Yves Saint Laurent', M, 'Lavanda, mandarina, grosella negra', 'Azahar, jazmín', 'Vainilla de Madagascar, almizcle, cedro', 'Ámbar aromático', El, T],
  ['Mon Paris', 'Yves Saint Laurent', M, 'Frutilla, frambuesa, pera', 'Peonía, azahar, jazmín', 'Pachulí, vainilla, almizcle', 'Chipre frutal', Du, T],
  ['Y', 'Yves Saint Laurent', H, 'Manzana, jengibre, bergamota', 'Salvia, geranio', 'Haba tonka, cedro, vetiver', 'Aromático', Fr, D],
  ['Million Gold for Her', 'Rabanne', M, 'Mandarina', 'Rosa, jazmín', 'Vainilla, almizcle', 'Floral almizclado', El, N],
  ['Million Gold for Her Pure Diamonds', 'Rabanne', M, 'Durazno, bergamota', 'Jazmín, ylang-ylang', 'Vainilla, almizcle', 'Floral frutal', El, N],
  ['Lady Million', 'Rabanne', M, 'Naranja amarga, frambuesa, neroli', 'Jazmín, azahar, gardenia', 'Pachulí, miel, ámbar', 'Floral frutal', Du, N],
  ['1 Million', 'Rabanne', H, 'Mandarina, pomelo, menta', 'Canela, rosa', 'Cuero, ámbar, pachulí', 'Ámbar especiado', Se, N],
  ['Olympéa', 'Rabanne', M, 'Mandarina verde, jazmín, jengibre', 'Vainilla, sal', 'Ámbar gris, cachemira, sándalo', 'Ámbar marino', Se, N],
  ['Invictus', 'Rabanne', H, 'Pomelo, notas marinas, mandarina', 'Laurel, jazmín', 'Ámbar gris, musgo de roble, pachulí', 'Amaderado acuático', Fr, D],
  ['Phantom', 'Rabanne', H, 'Limón', 'Lavanda, manzana', 'Vainilla, vetiver', 'Aromático', Fr, T],
  ['Fame', 'Rabanne', M, 'Mango, bergamota', 'Jazmín, incienso', 'Vainilla, sándalo', 'Chipre floral', Se, T],
  ['Light Blue', 'Dolce & Gabbana', M, 'Limón, manzana verde, cedro', 'Jazmín, bambú, rosa', 'Cedro, almizcle, ámbar', 'Floral frutal', Fr, D],
  ['The One', 'Dolce & Gabbana', M, 'Durazno, lichi, mandarina, bergamota', 'Lirio, jazmín, ciruela', 'Vainilla, ámbar, almizcle, vetiver', 'Ámbar floral', El, N],
  ['Bright Crystal', 'Versace', M, 'Granada, yuzu', 'Peonía, loto, magnolia', 'Almizcle, caoba, ámbar', 'Floral frutal', Fr, D],
  ['Eros', 'Versace', H, 'Menta, manzana verde, limón', 'Haba tonka, geranio', 'Vainilla, cedro, vetiver, musgo de roble', 'Aromático', Se, N],
  ['Dylan Blue', 'Versace', H, 'Bergamota, pomelo, hojas de higo', 'Hojas de violeta, pimienta, pachulí', 'Almizcle, incienso, haba tonka, azafrán', 'Aromático', Fr, T],
  ['Bombshell', "Victoria's Secret", M, 'Maracuyá, pomelo, piña, mandarina', 'Peonía, orquídea, jazmín', 'Almizcle, maderas', 'Floral frutal', Fr, D],
  ['Flowerbomb', 'Viktor & Rolf', M, 'Té, bergamota', 'Jazmín, rosa, orquídea, fresia', 'Pachulí, almizcle, vainilla', 'Ámbar floral', Du, T],
  ['Alien', 'Mugler', M, 'Jazmín sambac', 'Maderas de cachemira', 'Ámbar blanco', 'Ámbar amaderado', Se, N],
  ['Angel', 'Mugler', M, 'Bergamota, algodón de azúcar, coco', 'Miel, frutos rojos, durazno', 'Pachulí, chocolate, caramelo, vainilla', 'Ámbar vainilla', Du, N],
  ['Cloud', 'Ariana Grande', M, 'Lavanda, pera, bergamota', 'Coco, praliné, orquídea de vainilla', 'Almizcle, maderas', 'Floral dulce', Du, T],
  ['Baccarat Rouge 540', 'Maison Francis Kurkdjian', U, 'Azafrán, jazmín', 'Ámbar gris', 'Cedro, resina de abeto', 'Ámbar floral', El, N],
  ['Tobacco Vanille', 'Tom Ford', U, 'Hojas de tabaco, especias', 'Vainilla, cacao, haba tonka', 'Frutas secas, maderas', 'Ámbar especiado', El, N],
  ['Lost Cherry', 'Tom Ford', U, 'Cereza, almendra', 'Rosa, jazmín', 'Haba tonka, vainilla, benjuí, sándalo', 'Floral frutal', Se, N],
  ['Santal 33', 'Le Labo', U, 'Violeta, cardamomo', 'Iris, papiro', 'Sándalo, cedro, cuero', 'Amaderado', El, T],
  ['Yara', 'Lattafa', M, 'Orquídea, heliotropo, mandarina', 'Frutas tropicales', 'Vainilla, almizcle, sándalo', 'Ámbar vainilla', Du, T],
  ['Khamrah', 'Lattafa', U, 'Canela, nuez moscada, bergamota', 'Dátil, praliné, nardo', 'Vainilla, haba tonka, benjuí, mirra', 'Ámbar especiado', Du, N],
  ['Club de Nuit Intense Man', 'Armaf', H, 'Limón, piña, grosella negra, manzana', 'Abedul, rosa, jazmín', 'Almizcle, ámbar gris, pachulí, vainilla', 'Amaderado especiado', El, T],
];
const plano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const lista = L.map(([nombre, marca, genero, salida, corazon, fondo, familia, siente, momento]) => ({ nombre, marca, genero, salida, corazon, fondo, familia, siente, momento, clave: plano(nombre) }));
export const NOMBRES = lista.map(p => p.nombre);
const frase = s => s.replace(/, ([^,]*)$/, (_, u) => (/^h?i(?!e)/i.test(u) ? ' e ' : ' y ') + u).toLowerCase().replace('madagascar', 'Madagascar');
export const describir = (p, sinMarca) => `${p.familia}${sinMarca ? '' : ', de ' + p.marca}. Abre con ${frase(p.salida)}, sigue con ${frase(p.corazon)} y deja ${frase(p.fondo)} en la piel.`;

const cerca = (a, b) => { // letras de diferencia entre dos palabras
  if (Math.abs(a.length - b.length) > 2) return 9; let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] !== b[j - 1])); f = g; } return f[b.length];
};
const APODOS = { 'la vida es bella': 'La Vie est Belle', 'million gold': 'Million Gold for Her', 'dior addict rosy': 'Dior Addict Rosy Glow', 'rosy glow': 'Dior Addict Rosy Glow', 'vanille nude': 'La Vie est Belle Vanille Nude', 'pure diamonds': 'Million Gold for Her Pure Diamonds', 'pure diamond': 'Million Gold for Her Pure Diamonds', 'one million': '1 Million', 'millesime': 'Millésime Imperial', 'divine elixir': 'Gaultier Divine Elixir', 'prada paradoxe': 'Paradoxe', 'baccarat': 'Baccarat Rouge 540', 'rouge 540': 'Baccarat Rouge 540', 'club de nuit': 'Club de Nuit Intense Man' };
// Por nombre escrito: el más largo que esté entero. "La Vie est Belle 100 ml" encuentra "La Vie est Belle".
// flexible: perdona letras cambiadas ("Lady Millon", "Prada Paradox"), pero cada palabra propia tiene que estar.
export function porNombre(texto, flexible) {
  const t = ` ${plano(texto)} `, largo = (a, b) => b.clave.length - a.clave.length;
  const r = lista.filter(p => (p.clave.length > 2 || t.trim() === p.clave) && t.includes(` ${p.clave} `)).sort(largo)[0], a = Object.keys(APODOS).filter(k => t.includes(` ${k} `)).sort((x, y) => y.length - x.length)[0], b = a && lista.find(p => p.nombre === APODOS[a]);
  if (r || b) return !r || b && b.clave.length > r.clave.length ? b : r; if (!flexible) return null;
  const ps = t.trim().split(' '), esta = w => ps.some(q => w.length < 5 ? q === w : cerca(q, w) <= (w.length > 7 ? 2 : 1));
  return lista.filter(p => { const ws = p.clave.split(' ').filter(w => w.length > 1); return p.clave.length > 4 && ws.length && ws.every(esta) && ws.some(w => w.length > 4 && !COMUN.has(w)); }).sort(largo)[0] || null;
}
// Si el perfume se guardó sin notas y se lo reconoce por el nombre, las completa para mostrarlo.
export function conNotas(p) {
  if (p.salida || p.corazon || p.fondo) return p; const c = porNombre(p.nombre, true); if (!c) return p;
  return { ...p, salida: c.salida, corazon: c.corazon, fondo: c.fondo, familia: p.familia || c.familia, siente: p.siente || c.siente, momento: p.momento || c.momento, descripcion: p.descripcion || describir(c, p.seccion !== 'disenador'), auto: true };
}
const COMUN = new Set('la le de of you your the est eau for her man men parfum elixir gold perfect power one my way y si'.split(' '));
// Por lo que se leyó en la etiqueta: tolera letras mal leídas, pero exige las palabras propias del nombre. Ante la duda, nada.
export function porEtiqueta(texto) {
  const ps = [...new Set(plano(texto).split(' ').filter(x => x.length > 2))], esta = w => ps.some(q => w.length < 5 ? q === w : cerca(q, w) <= (w.length > 7 ? 2 : 1));
  const r = lista.map(p => {
    const ws = p.clave.split(' ').filter(w => w.length > 2), ma = plano(p.marca).split(' ').filter(w => w.length > 3), marca = ma.some(w => esta(w) || ps.some(q => q.length > 5 && cerca(q, w) < 3)), n = ws.filter(esta), propias = n.filter(w => !COMUN.has(w));
    const todas = ws.length && n.length === ws.length, peso = n.join('').length;
    return { p, v: todas && (propias.length && (peso > 6 || marca) || n.length > 1 || marca) || marca && peso > ws.join('').length * .6 ? peso + (marca ? 3 : 0) - (todas ? 0 : 5) : 0 };
  }).filter(x => x.v).sort((a, b) => b.v - a.v);
  return r[0] && r[0].v > (r[1]?.v || 0) ? r[0].p : null;
}
