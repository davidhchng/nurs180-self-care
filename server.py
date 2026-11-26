"""Small local server for the book.

It shows the book at http://localhost:8180 and lets edit mode save
changes straight back into the files in this folder:
  - text edits  -> index.html (the part inside <main id="book">)
  - photos      -> images/<code>.jpg
  - journal     -> journal.json

Start it by double-clicking start.command, or run:  python3 server.py
"""

import base64
import hashlib
import json
import os
import re
import shutil
import sys
import time
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = 8180
URL = f"http://localhost:{PORT}/index.html"
BACKUPS = ROOT / ".backups"
KEEP_BACKUPS = 30
MAX_BODY = 25 * 1024 * 1024  # photos are shrunk in the browser first, so this is plenty

BOOK_RE = re.compile(r'(<main class="book" id="book">)(.*?)(</main>)', re.S)
CODE_RE = re.compile(r"^[0-9]{1,2}[A-Z]$")
ALLOWED_ORIGINS = {f"http://localhost:{PORT}", f"http://127.0.0.1:{PORT}"}


def write_safely(path, data):
    """Write to a temp file first so a crash never leaves a half-written file."""
    tmp = path.with_suffix(path.suffix + ".tmp")
    mode = "wb" if isinstance(data, bytes) else "w"
    with open(tmp, mode, **({} if mode == "wb" else {"encoding": "utf-8"})) as f:
        f.write(data)
    os.replace(tmp, path)


def book_version():
    """A fingerprint of index.html, so a page opened before someone else
    changed the file can't save over that change."""
    return hashlib.sha1((ROOT / "index.html").read_bytes()).hexdigest()[:12]


def back_up(path):
    """Keep a copy of a file before changing it, and only the newest few."""
    if not path.exists():
        return
    BACKUPS.mkdir(exist_ok=True)
    stamp = time.strftime("%Y%m%d-%H%M%S")
    shutil.copy2(path, BACKUPS / f"{path.stem}-{stamp}{path.suffix}")
    old = sorted(BACKUPS.glob(f"{path.stem}-*{path.suffix}"))
    for extra in old[:-KEEP_BACKUPS]:
        extra.unlink()


class BookHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        # always send the newest files, so a reload shows the latest edits
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # keep the terminal quiet

    def reply(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/ping":
            return self.reply(200, {"ok": True, "version": book_version()})
        super().do_GET()

    def do_POST(self):
        # only the book itself may save, not some other website
        if self.headers.get("Origin") not in ALLOWED_ORIGINS:
            return self.reply(403, {"error": "not allowed"})
        length = int(self.headers.get("Content-Length", 0))
        if length > MAX_BODY:
            return self.reply(413, {"error": "too big"})
        try:
            data = json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            return self.reply(400, {"error": "bad json"})

        try:
            if self.path == "/api/book":
                if data.get("version") != book_version():
                    return self.reply(409, {"error": "index.html changed since this page was opened"})
                self.save_book(data)
                return self.reply(200, {"ok": True, "version": book_version()})
            elif self.path == "/api/photo":
                self.save_photo(data)
            elif self.path == "/api/journal":
                self.save_journal(data)
            else:
                return self.reply(404, {"error": "unknown"})
        except ValueError as err:
            return self.reply(400, {"error": str(err)})
        self.reply(200, {"ok": True})

    def save_book(self, data):
        html = data.get("html")
        if not isinstance(html, str) or "</main>" in html:
            raise ValueError("bad book html")
        page = ROOT / "index.html"
        text = page.read_text(encoding="utf-8")
        if not BOOK_RE.search(text):
            raise ValueError("could not find the book in index.html")
        new_text = BOOK_RE.sub(lambda m: m.group(1) + html + m.group(3), text, count=1)
        if new_text != text:
            back_up(page)
            write_safely(page, new_text)
            print(time.strftime("%H:%M:%S"), "saved text")

    def save_photo(self, data):
        code = data.get("code", "")
        if not CODE_RE.match(code):
            raise ValueError("bad photo code")
        path = ROOT / "images" / f"{code}.jpg"
        if data.get("remove"):
            back_up(path)
            path.unlink(missing_ok=True)
            print(time.strftime("%H:%M:%S"), "removed photo", code)
            return
        url = data.get("data", "")
        if not url.startswith("data:image/jpeg;base64,"):
            raise ValueError("photo must be a jpeg")
        back_up(path)
        write_safely(path, base64.b64decode(url.split(",", 1)[1]))
        print(time.strftime("%H:%M:%S"), "saved photo", code)

    def save_journal(self, data):
        entries = data.get("entries")
        if not isinstance(entries, list):
            raise ValueError("bad journal")
        path = ROOT / "journal.json"
        back_up(path)
        write_safely(path, json.dumps(entries, indent=2, ensure_ascii=False))
        print(time.strftime("%H:%M:%S"), "saved journal")


def main():
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), BookHandler)
    except OSError:
        print("The book is already running. Opening it.")
        webbrowser.open(URL)
        return
    print(f"The book is running at {URL}")
    print("Leave this window open while you edit. Close it (or press Ctrl+C) to stop.")
    if "--no-open" not in sys.argv:
        webbrowser.open(URL)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
