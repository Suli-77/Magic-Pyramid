from http.server import BaseHTTPRequestHandler
import urllib.request
import urllib.parse
 
class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Parse query params
        query = urllib.parse.urlparse(self.path).query
        params = urllib.parse.parse_qs(query)
        player_id = params.get('id', [None])[0]
 
        if player_id:
            # Construct NBA CDN URL
            image_url = f"https://cdn.nba.com/headshots/nba/latest/260x190/{player_id}.png"
            try:
                # Fetch from NBA with a browser-like User-Agent
                req = urllib.request.Request(
                    image_url, 
                    headers={'User-Agent': 'Mozilla/5.0'}
                )
                with urllib.request.urlopen(req) as response:
                    content_type = response.headers.get('Content-Type')
                    data = response.read()
                    
                    self.send_response(200)
                    if content_type:
                        self.send_header('Content-Type', content_type)
                    # Enable CORS for everyone
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(data)
                    return
            except Exception as e:
                self.send_response(404)
                self.end_headers()
                self.wfile.write(b"Image not found")
                return
        
        self.send_response(400)
        self.end_headers()
        self.wfile.write(b"Missing id parameter")
