// Ilustrações vetoriais próprias, estilizadas; não são evidências de identificação.
window.bioDexArt = function(id, hidden = false) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('aria-hidden', 'true');
  function shape(tag, attributes) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    svg.append(node);
  }
  const green = hidden ? '#173f3b' : '#4d9f69';
  const dark = hidden ? '#173f3b' : '#28664a';
  const fruit = hidden ? '#173f3b' : '#f9be49';
  shape('ellipse', { cx: 100, cy: 183, rx: 55, ry: 8, fill: '#173f3b', opacity: '.15' });
  if (id === 'cactus') {
    shape('path', { d: 'M84 180V57Q84 37 100 37Q116 37 116 57V109H133V83Q133 72 143 72Q153 72 153 83V118Q153 130 140 130H116V180Z M84 145H60Q47 145 47 130V101Q47 90 57 90Q67 90 67 101V123H84', fill: green, stroke: dark, 'stroke-width': 3 });
    shape('path', { d: 'M100 49V174 M141 85V115 M57 103V128', fill: 'none', stroke: dark, 'stroke-width': 2 });
    for (const y of [65, 90, 115, 145]) shape('path', { d: `M80 ${y}L71 ${y - 5} M119 ${y}L127 ${y - 5}`, stroke: dark, 'stroke-width': 2 });
  } else if (id === 'fan-palm') {
    shape('path', { d: 'M91 181L96 81H108L114 181Z', fill: hidden ? dark : '#ae8051' });
    for (const [x, y] of [[31, 70], [40, 35], [72, 17], [105, 10], [140, 22], [171, 48], [179, 85]]) {
      shape('path', { d: `M103 85L${x - 9} ${y}Q${x} ${y - 12} ${x + 11} ${y + 3}Z`, fill: green, stroke: dark, 'stroke-width': 2 });
    }
  } else if (id === 'flower-tree') {
    shape('path', { d: 'M89 180L94 96H107L116 180Z', fill: hidden ? dark : '#9d7652' });
    for (const [cx, cy, r] of [[65, 91, 36], [103, 61, 41], [138, 90, 36], [100, 109, 39]]) shape('circle', { cx, cy, r, fill: green, stroke: dark, 'stroke-width': 2 });
    if (!hidden) for (const [cx, cy] of [[65, 86], [102, 55], [138, 89], [107, 113]]) {
      for (let i = 0; i < 5; i++) shape('ellipse', { cx, cy: cy - 7, rx: 4, ry: 7, fill: '#f9cd5c', transform: `rotate(${i * 72} ${cx} ${cy})` });
      shape('circle', { cx, cy, r: 3, fill: '#996243' });
    }
  } else if (id === 'helianthus-annuus') {
    shape('path', { d: 'M100 180V75 M100 145Q50 145 55 118Q90 115 100 145 M100 125Q145 125 145 103Q110 100 100 125', fill: green, stroke: dark, 'stroke-width': 8 });
    for (let i = 0; i < 12; i++) shape('ellipse', { cx: 100, cy: 43, rx: 12, ry: 24, fill: fruit, transform: `rotate(${i * 30} 100 77)` });
    shape('circle', { cx: 100, cy: 77, r: 25, fill: hidden ? dark : '#79533a' });
  } else if (id === 'cocos-nucifera' || id === 'palm') {
    shape('path', { d: 'M91 180Q115 120 100 65L113 65Q128 130 108 180Z', fill: hidden ? dark : '#ae8051' });
    for (const d of ['M108 68Q45 25 20 95Q66 65 108 68', 'M108 68Q75 3 44 21Q90 35 108 68', 'M108 68Q147 4 179 39Q130 35 108 68', 'M108 68Q179 47 188 112Q147 72 108 68']) shape('path', { d, fill: green, stroke: dark, 'stroke-width': 2 });
    shape('circle', { cx: 106, cy: 76, r: 12, fill: hidden ? dark : '#956038' });
  } else if (id === 'ananas-comosus' || id === 'rosette') {
    for (const d of ['M100 120Q20 63 31 40Q85 75 100 120', 'M100 120Q160 35 180 45Q155 100 100 120', 'M100 120Q80 30 103 16Q122 55 100 120', 'M100 150Q20 126 20 93Q75 105 100 150', 'M100 150Q163 85 185 99Q170 140 100 150']) shape('path', { d, fill: green, stroke: dark, 'stroke-width': 2 });
    if (id !== 'rosette') {
      shape('ellipse', { cx: 100, cy: 142, rx: 28, ry: 39, fill: fruit, stroke: dark, 'stroke-width': 3 });
      for (let y = 120; y < 171; y += 13) shape('path', { d: `M78 ${y}L100 ${y + 8}L123 ${y}`, fill: 'none', stroke: dark, opacity: '.4' });
    }
  } else {
    shape('path', { d: 'M89 180L94 96H107L116 180Z', fill: hidden ? dark : '#9d7652' });
    for (const [cx, cy, r] of [[65, 91, 36], [103, 61, 41], [138, 90, 36], [100, 109, 39]]) shape('circle', { cx, cy, r, fill: green, stroke: dark, 'stroke-width': 2 });
    if (!hidden) for (const [cx, cy] of [[68, 96], [112, 79], [132, 107]]) shape('ellipse', { cx, cy, rx: 8, ry: id === 'carica-papaya' ? 15 : 10, fill: id === 'psidium-guajava' ? '#b8d574' : fruit });
  }
  return svg;
};
