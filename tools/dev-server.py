import hashlib
import io
import json
import math
import os
import re
import threading
import uuid
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.environ.get("METROEDU_ESTUDIO", ROOT.parent / ".metroedu-estudio"))
FRAMES = ROOT / "planos" / "encuadres.json"
LOCK = threading.Lock()
STATES = ["Pendiente", "En curso", "Aplicado", "Aprobado"]
REVISION_URL = "/__metroedu_revision"
RELOAD_SCRIPT = """
<script data-metroedu-dev>
(() => {
  const initial = "__REVISION__";
  async function check() {
    try {
      const response = await fetch("/__metroedu_revision", { cache: "no-store" });
      if (response.ok && (await response.text()) !== initial) {
        location.reload();
        return;
      }
    } catch {
      // Reintentar si el servidor se está reiniciando.
    }
    setTimeout(check, 750);
  }
  setTimeout(check, 750);
})();
</script>
"""


def revision():
    digest = hashlib.sha256()
    for folder, dirs, files in os.walk(ROOT):
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d != "node_modules")
        for name in sorted(files):
            if name.startswith("."):
                continue
            file = Path(folder, name)
            try:
                info = file.stat()
            except FileNotFoundError:
                continue
            digest.update(os.fsencode(file.relative_to(ROOT)))
            digest.update(f":{info.st_mtime_ns}:{info.st_size}\n".encode())
    return digest.hexdigest()


def notes_version():
    digest = hashlib.sha256()
    if DATA.exists():
        for path in sorted(DATA.glob("*.json")):
            try:
                info = path.stat()
            except FileNotFoundError:
                continue
            digest.update(f"{path}:{info.st_mtime_ns}:{info.st_size}".encode())
    return digest.hexdigest()


class DevServer(ThreadingHTTPServer):
    # Admitir las ráfagas de módulos ES y el sondeo de varias pestañas.
    request_queue_size = 128


class DevHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_request(self, code="-", size="-"):
        if self.path not in (REVISION_URL, "/version"):
            super().log_request(code, size)

    def local_host(self):
        port = self.server.server_port
        host = self.headers.get("Host")
        return host in (f"127.0.0.1:{port}", f"localhost:{port}")

    def reply_json(self, value):
        body = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_head(self):
        for header in ("If-Modified-Since", "If-None-Match"):
            del self.headers[header]
        if urlsplit(self.path).path == REVISION_URL:
            return self.send_content(revision().encode(), "text/plain")

        file = Path(self.translate_path(self.path))
        if self.path.split("?", 1)[0].endswith("/") and file.is_dir():
            file /= "index.html"
        if file.suffix.lower() == ".html" and file.is_file():
            rel = file.resolve().relative_to(ROOT.resolve()).parts
            if "estudio" not in rel:
                current = revision()
                html = file.read_text(encoding="utf-8")
                script = RELOAD_SCRIPT.replace("__REVISION__", current)
                before, body, after = html.rpartition("</body>")
                html = before + script + body + after if body else html + script
                return self.send_content(html.encode("utf-8"), "text/html; charset=utf-8")
        return super().send_head()

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/version" and self.local_host():
            return self.reply_json([revision(), notes_version()])
        if path == "/notas":
            if not self.local_host():
                return self.send_error(403)
            with LOCK:
                DATA.mkdir(parents=True, exist_ok=True)
                self.reply_json([json.loads(p.read_text("utf8")) for p in DATA.glob("*.json")])
            return
        return super().do_GET()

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
            self.reply_json(frames)

    def do_POST(self):
        host = self.headers.get("Host")
        if (self.path not in ("/notas", "/encuadre") or not self.local_host()
                or self.headers.get("Origin") != f"http://{host}"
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
                DATA.mkdir(parents=True, exist_ok=True)
                previous = json.loads(path.read_text("utf8")) if path.exists() else None
                if note["revision"] != (previous["revision"] if previous else 0):
                    return self.send_error(409)
                if note["estado"] not in STATES or not note["texto"].strip():
                    return self.send_error(400)
                note["revision"] += 1
                temp = path.with_suffix(".tmp")
                temp.write_text(json.dumps(note, ensure_ascii=False, indent=2), "utf8")
                temp.replace(path)
                self.reply_json(note)
        except (KeyError, ValueError, TypeError, AttributeError):
            self.send_error(400)

    def send_content(self, data, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        return io.BytesIO(data)


if __name__ == "__main__":
    DATA.mkdir(parents=True, exist_ok=True)
    handler = partial(DevHandler, directory=ROOT)
    with DevServer(("127.0.0.1", 3000), handler) as server:
        print(f"MetroEdu en http://127.0.0.1:3000/ (recarga automática · estudio en {DATA})", flush=True)
        server.serve_forever()
