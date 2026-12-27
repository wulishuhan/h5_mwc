// Node >= 22.2 (zlib.crc32). Builds an offline HTML and a deterministic single-entry ZIP.


const zlib = require('node:zlib')

function zip(name, data) {
  const filename = Buffer.from(name)
  const compressed = zlib.deflateRawSync(data, { level: 9 })
  const header = Buffer.alloc(30)
  header.writeUInt32LE(0x04034b50)
  header.writeUInt16LE(20, 4)
  header.writeUInt16LE(8, 8) // deflate
  header.writeUInt16LE(33, 12) // 1980-01-01
  header.writeUInt32LE(zlib.crc32(data), 14)
  header.writeUInt32LE(compressed.length, 18)
  header.writeUInt32LE(data.length, 22)
  header.writeUInt16LE(filename.length, 26)

  const directory = Buffer.alloc(46)
  directory.writeUInt32LE(0x02014b50)
  directory.writeUInt16LE(20, 4)
  header.copy(directory, 6, 4)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(1, 8)
  end.writeUInt16LE(1, 10)
  end.writeUInt32LE(directory.length + filename.length, 12)
  end.writeUInt32LE(header.length + filename.length + compressed.length, 16)
  return Buffer.concat([header, filename, compressed, directory, filename, end])
}

module.exports = { zip }
