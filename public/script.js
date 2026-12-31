const PROGRESS_LABELS = {
    planned: "Planned",
    active: "Active",
    paused: "Paused",
    done: "Done",
};

// Language name -> CSS class suffix
const LANGUAGE_CLASSES = {
    HTML: "html",
    CSS: "css",
    JS: "js",
    JavaScript: "js",
    C: "c",
    Python: "python",
    Rust: "rust",
    Shell: "shell", 
};

const list = document.querySelector(".projects");
const dialog = document.querySelector("#project-dialog");

function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
}

// Unknown values keep their raw text and the default gray
function createTag(value, label, className) {
    return el("span", `[${label ?? value}]`, label ? `tag ${className}` : "tag");
}

function progressTag({ progress }) {
    return createTag(progress, PROGRESS_LABELS[progress], `progress-${progress}`);
}

// aiUsage is a number from 0 (no AI) to 1 (all AI)
function aiTag({ aiUsage }) {
    const valid = typeof aiUsage === "number" && aiUsage >= 0 && aiUsage <= 1;
    const level = aiUsage === 0 ? "none" : aiUsage === 1 ? "all" : "some";
    return createTag(aiUsage, valid ? aiUsage : undefined, `ai-${level}`);
}

// language is a comma-separated string, with one tag for each entry
function languageTags({ language }) {
    return language.split(",").map((entry) => {
        const name = entry.trim();
        const key = LANGUAGE_CLASSES[name];
        return createTag(name, key && name, `lang-${key}`);
    });
}

// A <dd> holding one or more tags
function tagCell(...tags) {
    const cell = el("dd", "", "tags");
    cell.append(...tags);
    return cell;
}

function createCard(project) {
    const card = el("li", "", "card");

    const heading = el("h3");
    const link = el("a", project.title, "card-button");
    link.href = projectHash(project);
    link.setAttribute("aria-haspopup", "dialog");
    heading.append(link);

    card.append(
        heading,
        el("p", project.description),
        progressTag(project),
    );
    return card;
}

// The folder under projects/ must have the same name as the project title
function projectPath(project, file) {
    return `projects/${encodeURIComponent(project.title)}/${file}`;
}

// The URL fragment that links to a project's dialog
function projectHash(project) {
    return `#${encodeURIComponent(project.title)}`;
}

// Opens or closes the dialog to match the URL
function showProjectFromHash(projects) {
    const project = projects.find((p) => projectHash(p) === location.hash);
    if (project) openDialog(project);
    else if (dialog.open) dialog.close();
}

// Drop the fragment when the dialog is closed with the button or Esc
dialog.addEventListener("close", () => {
    // Already gone if the dialog was closed by going Back
    if (location.hash) history.pushState(null, "", location.pathname + location.search);
});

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

// source is "Download", a URL, or "none"
function createSourceControl({ title, source }) {
    if (source === "Download") return createDownloadButton({ title });
    if (/^https?:\/\//i.test(source)) {
        const link = el("a", "[source]", "source-link");
        link.href = source;
        return link;
    }
    return el("span", "[Source not available]", "source-unavailable");
}

function openDialog(project) {
    const title = el("h2", project.title);
    title.id = "dialog-title";

    const details = el("dl");
    details.append(
        el("dt", "Language"),
        tagCell(...languageTags(project)),
        el("dt", "Progress"),
        tagCell(progressTag(project)),
        el("dt", "AI usage"),
        tagCell(aiTag(project)),
        el("dt", "Started"),
        el("dd", project.started),
    );
    if (project.finished) {
        details.append(el("dt", "Finished"), el("dd", project.finished));
    }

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
    actions.append(createSourceControl(project), close);

    dialog.replaceChildren(title, details, description, actions);
    dialog.showModal();
}

async function loadProjects() {
    try {
        const response = await fetch("projects.json");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const projects = await response.json();
        list.replaceChildren(...projects.map(createCard));
        window.addEventListener("hashchange", () => showProjectFromHash(projects));
        showProjectFromHash(projects);
    } catch (error) {
        console.error(error);
        list.replaceChildren(el("li", "Could not load projects."));
    }
}

loadProjects();
