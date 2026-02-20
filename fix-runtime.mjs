import fs from 'fs';
const file = '.vercel/output/functions/_render.func/.vc-config.json';
if (fs.existsSync(file)) {
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  config.runtime = 'nodejs20.x';
  fs.writeFileSync(file, JSON.stringify(config, null, 2));
  console.log('Patched runtime to nodejs20.x');
}
