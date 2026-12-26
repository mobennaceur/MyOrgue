// Construit l'application web dans web/dist : la même sert à Safari et à l'application iPhone.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."),
  web = join(root, "web"),
  out = join(web, "dist"),
  require = createRequire(join(web, "package.json")),
  esbuild = require("esbuild"),
  dev = process.argv.includes("--servir");
export async function build() {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "fonts"), { recursive: true });
  cpSync(join(web, "public"), out, { recursive: true });
  if (!existsSync(join(web, "public/orgue.wasm")))
    throw new Error(
      "web/public/orgue.wasm absent : lancez d’abord sh core/build.sh web",
    );
  for (const [a, b] of [
    [
      "@fontsource-variable/readex-pro/files/readex-pro-latin-wght-normal.woff2",
      "readex-latin.woff2",
    ],
    [
      "@fontsource-variable/readex-pro/files/readex-pro-arabic-wght-normal.woff2",
      "readex-arabic.woff2",
    ],
    [
      "@fontsource/reem-kufi/files/reem-kufi-arabic-600-normal.woff2",
      "reem-arabic.woff2",
    ],
    [
      "@fontsource/reem-kufi/files/reem-kufi-latin-600-normal.woff2",
      "reem-latin.woff2",
    ],
  ])
    cpSync(join(web, "node_modules", a), join(out, "fonts", b));
  const common = {
    bundle: true,
    minify: !dev,
    sourcemap: dev ? "inline" : false,
    target: ["es2022", "safari16"],
    logLevel: "warning",
    legalComments: "none",
    loader: { ".json": "json" },
  };
  await Promise.all([
    esbuild.build({
      ...common,
      entryPoints: [join(web, "src/ui/app.tsx")],
      outfile: join(out, "app.js"),
      format: "esm",
      jsx: "automatic",
      jsxImportSource: "preact",
    }),
    esbuild.build({
      ...common,
      entryPoints: [join(web, "src/engine/worklet.ts")],
      outfile: join(out, "worklet.js"),
      format: "iife",
    }),
    esbuild.build({
      ...common,
      entryPoints: [join(web, "src/engine/worker.ts")],
      outfile: join(out, "worker.js"),
      format: "iife",
    }),
    esbuild.build({
      ...common,
      entryPoints: [join(web, "src/ui/app.css")],
      outfile: join(out, "app.css"),
      external: ["fonts/*"],
    }),
  ]);
  cpSync(join(web, "src/index.html"), join(out, "index.html"));
  const walk = (d, p = "") =>
      readdirSync(join(d, p)).flatMap((f) =>
        statSync(join(d, p, f)).isDirectory()
          ? walk(d, join(p, f))
          : [join(p, f)],
      ),
    files = walk(out),
    hash = (l) => {
      const h = createHash("sha256");
      for (const f of l) h.update(f).update(readFileSync(join(out, f)));
      return h.digest("hex").slice(0, 10);
    },
    bank = files.filter((f) => f.startsWith("bank")),
    shell = files.filter((f) => !f.startsWith("bank"));
  writeFileSync(
    join(out, "sw.js"),
    readFileSync(join(web, "src/sw.js"), "utf8")
      .replace("__VERSION__", hash(shell))
      .replace("__BANK__", hash(bank))
      .replace(
        "__FILES__",
        JSON.stringify(["./", ...shell.map((f) => f.replace(/\\/g, "/"))]),
      ),
  );
  const total = walk(out).reduce((s, f) => s + statSync(join(out, f)).size, 0);
  console.log(
    `web/dist : ${files.length + 1} fichiers, ${(total / 1e6).toFixed(1)} Mo, app.js ${(statSync(join(out, "app.js")).size / 1e3).toFixed(0)} Ko`,
  );
}
await build();
if (dev) {
  const T = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".wasm": "application/wasm",
    ".json": "application/json",
    ".webmanifest": "application/manifest+json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".woff2": "font/woff2",
  };
  createServer((q, r) => {
    const p = join(
      out,
      decodeURIComponent(new URL(q.url, "http://x").pathname).replace(
        /\/$/,
        "/index.html",
      ),
    );
    if (!p.startsWith(out) || !existsSync(p)) {
      r.writeHead(404);
      r.end();
      return;
    }
    r.writeHead(200, {
      "content-type": T[extname(p)] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    r.end(readFileSync(p));
  }).listen(+(process.env.PORT ?? 5180), () =>
    console.log("http://localhost:" + (process.env.PORT ?? 5180)),
  );
}
