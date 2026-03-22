/**
 * Generates minimal valid PNG icon files for the PWA manifest.
 * Uses only Node.js built-ins (zlib) — no external dependencies.
 */
import { createDeflate } from 'zlib'
import { createWriteStream } from 'fs'
import { pipeline } from 'stream/promises'
import { Writable, Readable } from 'stream'
import { createHash } from 'crypto'

function u32be(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii')
  const len = u32be(data.length)
  const crcInput = Buffer.concat([typeBytes, data])
  let crc = 0xffffffff
  for (const byte of crcInput) {
    crc ^= byte
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  crc = (crc ^ 0xffffffff) >>> 0
  const crcBuf = u32be(crc)
  return Buffer.concat([len, typeBytes, data, crcBuf])
}

async function createPNG(size, r, g, b) {
  // IHDR
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)  // width
  ihdr.writeUInt32BE(size, 4)  // height
  ihdr[8] = 8   // bit depth
  ihdr[9] = 2   // color type: RGB
  ihdr[10] = 0  // compression
  ihdr[11] = 0  // filter
  ihdr[12] = 0  // interlace

  // Raw scanlines: filter byte (0) + RGB pixels
  const rowSize = 1 + size * 3
  const raw = Buffer.alloc(size * rowSize)
  for (let y = 0; y < size; y++) {
    const off = y * rowSize
    raw[off] = 0  // filter type None

    // Draw a circle-ish icon: red background, white exclamation mark
    for (let x = 0; x < size; x++) {
      const px = off + 1 + x * 3
      const cx = x - size / 2
      const cy = y - size / 2
      const dist = Math.sqrt(cx * cx + cy * cy)
      const radius = size * 0.38
      const innerRadius = size * 0.30

      // Background (dark slate)
      let pr = 15, pg = 23, pb2 = 42

      // Red circle
      if (dist <= radius) { pr = 220; pg = 38; pb2 = 38 }

      // White exclamation bar
      const barW = size * 0.07
      const barX = Math.abs(cx)
      const barTop = -size * 0.22
      const barBot = size * 0.06
      if (dist <= innerRadius && barX < barW && cy > barTop && cy < barBot) {
        pr = 255; pg = 255; pb2 = 255
      }

      // White dot
      const dotCy = size * 0.17
      const dotR = size * 0.055
      if (dist <= innerRadius && Math.sqrt(cx * cx + (cy - dotCy) * (cy - dotCy)) < dotR) {
        pr = 255; pg = 255; pb2 = 255
      }

      raw[px] = pr
      raw[px + 1] = pg
      raw[px + 2] = pb2
    }
  }

  // Compress IDAT
  const compressed = await new Promise((resolve, reject) => {
    const chunks = []
    const deflate = createDeflate({ level: 6 })
    deflate.on('data', c => chunks.push(c))
    deflate.on('end', () => resolve(Buffer.concat(chunks)))
    deflate.on('error', reject)
    deflate.end(raw)
  })

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

async function main() {
  const sizes = [192, 512]
  for (const size of sizes) {
    const buf = await createPNG(size)
    const path = `public/icons/icon-${size}.png`
    await new Promise((res, rej) => {
      const ws = createWriteStream(path)
      ws.on('finish', res)
      ws.on('error', rej)
      ws.end(buf)
    })
    console.log(`Created ${path} (${buf.length} bytes)`)
  }
}

main().catch(console.error)
