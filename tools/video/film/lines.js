/* The narration: node lines.js > lines.json   ([[scene, Arabic, English], ...]) */
const s = require('fs').readFileSync(require('path').join(__dirname, 'film.js'), 'utf8'); console.log(JSON.stringify(eval(s.slice(s.indexOf('const LINES = ') + 14, s.indexOf('const cl =')).trim().replace(/;$/, ''))));
