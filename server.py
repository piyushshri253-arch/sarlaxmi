import http.server
import socketserver
import os
import sys

PORT = int(os.environ.get("PORT", 9292))
ROOT_DIR = os.path.abspath(os.path.dirname(__file__))

class SarlaxmiHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def do_GET(self):
        url_path = self.path.split('?')[0].rstrip('/')
        if not url_path:
            url_path = "/"

        if url_path == "/" or url_path == "/index":
            self.path = "/index.html"
        elif url_path.startswith("/collections/the-heirloom"):
            self.path = "/the-heirloom.html"
        elif url_path.startswith("/collections/the-baddie"):
            self.path = "/the-baddie.html"
        elif url_path.startswith("/collections/trendy-workwear"):
            self.path = "/trendy-workwear.html"
        elif url_path.startswith("/collections/gifting"):
            self.path = "/gifting.html"
        elif url_path.startswith("/collections/lucky-and-spiritual"):
            self.path = "/lucky-and-spiritual.html"
        elif url_path.startswith("/collections/self-love"):
            self.path = "/self-love.html"
        elif url_path.startswith("/collections/packages"):
            self.path = "/packages.html"
        elif url_path.startswith("/collections/"):
            self.path = "/collection.html"
        elif url_path.startswith("/products/"):
            self.path = "/product.html"
        elif url_path.startswith("/cart"):
            self.path = "/cart.html"
        elif url_path == "/about":
            self.path = "/about.html"
        elif url_path == "/contact":
            self.path = "/contact.html"

        return super().do_GET()

print(f"==================================================")
print(f"✨ SarLaxmi 18K Real Gold Luxury E-Commerce Server")
print(f"🌐 Running at: http://127.0.0.1:{PORT}")
print(f"📂 Root Directory: {ROOT_DIR}")
print(f"==================================================")

class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True

with ThreadingHTTPServer(("", PORT), SarlaxmiHandler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
