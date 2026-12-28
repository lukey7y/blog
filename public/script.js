const AI_LABELS = {
    none: "Not at all",
    some: "Some assistance",
    all: "All with AI",
};

const list = document.querySelector(".projects");
const dialog = document.querySelector("#project-dialog");

function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
}

function createCard(project) {
    const card = el("li", "", "card");

    const heading = el("h3");
    const button = el("button", project.title, "card-button");
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => openDialog(project));
    heading.append(button);

    card.append(
        heading,
        el("p", project.description),
        el("span", `[${project.progress}]`, `status ${project.progress}`),
    );
    return card;
}

// The folder under projects/ must have the same name as the project title
function projectPath(project, file) {
    return `projects/${encodeURIComponent(project.title)}/${file}`;
}

function createDownloadButton(project) {
    const url = projectPath(project, "download.tar.xz");
    const button = el("button", "[checking download]", "download-button");
    button.type = "button";
    button.disabled = true;
    button.addEventListener("click", () => {
        const link = el("a");
        link.href = url;
        link.download = "";
        link.click();
    });

    const unavailable = () => {
        button.textContent = "[download not available]";
    };
    // HEAD checks that the file exists without downloading it
    fetch(url, { method: "HEAD" }).then((response) => {
        if (!response.ok) return unavailable();
        button.textContent = "[download]";
        button.disabled = false;
    }, unavailable);

    return button;
}

function openDialog(project) {
    const title = el("h2", project.title);
    title.id = "dialog-title";

    const details = el("dl");
    details.append(
        el("dt", "Language"),
        el("dd", project.language),
        el("dt", "Progress"),
        el("dd", project.progress, project.progress),
        el("dt", "AI usage"),
        el("dd", AI_LABELS[project.aiUsage] ?? project.aiUsage),
    );

    const close = el("button", "[close]", "close-button");
    close.type = "button";
    close.addEventListener("click", () => dialog.close());

    const markdown = el("zero-md");
    markdown.setAttribute("src", projectPath(project, "desc.md"));
    // Shown if the Markdown file is missing
    const fallback = el("script", "No description yet.");
    fallback.type = "text/markdown";
    markdown.append(fallback);

    const description = el("div", "", "long-description");
    description.append(markdown);

    const actions = el("div", "", "dialog-actions");
    actions.append(createDownloadButton(project), close);

    dialog.replaceChildren(title, details, description, actions);
    dialog.showModal();
}

async function loadProjects() {
    try {
        const response = await fetch("projects.json");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const projects = await response.json();
        list.replaceChildren(...projects.map(createCard));
    } catch (error) {
        console.error(error);
        list.replaceChildren(el("li", "Could not load projects."));
    }
}

loadProjects();
