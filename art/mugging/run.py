"""run.py <page.html> [query] : serves the work folder on this computer only, opens the page in headless Chrome, saves what it posts, stops when it posts /done."""
import sys,os,subprocess,threading,time,tempfile
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import unquote
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));done=threading.Event();limit=float(os.environ.get('LIMIT','110'))
class H(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp'}
    def translate_path(s,p):
        p=unquote(p.split('?')[0]).lstrip('/')
        if p.startswith('package/'):p='tools/'+p
        q=os.path.abspath(os.path.join(ROOT,p));return q if q.startswith(ROOT) else ROOT
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def do_POST(s):
        b=s.rfile.read(int(s.headers['Content-Length']));p=unquote(s.path)
        if p.startswith('/save/'):
            f=os.path.join(ROOT,'out',os.path.basename(p));open(f,'wb').write(b);print('saved',os.path.basename(p),len(b),flush=True)
        elif p=='/log':print(b.decode('utf8','replace'),flush=True)
        elif p=='/done':done.set()
        s.send_response(200);s.send_header('Content-Length','0');s.end_headers()
ThreadingHTTPServer.request_queue_size=128;srv=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();port=srv.server_address[1]
tmp=tempfile.mkdtemp(prefix='celchrome');t=time.time()
c=subprocess.Popen([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--no-first-run','--disable-extensions','--disable-background-networking','--ignore-gpu-blocklist','--window-size=1000,700','--user-data-dir='+tmp,f'http://127.0.0.1:{port}{sys.argv[1] if sys.argv[1][0]==chr(47) else '/tools/'+sys.argv[1]}'+('?'+sys.argv[2] if len(sys.argv)>2 else '')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
ok=done.wait(limit);c.terminate()
try:c.wait(8)
except Exception:c.kill()
import shutil;time.sleep(.6);shutil.rmtree(tmp,ignore_errors=True);print('finished' if ok else 'TIMED OUT','%.1fs'%(time.time()-t))

