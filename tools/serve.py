"""Local preview server for the project folder, with caching switched off:  python3 tools/serve.py 4173
/device.html is the app with tests/mock.js in front, for the two-device sync test in tests/sync.html.
/calibrated/ is the app under the address it has on GitHub Pages, for tests/offline.html. That page changes the connection with
/net?off=1 (no answer), /net?slow=3000 (every answer waits), /net?fail=js/app.js (that file breaks) and /net?v=2 (a newer version is published)."""
import http.server, os, sys, time, urllib.parse
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
NET = {}
class H(http.server.SimpleHTTPRequestHandler):
    def send(self, body, kind, code=200):
        self.send_response(code); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        path, _, query = self.path.partition('?')
        if path == '/net': NET.clear(); NET.update(urllib.parse.parse_qsl(query)); return self.send(b'ok', 'text/plain')
        if path == '/device.html': return self.send(open('index.html', encoding='utf8').read().replace('<head>\n', '<head>\n<script src="tests/mock.js"></script>\n', 1).encode(), 'text/html; charset=utf-8')
        if not path.startswith('/calibrated/'): return super().do_GET()
        name = path[len('/calibrated/'):] or 'index.html'
        if NET.get('off'): self.close_connection = True; return self.connection.close()
        if NET.get('slow'): time.sleep(int(NET['slow']) / 1000)
        if NET.get('fail') == name: return self.send(b'broken', 'text/plain', 500)
        if not name.startswith('js/') or not os.path.isfile(name): self.path = '/' + name; return super().do_GET()
        self.send(open(name, 'rb').read() + f'\n;(window.seen = window.seen || []).push({int(NET.get("v", 1))});'.encode(), 'text/javascript; charset=utf-8')
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
class S(http.server.ThreadingHTTPServer): request_queue_size = 128
S(('127.0.0.1', port), H).serve_forever()
