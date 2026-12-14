"""Servidor de revisión exclusivo de la máquina local."""
import hashlib
import math
import re
import json
import os
import threading
import uuid
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.environ.get("METROEDU_ESTUDIO", ROOT.parent / ".metroedu-estudio"))
HOST = "127.0.0.1:3100"
FRAMES = ROOT / "planos" / "encuadres.json"
LOCK = threading.Lock()
STATES = ["Pendiente", "En curso", "Aplicado", "Aprobado"]


def version(files):
    digest = hashlib.sha256()
    for path in sorted(files):
        try:
            info = path.stat()
        except FileNotFoundError:
            continue
        digest.update(f"{path}:{info.st_mtime_ns}:{info.st_size}".encode())
    return digest.hexdigest()


def sources():
    for folder in ("models", "planos", "estudio", "datos", "motor", "Planos_3D_coches/SVG/livery_color"):
        yield from (ROOT / folder).rglob("*.*")
    for name in ("catalogo.js", "catalogo.html", "styles.css", "theme.js",
                 "Planos_3D_coches/cotas_maestras.json"):
        yield ROOT / name


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=ROOT)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        super().end_headers()

    def reply(self, value):
        body = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_head(self):
        for header in ("If-Modified-Since", "If-None-Match"):
            del self.headers[header]
        if self.headers.get("Host") != HOST:
            return self.send_error(403)
        if urlsplit(self.path).path == "/":
            self.path = "/estudio/panel.html.in"
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(ROOT) or not path.is_file() or any(
            part.startswith(".") for part in path.relative_to(ROOT).parts
        ):
            return self.send_error(404)
        return super().send_head()

    def guess_type(self, path):
        if path.endswith(".html.in"):
            return "text/html; charset=utf-8"
        return super().guess_type(path)

    def do_GET(self):
        if self.path == "/version" and self.headers.get("Host") == HOST:
            return self.reply([version(sources()), version(DATA.glob("*.json"))])
        if self.path != "/notas":
            return super().do_GET()
        if self.headers.get("Host") != HOST:
            return self.send_error(403)
        with LOCK:
            self.reply([json.loads(p.read_text("utf8")) for p in DATA.glob("*.json")])

    def log_request(self, code="-", size="-"):
        if self.path != "/version":
            super().log_request(code, size)

    def save_frame(self, record):
        key = record["clave"]
        frame = record["vista"]
        if not re.fullmatch(r"[a-z0-9_-]+(?:[.](?:interior|exterior))?", key):
            return self.send_error(400)
        limits = {"yaw": 2 * math.pi, "pitch": math.pi / 2, "zoom": 50, "x": 100, "y": 100}
        if frame is not None:
            if set(frame) != set(limits) or any(
                type(frame[k]) not in (int, float) or not abs(frame[k]) <= limit
                for k, limit in limits.items()
            ) or frame["zoom"] < .2:
                return self.send_error(400)
        with LOCK:
            frames = json.loads(FRAMES.read_text("utf8"))
            if frames.get(key) != record["anterior"]:
                return self.send_error(409)
            if frame is None:
                frames.pop(key, None)
            else:
                frames[key] = frame
            temp = FRAMES.with_suffix(".tmp")
            temp.write_text(json.dumps(frames, indent=2, sort_keys=True) + "\n", "utf8")
            temp.replace(FRAMES)
            self.reply(frames)

    def do_POST(self):
        if (self.path not in ("/notas", "/encuadre") or self.headers.get("Host") != HOST
                or self.headers.get("Origin") != "http://" + HOST
                or self.headers.get_content_type() != "application/json"):
            return self.send_error(403)
        try:
            size = int(self.headers["Content-Length"])
            if not 0 < size <= 10_000_000:
                return self.send_error(413)
            note = json.loads(self.rfile.read(size))
            if self.path == "/encuadre":
                return self.save_frame(note)
            path = DATA / (str(uuid.UUID(note["id"])) + ".json")
            with LOCK:
                previous = json.loads(path.read_text("utf8")) if path.exists() else None
                if note["revision"] != (previous["revision"] if previous else 0):
                    return self.send_error(409)
                if note["estado"] not in STATES or not note["texto"].strip():
                    return self.send_error(400)
                note["revision"] += 1
                temp = path.with_suffix(".tmp")
                temp.write_text(json.dumps(note, ensure_ascii=False, indent=2), "utf8")
                temp.replace(path)
                self.reply(note)
        except (KeyError, ValueError, TypeError, AttributeError):
            self.send_error(400)


if __name__ == "__main__":
    DATA.mkdir(parents=True, exist_ok=True)
    print(f"http://{HOST} · Revisiones en {DATA}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 3100), Handler).serve_forever()
