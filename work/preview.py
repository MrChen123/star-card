from http.server import BaseHTTPRequestHandler,HTTPServer
from pathlib import Path
import re
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  p=self.path.strip('/')
  if not re.fullmatch('[a-z0-9-]+\\.png',p) or not Path(p).is_file(): self.send_error(404);return
  data=Path(p).read_bytes()
  self.send_response(200)
  self.send_header("Content-type","image/png")
  self.send_header("Content-Length",str(len(data)))
  self.end_headers()
  self.wfile.write(data)
HTTPServer(('127.0.0.1',41761),Handler).serve_forever()
