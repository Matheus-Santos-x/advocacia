// Gera public/fonts/*.typeface.json (letras 3D das balanças) a partir de um .woff
// Uso (instale só na hora, fora do projeto): npm i opentype.js@1.3.4 @fontsource/cormorant-garamond
// node scripts/gerar-fonte-3d.cjs caminho/da/fonte.woff public/fonts/cormorant-700.typeface.json
// Converte a fonte (WOFF) em JSON "typeface" do Three.js, só com as letras do português
const opentype = require('opentype.js');
const fs = require('fs');
const [,, input, output] = process.argv;
const font = opentype.loadSync(input);
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' +
  'ÁÀÂÃÉÊÍÓÔÕÚÜÇáàâãéêíóôõúüç .,;:!?-–—/()%&\'"ºª';
const r = (v) => Math.round(v);
const glyphs = {};
for (const ch of chars) {
  const g = font.charToGlyph(ch);
  if (!g || g.index === 0) continue;
  let o = '';
  for (const c of g.path.commands) {
    if (c.type === 'M') o += `m ${r(c.x)} ${r(c.y)} `;
    else if (c.type === 'L') o += `l ${r(c.x)} ${r(c.y)} `;
    else if (c.type === 'Q') o += `q ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} `;
    else if (c.type === 'C') o += `b ${r(c.x)} ${r(c.y)} ${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} `;
  }
  const bb = g.getBoundingBox();
  glyphs[ch] = { ha: r(g.advanceWidth), x_min: r(bb.x1), x_max: r(bb.x2), o: o.trim() };
}
const json = {
  glyphs,
  familyName: font.names.fontFamily.en,
  ascender: r(font.ascender),
  descender: r(font.descender),
  underlinePosition: r(font.tables.post.underlinePosition),
  underlineThickness: r(font.tables.post.underlineThickness),
  boundingBox: { yMin: r(font.tables.head.yMin), xMin: r(font.tables.head.xMin), yMax: r(font.tables.head.yMax), xMax: r(font.tables.head.xMax) },
  resolution: font.unitsPerEm,
  original_font_information: { format: 0, copyright: 'Cormorant Garamond - SIL Open Font License 1.1' },
};
fs.writeFileSync(output, JSON.stringify(json));
console.log(Object.keys(glyphs).length, 'letras,', fs.statSync(output).size, 'bytes');
