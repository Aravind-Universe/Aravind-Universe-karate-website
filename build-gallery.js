// Runs automatically on Netlify before each deploy.
// Turns every folder inside /gallery into one gallery event.
// Folder name format:  2026-06 District Championship   (date part is optional)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'gallery');
const exts = /\.(jpe?g|png|webp|gif)$/i;
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const items = [];
if (fs.existsSync(root)) {
  fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory()).forEach(d => {
    const photos = fs.readdirSync(path.join(root, d.name)).filter(f => exts.test(f)).sort()
      .map(f => ['gallery', d.name, f].map(encodeURIComponent).join('/'));
    if (!photos.length) return;
    let name = d.name, date = '';
    const m = name.match(/^(\d{4})-(\d{2})[\s_-]+(.+)$/);
    if (m && +m[2] >= 1 && +m[2] <= 12) { date = months[+m[2] - 1] + ' ' + m[1]; name = m[3]; }
    name = name.replace(/_/g, ' ');
    if (!/\s/.test(name)) name = name.replace(/-/g, ' ');
    items.push({ sort: d.name, event: name.trim(), date, photos });
  });
}
items.sort((a, b) => b.sort.localeCompare(a.sort));
items.forEach(i => delete i.sort);
fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'data', 'gallery-auto.json'), JSON.stringify({ items }, null, 2));
console.log('Gallery: ' + items.length + ' event(s) found');
