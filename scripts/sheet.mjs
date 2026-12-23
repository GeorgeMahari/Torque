// Contact sheet for reviewing images side by side: node scripts/sheet.mjs out.png columns width height a.png b.png ...
import sharp from 'sharp'
const [out, columns, w, h, ...files] = process.argv.slice(2)
const [c, tw, th] = [columns, w, h].map(Number)
const tiles = await Promise.all(files.map(async (f, i) => ({
  input: await sharp(f).resize(tw, th, { fit: 'contain', position: 'top', background: '#0000' }).png().toBuffer(), left: (i % c) * tw, top: Math.floor(i / c) * th,
})))
await sharp({ create: { width: c * tw, height: Math.ceil(files.length / c) * th, channels: 4, background: '#1C1F22' } }).composite(tiles).png().toFile(out)
