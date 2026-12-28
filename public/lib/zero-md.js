// Registers <zero-md> with a dark theme for both Markdown and Mermaid diagrams
import ZeroMd, { LOADERS, STYLES } from "https://cdn.jsdelivr.net/npm/zero-md@3";

async function darkMermaid() {
    const mermaid = await LOADERS.mermaid();
    return {
        initialize: (options) => mermaid.initialize({ ...options, theme: "dark" }),
        render: (...args) => mermaid.render(...args),
    };
}

customElements.define(
    "zero-md",
    class extends ZeroMd {
        async load() {
            await super.load({ mermaid: darkMermaid });
            this.template = `${STYLES.preset("dark")}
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
