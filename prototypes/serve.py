"""Serve the prototypes with caching turned off, so every reload shows the latest files in any browser."""
import functools
import http.server
import sys


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 4101
directory = sys.argv[2] if len(sys.argv) > 2 else "prototypes"
handler = functools.partial(NoCache, directory=directory)
http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()
