// Removes stale portable exes from dist/ before packing so only the current build remains.
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, '..', 'dist');
if (!fs.existsSync(dist)) process.exit(0);
for (const name of fs.readdirSync(dist)) {
  if (name.toLowerCase().endsWith('.exe')) {
    fs.rmSync(path.join(dist, name), { force: true });
    console.log('removed', name);
  }
}