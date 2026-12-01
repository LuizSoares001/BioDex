// Silhuetas vetoriais próprias do BioDex, por forma de corpo (não por espécie exata).
// Servem de dica visual para espécies ainda não registradas; não são evidência de identificação.
(() => {
  const L = (d, w = 4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const P = d => `<path d="${d}"/>`;
  const E = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
  const C = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  const R = (x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  const mirror = markup => `<g transform="translate(100 0) scale(-1 1)">${markup}</g>`;
  const both = markup => markup + mirror(markup);
  const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');

  // Folíolos ao longo de uma fronde curva (samambaia).
  function frond(x0, y0, x1, y1, bend, size) {
    let out = L(`M${x0} ${y0} Q${(x0 + x1) / 2 + bend} ${(y0 + y1) / 2 - 10} ${x1} ${y1}`, 2);
    for (let i = 1; i < 10; i++) {
      const t = i / 10, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * ((x0 + x1) / 2 + bend) + t * t * x1;
      const y = u * u * y0 + 2 * u * t * ((y0 + y1) / 2 - 10) + t * t * y1;
      const s = size * (1 - t * 0.7);
      out += E(x - s * 0.6, y - s * 0.4, s, s * 0.35, -35) + E(x + s * 0.6, y - s * 0.4, s, s * 0.35, 35);
    }
    return out;
  }
  const crabLegs = both(L('M34 60 L16 66 M35 65 L18 76 M38 69 L26 84', 4));
  const shore = R(6, 88, 88, 5, 2);

  const S = {
    // Vida aquática
    crab: E(50, 58, 22, 14) + both(L('M33 52 L22 42', 5) + P('M12 40 Q14 24 26 29 L20 35 Q25 39 20 45 Z') + L('M44 46 L41 37', 3) + C(41, 35, 3.5)) + crabLegs,
    fiddler: E(46, 60, 20, 12) + L('M30 56 L22 48', 4) + P('M15 46 Q16 38 23 41 L20 45 Z') + L('M62 54 L72 44', 6) + P('M64 46 Q70 14 94 22 Q92 34 80 36 Q90 40 86 48 Q74 50 64 46 Z') + L('M40 49 L38 39 M52 49 L54 39', 3) + C(38, 37, 3) + C(54, 37, 3) + both(L('M34 63 L18 70 M36 67 L22 80', 4)),
    lobster: E(50, 30, 12, 13) + repeat(5, i => E(50, 46 + i * 8, 11 - i, 5)) + P('M50 82 L36 96 L50 90 L64 96 Z') + both(L('M44 20 Q30 8 12 4', 2) + L('M40 32 L24 36 M40 37 L24 44 M41 42 L28 52', 3)),
    bivalve: P('M50 86 C22 82 10 56 18 36 C26 18 40 12 50 12 C60 12 74 18 82 36 C90 56 78 82 50 86 Z') + R(40, 82, 20, 9, 3),
    puffer: C(46, 52, 26) + repeat(14, i => { const a = i / 14 * Math.PI * 2; const x = 46 + Math.cos(a) * 26, y = 52 + Math.sin(a) * 26; return P(`M${x + Math.cos(a + 0.3) * 4} ${y + Math.sin(a + 0.3) * 4} L${46 + Math.cos(a) * 34} ${52 + Math.sin(a) * 34} L${x + Math.cos(a - 0.3) * 4} ${y + Math.sin(a - 0.3) * 4} Z`); }) + P('M70 52 L94 38 L88 52 L94 66 Z'),
    octopus: E(50, 30, 21, 24) + repeat(6, i => { const x = 32 + i * 7.2; const dir = i < 3 ? -1 : 1; return L(`M${x} 46 Q${x + dir * 4} 66 ${x + dir * 14} 74 Q${x + dir * 22} 80 ${x + dir * 16} 88`, 6); }),
    jelly: P('M10 46 Q14 22 46 20 Q80 18 90 38 Q86 50 60 50 Q30 52 10 46 Z') + P('M30 24 Q36 10 46 20 Q52 8 60 18 Q68 8 74 22 Z') + repeat(8, i => L(`M${24 + i * 7} 50 Q${20 + i * 7} 64 ${26 + i * 7} 76 Q${30 + i * 7} 86 ${24 + i * 7} 96`, 1.8)),
    coral: P('M8 84 Q8 38 50 32 Q92 38 92 84 Z') + P('M4 84 H96 Q96 94 86 94 H14 Q4 94 4 84 Z'),
    seahorse: P('M50 10 Q62 8 65 18 L82 20 L82 26 L65 28 Q66 38 60 44 Q74 54 67 68 Q61 80 51 82 Q41 84 43 91 Q47 96 54 92 Q51 99 42 97 Q31 91 37 81 Q45 71 47 62 Q41 52 44 42 Q40 32 42 22 Q44 12 50 10 Z') + P('M44 44 Q30 48 34 58 Q40 54 46 54 Z'),
    shark: P('M6 50 L16 42 Q36 36 60 38 L66 22 L74 39 Q88 42 96 50 Q88 58 72 60 L76 70 L62 61 Q38 64 18 58 L4 68 L10 52 Z'),
    // Aves
    bird: C(68, 34, 11) + E(48, 54, 23, 15, -15) + P('M30 58 L6 72 L12 62 L4 60 Z') + P('M77 31 L90 35 L77 39 Z') + L('M46 67 L44 84 M54 66 L56 84', 2.5),
    dove: C(72, 38, 8) + E(50, 54, 25, 14, -8) + P('M28 56 L4 66 L8 58 Z') + P('M79 37 L86 39 L79 41 Z') + L('M48 67 L46 80 M56 66 L58 80', 2.5),
    cuckoo: C(66, 34, 10) + P('M60 28 L54 14 L64 24 L64 10 L69 24 L76 14 L72 28 Z') + E(50, 52, 20, 13, -20) + P('M34 58 L4 84 L10 86 L38 64 Z') + P('M75 32 L86 35 L75 38 Z') + L('M48 64 L46 82 M54 63 L56 82', 2.5),
    vulture: P('M28 86 Q18 56 36 38 Q50 28 64 38 Q78 56 70 86 Z') + L('M56 36 Q60 24 68 20', 5) + C(70, 18, 6) + P('M74 16 L82 20 L76 22 Z') + L('M40 86 L40 94 M58 86 L58 94', 3),
    heron: E(44, 46, 20, 10, -10) + P('M26 46 L8 52 L24 50 Z') + L('M58 40 Q72 30 62 22 Q54 14 64 10', 5) + E(66, 10, 5, 4) + L('M70 10 L90 13', 2.5) + L('M42 54 L40 94 M50 54 L54 94', 2),
    raptor: E(48, 56, 15, 24) + C(52, 28, 11) + P('M60 26 Q68 26 66 34 L61 31 Z') + P('M40 76 L36 96 L56 96 L52 76 Z') + L('M44 78 L42 88 M52 78 L54 88', 3),
    eagle: P('M50 30 Q22 22 2 40 Q22 40 30 48 Q16 50 10 60 Q30 56 42 58 L50 52 L58 58 Q70 56 90 60 Q84 50 70 48 Q78 40 98 40 Q78 22 50 30 Z') + C(50, 24, 10) + P('M42 18 L36 8 L46 16 Z M58 18 L64 8 L54 16 Z') + P('M46 56 L42 82 L50 76 L58 82 L54 56 Z') + P('M52 26 L56 32 L50 31 Z'),
    parrot: E(48, 46, 14, 20, 10) + C(56, 24, 11) + P('M64 22 Q74 22 72 32 Q68 30 64 30 Z') + P('M40 62 L28 96 L36 94 L48 64 Z') + L('M50 64 L48 74', 3) + L('M32 78 H70', 3),
    owl: C(50, 30, 17) + E(50, 60, 19, 23) + P('M36 18 L38 8 L44 15 Z M64 18 L62 8 L56 15 Z') + L('M44 82 L42 94 M56 82 L58 94', 3) + R(20, 94, 60, 4, 2),
    seriema: E(42, 44, 20, 11, -10) + P('M24 46 L2 56 L22 50 Z') + L('M56 38 Q64 28 62 18', 5) + C(63, 16, 6) + L('M68 16 L80 18', 2.5) + L('M62 10 L58 2 M64 10 L66 2', 1.5) + L('M40 54 L36 94 M48 54 L52 94', 2.5),
    // Mamíferos
    marmoset: E(44, 58, 16, 18) + C(46, 32, 12) + E(32, 30, 7, 4, -20) + E(60, 30, 7, 4, 20) + L('M58 66 Q84 66 86 80 Q88 94 74 92', 4) + L('M36 74 L32 88 M50 74 L52 88', 4),
    opossum: E(52, 56, 26, 14) + P('M30 50 Q18 50 8 58 Q20 62 32 62 Z') + C(30, 46, 5) + L('M76 58 Q96 64 90 84 Q86 94 74 88', 3) + L('M34 66 L32 80 M44 68 L44 80 M62 68 L62 80 M72 64 L74 78', 4),
    bat: P('M50 38 Q44 36 42 42 L40 46 Q28 34 4 40 Q12 46 10 54 Q18 50 22 56 Q28 50 34 58 Q40 50 46 58 L50 54 L54 58 Q60 50 66 58 Q72 50 78 56 Q82 50 90 54 Q88 46 96 40 Q72 34 60 46 L58 42 Q56 36 50 38 Z') + P('M45 34 L46 28 L49 34 Z M55 34 L54 28 L51 34 Z'),
    rodent: E(54, 60, 26, 17) + E(30, 56, 13, 11) + C(32, 44, 5) + C(40, 44, 4) + P('M18 56 L14 58 L18 60 Z') + L('M36 74 L34 82 M70 74 L72 82', 5),
    fox: E(48, 54, 22, 11) + P('M28 48 Q20 44 8 52 Q18 56 28 58 Z') + P('M24 46 L24 34 L32 44 Z M32 44 L34 32 L38 44 Z') + P('M68 52 Q90 48 96 66 Q84 70 70 60 Z') + L('M32 62 L30 82 M40 62 L40 82 M58 62 L58 82 M66 60 L68 82', 4),
    armadillo: P('M22 66 Q24 36 54 34 Q82 36 84 66 Z') + P('M22 60 L8 64 L22 68 Z') + C(18, 58, 3) + L('M84 64 L96 72', 5) + L('M30 66 L30 76 M44 66 L44 76 M62 66 L62 76 M76 66 L76 76', 5),
    anteater: P('M5 61 C10 57 16 53 21 48 Q23 44 27 43 Q26 38 29 37 Q32 37 33 41 C42 35 47 32 57 32 C69 31 75 39 79 46 C84 53 90 52 93 46 C95 41 92 36 88 37 Q85 38 86 41 Q82 39 85 35 C91 30 98 37 97 44 C97 55 88 62 79 58 L74 55 Q72 62 68 65 L70 74 Q73 76 71 77 L64 77 L61 65 L62 59 Q56 61 51 60 L48 70 L49 76 L43 76 L42 69 L44 61 L39 63 L34 72 L35 76 L29 76 Q28 73 30 70 L34 59 L31 54 Q25 53 21 55 L9 62 Q3 65 5 61 Z'),

    giantanteater: E(52, 50, 22, 14) + P('M32 46 Q18 50 2 62 Q18 56 34 56 Z') + P('M70 40 Q94 36 96 52 Q92 70 72 62 Z') + L('M38 62 L36 84 M46 62 L46 84 M60 62 L60 84 M68 60 L70 84', 5),
    dolphin: P('M8 70 Q22 42 52 34 Q70 30 86 38 L96 38 L88 44 Q80 46 74 48 L66 58 L64 48 Q42 54 26 70 L30 82 L16 74 L4 80 Z') + P('M46 36 L52 22 L58 34 Z'),
    howler: L('M4 20 H96', 4) + L('M64 20 Q66 34 60 40', 5) + E(48, 52, 16, 20) + C(46, 28, 11) + P('M38 32 Q46 46 54 32 Z') + L('M38 46 L28 22 M60 44 L70 22', 5) + L('M40 70 L36 86 M54 70 L58 86', 5),
    monkey: E(46, 58, 16, 20) + C(46, 30, 12) + C(34, 30, 4) + C(58, 30, 4) + L('M60 70 Q86 74 84 56 Q82 44 72 48', 4) + L('M38 76 L34 90 M54 76 L56 90 M34 52 L26 66 M58 52 L64 64', 5),
    bigcat: E(50, 54, 26, 14) + C(22, 44, 12) + C(16, 34, 4) + C(28, 33, 4) + P('M12 48 L6 50 L13 52 Z') + L('M74 52 Q92 52 94 72', 5) + L('M32 62 L30 86 M42 64 L42 86 M62 64 L62 86 M70 62 L72 86', 6),
    cat: E(50, 56, 23, 11) + C(24, 46, 10) + P('M17 40 L18 30 L24 37 Z M27 37 L32 30 L32 41 Z') + L('M72 54 Q94 50 92 30', 4) + L('M34 62 L32 84 M42 64 L42 84 M60 64 L60 84 M68 62 L70 84', 4),
    tapir: E(54, 54, 28, 18) + P('M30 46 Q20 44 12 50 L4 56 Q8 60 14 58 Q22 62 30 62 Z') + C(28, 40, 4) + L('M34 68 L34 86 M46 70 L46 86 M64 70 L64 86 M74 66 L76 86', 7),
    // Insetos
    bee: E(56, 56, 22, 14) + C(30, 52, 9) + E(48, 32, 16, 9, -25) + E(62, 30, 13, 7, 20) + L('M26 44 L18 32 M30 44 L28 30', 2) + P('M77 56 L86 56 L77 60 Z') + L('M42 68 L38 78 M52 70 L50 80 M62 69 L64 79', 2),
    mosquito: E(56, 46, 22, 4, 15) + C(30, 40, 5) + E(34, 40, 4, 4) + L('M26 40 L8 46', 1.5) + E(52, 30, 16, 4, -30) + E(60, 32, 14, 3, -10) + L('M40 44 L28 62 L22 86 M44 46 L40 66 L38 90 M48 46 L56 66 L60 90 M44 44 L32 60 L16 70', 1.5),
    ladybug: P('M14 70 Q14 32 50 30 Q86 32 86 70 Z') + P('M38 32 Q38 18 50 18 Q62 18 62 32 Z') + L('M44 20 L38 8 M56 20 L62 8', 2) + both(L('M20 64 L8 74 M24 52 L10 50', 2.5)),
    dragonfly: E(50, 22, 7, 7) + E(50, 34, 5, 8) + L('M50 40 L50 96', 4) + both(E(28, 30, 24, 5, -8) + E(30, 42, 22, 5, 8)),
    butterfly: E(50, 50, 3.5, 22) + both(P('M48 44 Q30 8 8 18 Q2 36 26 48 Q34 52 48 50 Z') + P('M48 54 Q24 54 18 74 Q26 90 40 80 Q48 70 48 58 Z') + L('M49 30 Q44 18 38 12', 1.8)),
    ant: E(28, 46, 9, 8) + E(46, 52, 9, 6) + E(70, 58, 17, 12) + L('M22 40 L14 26 M26 38 L24 24', 2) + L('M42 56 L30 74 M46 58 L46 78 M52 56 L62 76 M40 50 L30 40', 2.5) + P('M22 40 Q30 6 66 12 Q50 28 22 40 Z'),
    beetle: E(56, 58, 28, 20) + E(28, 52, 10, 10) + P('M22 46 Q6 30 14 12 Q20 30 30 42 Z') + P('M30 44 Q34 32 42 34 L36 46 Z') + L('M40 72 L30 88 M54 76 L52 92 M68 74 L76 90 M40 44 L30 34', 3),
    // Répteis
    gecko: E(50, 52, 9, 20) + E(50, 26, 8, 9) + L('M50 70 Q54 86 42 96', 6) + both(L('M44 40 L28 32 L24 24 M44 62 L28 70 L22 80', 4) + C(23, 23, 3) + C(21, 81, 3)),
    lizard: E(40, 56, 22, 8) + E(16, 52, 10, 6) + L('M60 56 Q80 60 96 74', 5) + L('M30 60 L26 74 M50 60 L54 74 M30 52 L24 42 M50 52 L54 42', 3.5),
    iguana: E(44, 56, 22, 10) + E(18, 50, 11, 8) + P('M18 58 Q20 70 28 62 Z') + repeat(8, i => P(`M${22 + i * 6} ${46 - (i < 4 ? 2 : 0)} L${25 + i * 6} ${38 - (i < 3 ? 2 : 0)} L${28 + i * 6} ${46} Z`)) + L('M64 58 Q84 62 96 84', 5) + L('M32 64 L28 80 M54 64 L58 80', 4),
    tortoise: P('M18 66 Q20 30 52 28 Q84 30 86 66 Z') + R(14, 62, 76, 6, 3) + P('M18 60 Q6 56 4 64 Q8 70 18 68 Z') + L('M28 70 L26 82 M44 70 L44 82 M62 70 L62 82 M76 70 L78 82', 7),
    snake: L('M10 80 Q30 96 46 80 Q60 66 44 56 Q30 46 46 34 Q60 24 76 30', 9) + E(80, 28, 9, 6, -15) + L('M88 26 L96 22 M88 26 L96 28', 1.5),
    rattlesnake: L('M30 80 Q8 76 14 66 Q22 56 50 60 Q80 64 84 76 Q82 88 50 88 Q28 88 30 80', 8) + L('M50 62 Q42 40 56 26', 8) + E(60, 22, 9, 6, -30) + E(28, 70, 5, 4) + E(22, 70, 4, 3),
    caiman: P('M4 58 Q4 50 22 50 Q34 46 50 46 Q70 46 84 52 L98 60 L84 60 Q70 64 50 64 Q34 64 22 62 Q4 64 4 58 Z') + repeat(6, i => P(`M${36 + i * 8} 46 L${40 + i * 8} 40 L${44 + i * 8} 46 Z`)) + L('M30 62 L26 74 M50 64 L50 76 M66 62 L70 74', 5),
    seaturtle: E(50, 52, 20, 26) + E(50, 20, 8, 9) + both(P('M34 36 Q10 26 4 40 Q20 42 32 48 Z') + P('M34 70 Q18 74 16 86 Q30 80 38 74 Z')) + P('M47 76 L50 88 L53 76 Z'),
    // Anfíbios
    toad: E(54, 58, 28, 20) + E(28, 50, 14, 12) + C(26, 40, 5) + P('M38 72 Q30 86 18 86 L34 84 L44 74 Z') + P('M70 70 Q86 74 90 88 L72 88 Q68 80 62 76 Z'),
    treefrog: L('M6 90 Q40 70 96 76', 3) + E(52, 54, 18, 14, -20) + E(36, 40, 10, 9) + C(32, 32, 4) + L('M42 62 L34 74 M64 60 L76 70 M60 46 L72 38', 4) + C(33, 76, 3.5) + C(78, 71, 3.5) + C(74, 37, 3.5),
    frog: E(50, 50, 22, 13, -15) + E(28, 40, 10, 8) + C(26, 32, 4) + L('M66 52 Q86 54 82 70 L96 82', 5) + L('M36 58 L28 72 L20 74', 4),
    caecilian: L('M8 64 Q22 40 40 56 Q58 72 70 50 Q80 32 94 40', 10) + E(94, 40, 6, 5),
    // Briófitas e pteridófitas
    liverwort: P('M10 86 Q8 70 26 70 Q30 60 44 66 Q52 58 62 66 Q74 60 80 70 Q94 70 92 86 Z') + L('M34 70 L34 40 M64 68 L64 34', 2.5) + P('M24 40 Q34 30 44 40 Q34 36 24 40 Z M54 34 Q64 24 74 34 Q64 30 54 34 Z'),
    moss: P('M8 92 Q10 62 30 64 Q38 52 52 58 Q64 48 74 60 Q92 60 92 92 Z') + L('M30 62 L26 30 M52 56 L54 22 M72 58 L78 34', 1.5) + E(25, 27, 3, 6, -15) + E(54, 19, 3, 6) + E(79, 31, 3, 6, 15),
    hornwort: P('M6 90 Q10 72 30 74 Q50 66 70 74 Q92 72 94 90 Z') + repeat(5, i => P(`M${28 + i * 11} 74 L${30 + i * 11 + (i % 2 ? 3 : -3)} ${30 + (i % 3) * 8} L${33 + i * 11} 74 Z`)),
    fern: frond(50, 92, 14, 30, -10, 7) + frond(50, 92, 86, 28, 10, 7) + frond(50, 92, 50, 10, 0, 7),
    maidenhair: L('M50 94 Q48 60 30 30 M50 94 Q54 60 72 28 M50 94 Q50 50 52 18', 1.6) + repeat(18, i => { const branch = i % 3, t = Math.floor(i / 3) / 6; const pts = [[50 - 20 * t * 1.5, 80 - 55 * t], [50 + 22 * t * 1.5, 80 - 56 * t], [50, 78 - 62 * t]][branch]; return E(pts[0] + (i % 2 ? 6 : -6), pts[1], 5, 4); }),
    floatingfern: L('M2 64 Q25 58 50 64 Q75 70 98 64', 2) + repeat(6, i => E(12 + i * 15, 58, 7, 5, i % 2 ? 15 : -15)) + repeat(5, i => L(`M${20 + i * 15} 64 L${18 + i * 15} 84`, 1.2)),
    horsetail: repeat(3, k => { const x = 30 + k * 20; return L(`M${x} 96 L${x} ${16 + k * 6}`, 4) + repeat(5, i => L(`M${x - 12} ${36 + i * 12 + k * 4} L${x} ${30 + i * 12 + k * 4} L${x + 12} ${36 + i * 12 + k * 4}`, 1.4)); }),
    selaginella: C(50, 66, 22) + repeat(10, i => { const a = i / 10 * Math.PI * 2; return E(50 + Math.cos(a) * 22, 66 + Math.sin(a) * 16, 9, 6, a * 57); }) + shore,
    // Angiospermas
    tree: P('M44 94 L46 60 Q40 52 32 50 L36 48 Q44 52 48 56 L50 46 L54 46 L54 58 Q60 52 68 50 L70 52 Q60 56 56 62 L58 94 Z') + C(30, 42, 18) + C(52, 28, 22) + C(72, 42, 18) + C(48, 50, 16),
    flowertree: P('M45 94 L47 56 L53 56 L55 94 Z') + L('M50 60 L30 42 M50 60 L70 40', 4) + P('M6 46 Q12 18 50 16 Q88 18 94 46 Q70 54 50 50 Q30 54 6 46 Z'),
    thorntree: P('M46 94 L48 62 L52 62 L54 94 Z') + L('M50 64 L26 44 M50 64 L74 42 M50 64 L50 40', 3.5) + P('M4 42 Q20 26 50 28 Q80 26 96 42 Q76 48 50 44 Q24 48 4 42 Z') + repeat(4, i => P(`M${34 + i * 10} ${52 + (i % 2) * 4} L${30 + i * 10} ${48 + (i % 2) * 4} L${36 + i * 10} ${50 + (i % 2) * 4} Z`)),
    palm: P('M46 96 Q54 70 50 40 L56 40 Q60 70 54 96 Z') + P('M53 40 Q24 20 4 44 Q28 34 53 40 Z') + P('M53 40 Q40 8 16 14 Q38 20 53 40 Z') + P('M53 40 Q70 6 92 16 Q70 22 53 40 Z') + P('M53 40 Q86 30 96 54 Q76 38 53 40 Z') + C(52, 44, 6) + C(60, 46, 5),
    fanpalm: P('M46 96 L48 46 L54 46 L56 96 Z') + repeat(9, i => { const a = Math.PI + (i / 8) * Math.PI; return P(`M51 44 L${51 + Math.cos(a - 0.12) * 42} ${44 + Math.sin(a - 0.12) * 38} L${51 + Math.cos(a + 0.12) * 42} ${44 + Math.sin(a + 0.12) * 38} Z`); }),
    banana: P('M44 96 L46 52 L54 52 L56 96 Z') + P('M50 54 Q20 40 6 10 Q30 18 50 50 Z') + P('M50 50 Q64 18 96 8 Q80 38 52 54 Z') + P('M50 52 Q46 24 54 2 Q62 26 52 52 Z') + P('M54 56 Q70 62 66 80 Q58 78 56 66 Z'),
    shrub: C(26, 70, 18) + C(50, 58, 22) + C(74, 70, 18) + C(50, 76, 18) + R(10, 86, 80, 8, 3),
    vine: L('M10 96 V20 M90 96 V20 M6 24 H94 M6 56 H94', 3) + L('M18 96 Q26 74 18 58 Q12 40 30 30 Q48 24 60 40 Q72 56 84 40', 3) + repeat(6, i => E([20, 16, 32, 52, 64, 80][i], [76, 48, 28, 32, 46, 38][i], 7, 5, i * 30)) + E(44, 70, 9, 11),
    cactus: P('M42 96 V28 Q42 14 50 14 Q58 14 58 28 V60 H70 V40 Q70 32 76 32 Q82 32 82 40 V64 Q82 72 74 72 H58 V96 Z M42 76 H28 Q20 76 20 68 V48 Q20 40 26 40 Q32 40 32 48 V64 H42 Z'),
    cactuslow: P('M44 92 V54 Q44 46 50 46 Q56 46 56 54 V92 Z') + P('M44 74 H24 Q12 74 12 62 V44 Q12 36 18 36 Q24 36 24 44 V62 H44 Z') + P('M56 78 H80 Q90 78 90 66 V50 Q90 42 84 42 Q78 42 78 50 V66 H56 Z') + R(6, 92, 88, 5, 2),
    cactusglobe: E(50, 66, 28, 26) + R(36, 26, 28, 22, 6) + repeat(4, i => C(40 + i * 7, 26, 3)) + R(10, 90, 80, 6, 3),
    rosette: P('M50 88 Q16 64 6 30 Q34 52 50 88 Z') + P('M50 88 Q84 64 94 30 Q66 52 50 88 Z') + P('M50 88 Q34 50 30 10 Q46 42 50 88 Z') + P('M50 88 Q66 50 70 10 Q54 42 50 88 Z') + P('M50 88 Q48 46 50 4 Q54 46 50 88 Z') + R(14, 86, 72, 8, 3),
    orchid: P('M50 50 Q40 20 26 14 Q30 34 46 50 Z') + P('M50 50 Q60 20 74 14 Q70 34 54 50 Z') + P('M50 50 Q14 46 8 34 Q30 30 48 46 Z') + P('M50 50 Q86 46 92 34 Q70 30 52 46 Z') + P('M40 52 Q36 76 50 80 Q64 76 60 52 Q50 46 40 52 Z') + L('M50 80 L50 96', 3) + P('M50 96 Q24 88 14 70 Q34 78 50 92 Z'),
    unknown: P('M38 36 Q38 20 50 20 Q62 20 62 34 Q62 44 52 50 L52 62 H46 L46 48 Q56 42 56 34 Q56 26 50 26 Q44 26 44 36 Z') + C(49, 72, 4),
  };

  // Cenário decorativo independente da ilustração da espécie.
  window.bioDexLandscape = () => {
    const template = document.createElement('template');
    template.innerHTML = `<svg class="landscape" aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="none">
      <circle cx="295" cy="68" r="36" fill="#f6c65e"/>
      <path d="M0 127 Q45 104 82 114 T156 105 Q196 88 232 108 T316 103 Q357 86 400 95 V200H0Z" fill="#d5d4ae"/>
      <path d="M0 117 Q37 124 75 139 T168 138 Q235 124 278 140 T400 123 V200H0Z" fill="#bcc6a3"/>
      <path d="M0 158 Q46 143 100 158 T198 161 Q252 153 312 162 T400 150 V200H0Z" fill="#9da985"/>
      <g fill="#64795e"><path d="M24 165v-22h-5q-4 0-4-5v-10q2-3 3 0v9q0 2 5 2v-19q2-5 5 0v12q5 0 5-3v-8q2-3 3 0v10q0 6-8 6v28z"/><path d="M353 165v-12h-4q-3 0-3-4v-7q1-2 2 0v6q0 2 5 2v-15q2-3 3 0v10q4 0 4-3v-5q2-2 2 0v7q0 4-6 4v17z"/></g>
      <path d="M0 171 Q69 150 148 165 T277 172 Q345 154 400 160 V200H0Z" fill="#859677"/>
      <g stroke="#607459" stroke-width="1.2" fill="none"><path d="m33 180 3-6 2 5 4-8m285 12 3-6 1 5 4-7m-267 9 2-4 2 3"/></g></svg>`;
    return template.content.firstElementChild;
  };
  // Para uma arte exclusiva, substitua o conteúdo SVG da ficha (viewBox 0 0 100 100).
  // Coleção, quiz e revelação consultam este mesmo mapa pelo número estável da ficha.
  const illustrations = {};
  // Silhuetas desenhadas por espécie (art/silhueta-NNN.webp, fundo transparente).
  // A imagem vira máscara, então a cor continua vindo de currentColor, como nas vetoriais.
  const photoSilhouettes = new Set(Array.from({ length: 104 }, (_, i) => i + 1));
  let maskCount = 0;
  const photoSilhouette = dexNumber => {
    const id = `bdx-sil-${dexNumber}-${++maskCount}`;
    const file = `/art/silhueta-${String(dexNumber).padStart(3, '0')}.webp`;
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><image href="${file}" x="0" y="0" width="100" height="100"/></mask><rect width="100" height="100" fill="currentColor" mask="url(#${id})"/>`;
  };
  window.bioDexSilhouette = (key, dexNumber) => {
    const template = document.createElement('template');
    const photo = photoSilhouettes.has(dexNumber);
    template.innerHTML = `<svg viewBox="${key === 'anteater' && !photo ? '0 16 100 70' : '0 0 100 100'}" class="silhouette" aria-hidden="true" fill="currentColor">${photo ? photoSilhouette(dexNumber) : illustrations[dexNumber] ?? S[key] ?? S.unknown}</svg>`;
    return template.content.firstElementChild;
  };
  window.bioDexSilhouetteKeys = Object.keys(S);
})();
