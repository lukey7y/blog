// Builds the self-hosted libraries into public/lib/vendor/ (committed to git)
import { cp, rm } from "node:fs/promises";
import * as esbuild from "esbuild";

const out = "public/lib/vendor";

await rm(out, { recursive: true, force: true });

await esbuild.build({
    entryPoints: ["src/zero-md.js"],
    outdir: out,
    bundle: true,
    splitting: true,
    format: "esm",
    minify: true,
    chunkNames: "chunks/[name]-[hash]",
    legalComments: "eof",
});

for (const file of [
    "github-markdown-css/github-markdown-dark.css",
    "@highlightjs/cdn-assets/styles/github-dark.min.css",
    "katex/dist/katex.min.css",
    "katex/dist/fonts",
]) {
    await cp(`node_modules/${file}`, `${out}/${file.split("/").pop()}`, { recursive: true });
}
