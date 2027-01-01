#!/usr/bin/env bash
# Adds a project to the blog, or updates it, and pushes the blog with `pm push`.
# Installed as the submodule's folder name (e.g. ~/.local/bin/<name>).
set -euo pipefail

NAME="$(basename "$0")"

# Where this script's resources live: installed share dir, or ../res when run from the repo.
SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
if [[ -d "$SCRIPT_DIR/../share/$NAME" ]]; then
    RES_DIR="$SCRIPT_DIR/../share/$NAME"
else
    RES_DIR="$SCRIPT_DIR/../res"
fi
export RES_DIR

BLOG_DIR="$HOME/Projects/blog"
BLOG_REMOTE="${BLOG_REMOTE:-http://homelab:3000/main/blog.git}"

die()   { printf '%s: %s\n' "$NAME" "$*" >&2; exit 1; }
usage() {
    cat <<USAGE
usage: $NAME [-h] [project-dir]

Add the project in project-dir (default: the current directory) to the blog,
or update it, then push the blog with 'pm push'.

environment:
    BLOG_REMOTE    cloned if $BLOG_DIR is missing
                   (now: $BLOG_REMOTE)
USAGE
}

# ---- input ----

# ask <variable> <prompt> <default> <regex>: repeat until the answer matches
ask() {
    local -n answer=$1
    local hint=""
    [[ -n "$3" ]] && hint=" [$3]"
    while true; do
        read -r -p "$2$hint: " answer || die "cancelled"
        answer="${answer:-$3}"
        [[ "$answer" =~ $4 ]] && return
        echo "  invalid value" >&2
    done
}

check_project() {
    local cmd top
    for cmd in git python3 pm tar xz; do
        command -v "$cmd" >/dev/null || die "$cmd is not installed"
    done
    [[ -d "$1" ]] || die "$1 is not a directory"
    top="$(git -C "$1" rev-parse --show-toplevel 2>/dev/null)" || die "$1 is not a git repository"
    [[ "$top" -ef "$1" ]] || die "$1 is inside a repository, not the top of it ($top)"
    git -C "$1" rev-parse --verify -q HEAD >/dev/null || die "$1 has no commits yet"
    [[ -f "$1/README.md" ]] || die "$1 has no README.md"
}

# ---- blog ----

sync_blog() {
    if [[ -d "$BLOG_DIR" ]]; then
        git -C "$BLOG_DIR" pull --ff-only || die "could not update $BLOG_DIR, fix it and run again"
    else
        mkdir -p "$(dirname "$BLOG_DIR")"
        git clone "$BLOG_REMOTE" "$BLOG_DIR" || die "could not clone $BLOG_REMOTE"
    fi
    [[ -f "$BLOG_DIR/public/projects.json" ]] || die "$BLOG_DIR/public/projects.json is missing"
}

# get_field <title> <key>: the current value in projects.json, empty if there is none
get_field() {
    python3 -I - "$BLOG_DIR/public/projects.json" "$1" "$2" <<'PY'
import json, sys

path, title, key = sys.argv[1:]
with open(path, encoding="utf-8") as f:
    for project in json.load(f):
        if project["title"] == title:
            print(project.get(key, ""))
            break
PY
}

# save_entry <title> <description> <language> <progress> <aiUsage> <started> <finished> <source>
save_entry() {
    python3 -I - "$BLOG_DIR/public/projects.json" "$@" <<'PY'
import json, os, sys

path, title, description, language, progress, ai, started, finished, source = sys.argv[1:]
with open(path, encoding="utf-8") as f:
    projects = json.load(f)

entry = next((p for p in projects if p["title"] == title), None)
if entry is None:
    entry = {}
    projects.append(entry)

entry.update(title=title, description=description, language=language,
             progress=progress, aiUsage=float(ai), started=started)
if finished:
    entry["finished"] = finished
else:
    entry.pop("finished", None)
entry.pop("source", None)  # keeps source last
entry["source"] = source

# Write to a temporary file first so a failure cannot truncate the list
with open(path + ".tmp", "w", encoding="utf-8") as f:
    json.dump(projects, f, indent=4, ensure_ascii=False)
    f.write("\n")
os.replace(path + ".tmp", path)
PY
}

# ---- publish ----

publish() {
    local project="$1"
    check_project "$project"
    project="$(cd "$project" && pwd)"
    sync_blog

    local title description language progress ai started finished="" source
    ask title "Title" "$(basename "$project")" '^[A-Za-z0-9_-][A-Za-z0-9._-]*$'

    local old_finished old_source
    old_finished="$(get_field "$title" finished)"
    old_source="$(get_field "$title" source)"
    [[ -n "$(get_field "$title" title)" ]] && echo "Updating $title (Enter keeps the old value)"

    ask description "Description" "$(get_field "$title" description)" '[^[:space:]]'
    ask language "Languages (comma separated)" "$(get_field "$title" language)" '[^[:space:]]'
    ask progress "Progress (planned/active/paused/done)" "$(get_field "$title" progress)" \
        '^(planned|active|paused|done)$'
    ask ai "AI usage (0 = none, 1 = all)" "$(get_field "$title" aiUsage)" \
        '^(0(\.[0-9]+)?|\.[0-9]+|1(\.0+)?)$'
    if [[ "$progress" == done ]]; then
        ask finished "Finished (YYYY-MM-DD)" "${old_finished:-$(date +%F)}" \
            '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    fi
    ask source "Source (none, download, or a URL)" "$old_source" \
        '^([Nn]one|[Dd]ownload|https?://[^[:space:]]+)$'
    case "$source" in
        [Nn]one)     source="none" ;;
        [Dd]ownload) source="Download" ;;
    esac

    started="$(git -C "$project" log --format=%as | tail -n 1)"

    local dest="$BLOG_DIR/public/projects/$title"
    mkdir -p "$dest"
    cp "$project/README.md" "$dest/desc.md"

    if [[ "$source" == Download ]]; then
        if [[ -n "$(git -C "$project" status --porcelain)" ]]; then
            echo "Note: uncommitted changes are not included in the download"
        fi
        git -C "$project" archive --format=tar --prefix="$title/" HEAD | xz >"$dest/download.tar.xz"
    else
        rm -f "$dest/download.tar.xz"
    fi

    save_entry "$title" "$description" "$language" "$progress" "$ai" "$started" "$finished" "$source"

    if [[ -z "$(git -C "$BLOG_DIR" status --porcelain)" ]]; then
        echo "Nothing changed, nothing to push"
    else
        (cd "$BLOG_DIR" && pm push)
    fi
}

main() {
    while getopts ":h" opt; do
        case $opt in
            h) usage; exit 0 ;;
            *) usage >&2; exit 2 ;;
        esac
    done
    shift $((OPTIND - 1))

    [[ $# -le 1 ]] || { usage >&2; exit 2; }
    publish "${1:-.}"
}

main "$@"
