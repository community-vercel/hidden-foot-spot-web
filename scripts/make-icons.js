/* Build favicon.ico, icon.png and apple-icon.png from public/logo.png. */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const source = path.join(root, 'public', 'logo.png');
const appDir = path.join(root, 'src', 'app');

const toPng = (size) =>
  sharp(source)
    .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .ensureAlpha()
    .png()
    .toBuffer();

const makeIco = (pngs) => {
  const count = pngs.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  const entries = [];
  let offset = 6 + count * 16;
  for (const { size, data } of pngs) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
};

const main = async () => {
  fs.writeFileSync(path.join(appDir, 'icon.png'), await toPng(512));
  fs.writeFileSync(path.join(appDir, 'apple-icon.png'), await toPng(180));
  const sizes = [16, 32, 48];
  const pngs = [];
  for (const size of sizes) pngs.push({ size, data: await toPng(size) });
  fs.writeFileSync(path.join(appDir, 'favicon.ico'), makeIco(pngs));
  console.log('icons written');
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
