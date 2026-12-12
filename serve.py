#!/usr/bin/env python3
"""Локальный сервер разработки с SPA-fallback.

Запуск: python3 serve.py [порт]
Отдаёт статические файлы из текущего каталога; неизвестные пути возвращают
index.html, чтобы работали прямые ссылки вида /course и /modules/01.
"""

import http.server
import os
import sys


class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        raw_path = self.path.split("?", 1)[0]
        root = os.path.realpath(os.getcwd())
        candidate = os.path.realpath(root + raw_path)
        if raw_path == "/":
            self.path = "/index.html"
        elif not candidate.startswith(root + os.sep) or not os.path.isfile(candidate):
            self.path = "/index.html"
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), SPAHandler)
    print(f"Serving on http://localhost:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()

