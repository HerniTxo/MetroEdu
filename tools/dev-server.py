import hashlib
import io
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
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


class DevServer(ThreadingHTTPServer):
    # Admitir las ráfagas de módulos ES y el sondeo de varias pestañas.
    request_queue_size = 128


class DevHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_request(self, code="-", size="-"):
        if self.path != REVISION_URL:
            super().log_request(code, size)

    def send_head(self):
        for header in ("If-Modified-Since", "If-None-Match"):
            del self.headers[header]
        if urlsplit(self.path).path == REVISION_URL:
            return self.send_content(revision().encode(), "text/plain")

        file = Path(self.translate_path(self.path))
        if self.path.split("?", 1)[0].endswith("/") and file.is_dir():
            file /= "index.html"
        if file.suffix.lower() == ".html" and file.is_file():
            current = revision()
            html = file.read_text(encoding="utf-8")
            script = RELOAD_SCRIPT.replace("__REVISION__", current)
            before, body, after = html.rpartition("</body>")
            html = before + script + body + after if body else html + script
            return self.send_content(html.encode("utf-8"), "text/html; charset=utf-8")
        return super().send_head()

    def send_content(self, data, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        return io.BytesIO(data)


if __name__ == "__main__":
    handler = partial(DevHandler, directory=ROOT)
    with DevServer(("127.0.0.1", 3000), handler) as server:
        print("MetroEdu en http://127.0.0.1:3000/ (recarga automática)", flush=True)
        server.serve_forever()
