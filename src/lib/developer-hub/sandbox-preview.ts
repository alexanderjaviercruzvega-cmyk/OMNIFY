export interface SandboxLogMessage {
  source: "omnify-sandbox"
  runId: number
  level: "log" | "info" | "warn" | "error" | "done"
  args: string[]
  durationMs?: number
}

const CONSOLE_BRIDGE_SCRIPT = `
<script>
(function () {
  var runId = __RUN_ID__;
  var startTime = performance.now();
  function serialize(value) {
    if (value === null) return "null";
    if (value === undefined) return "undefined";
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    if (value instanceof Error) return value.name + ": " + value.message;
    try {
      return JSON.stringify(value, null, 2);
    } catch (e) {
      return String(value);
    }
  }
  function emit(level, args, durationMs) {
    window.parent.postMessage({
      source: "omnify-sandbox",
      runId: runId,
      level: level,
      args: args,
      durationMs: durationMs
    }, "*");
  }
  ["log", "info", "warn", "error"].forEach(function (method) {
    var original = console[method];
    console[method] = function () {
      var list = Array.prototype.slice.call(arguments).map(serialize);
      emit(method, list);
      if (original) original.apply(console, arguments);
    };
  });
  window.addEventListener("error", function (event) {
    emit("error", [event.message || "Error en tiempo de ejecución"]);
  });
  window.addEventListener("unhandledrejection", function (event) {
    emit("error", ["Promesa rechazada: " + serialize(event.reason)]);
  });
  window.__omnifyFinish = function () {
    emit("done", [], Math.round((performance.now() - startTime) * 10) / 10);
  };
})();
</script>
`

/** Construye un documento HTML aislado para previsualizar HTML y CSS en iframe sandbox. */
export function buildHtmlPreviewDoc(html: string, css = ""): string {
  const hasDocumentWrapper = /<!doctype|<html[\s>]/i.test(html)
  if (hasDocumentWrapper) {
    if (!css.trim()) return html
    if (/<\/head>/i.test(html)) {
      return html.replace(/<\/head>/i, `<style>${css}</style></head>`)
    }
    return `<style>${css}</style>${html}`
  }

  return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 20px;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: #e9ebf8;
        background: #0b0e20;
        line-height: 1.5;
      }
      ${css}
    </style>
  </head>
  <body>
    ${html}
  </body>
</html>`
}

/** Construye un entorno aislado para ejecutar JavaScript y capturar la consola. */
export function buildJsSandboxDoc(code: string, runId: number): string {
  const safeCode = code.replace(/<\/script>/gi, "<\\/script>")
  const bridge = CONSOLE_BRIDGE_SCRIPT.replace("__RUN_ID__", String(runId))

  return `<!DOCTYPE html>
<html lang="es">
  <head><meta charset="utf-8" /></head>
  <body>
    ${bridge}
    <script>
      (async function () {
        try {
          ${safeCode}
        } catch (err) {
          console.error(err);
        } finally {
          if (window.__omnifyFinish) window.__omnifyFinish();
        }
      })();
    </script>
  </body>
</html>`
}
