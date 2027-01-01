// Registers <zero-md> with a dark theme for both Markdown and Mermaid diagrams.
// Source for public/lib/vendor/zero-md.js: run `pnpm build` after changing it.
import ZeroMd, { STYLES } from "zero-md";

// Local replacements for zero-md's default CDN loaders
const loaders = {
    marked: async () => new (await import("marked")).Marked({ async: true }),
    markedBaseUrl: async () => (await import("marked-base-url")).baseUrl,
    markedHighlight: async () => (await import("marked-highlight")).markedHighlight,
    markedGfmHeadingId: async () => (await import("marked-gfm-heading-id")).gfmHeadingId,
    markedAlert: async () => (await import("marked-alert")).default,
    hljs: async () => (await import("@highlightjs/cdn-assets/es/highlight.min.js")).default,
    katex: async () => (await import("katex")).default,
    async mermaid() {
        const mermaid = (await import("mermaid")).default;
        return {
            initialize: (options) => mermaid.initialize({ ...options, theme: "dark" }),
            render: (...args) => mermaid.render(...args),
        };
    },
};

// The stylesheets are copied next to the built script
const stylesheet = (file) => `<link rel="stylesheet" href="${new URL(file, import.meta.url)}">`;

customElements.define(
    "zero-md",
    class extends ZeroMd {
        async load() {
            await super.load(loaders);
            this.template = `${STYLES.HOST}
                ${stylesheet("./github-markdown-dark.css")}
                ${stylesheet("./github-dark.min.css")}
                ${stylesheet("./katex.min.css")}
                <style>
                    .markdown-body {
                        background: transparent;
                        font-family: ui-monospace, "JetBrains Mono", "Fira Code", Menlo, Consolas, monospace;
                        font-size: 0.9rem;
                    }
                </style>`;
        }
    },
);
