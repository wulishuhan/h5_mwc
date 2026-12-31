const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const file = path.join(__dirname, 'dist', 'Lantern.html')
if (!fs.existsSync(file)) throw Error('Run npm run build first')
const host = '127.0.0.1'
const port = 63948
http.createServer((req, res) => {
  if (req.headers.host !== host + ':' + port || !['/', '/DevLab.html', '/BossShow.html'].includes(req.url) || !['GET', 'HEAD'].includes(req.method)) {
    return res.writeHead(404).end()
  }
  fs.readFile(req.url==='/'?file:path.join(__dirname,'dist',req.url.slice(1)), (error, data) => {
    if (error) return res.writeHead(500).end()
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': data.length,
      'Cache-Control': 'no-store'
    })
    res.end(data)
  })
}).listen(port, host, () => console.log('http://' + host + ':' + port + '/'))
