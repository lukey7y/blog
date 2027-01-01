# ProjectManager

A project management system built from bash scripts, make, and git.

## Project layout

    project/
    ├── Makefile     runs build / install_user / install_root / clean in every submodule
    ├── README.md    basic overview
    ├── AGENTS.md    (planned) symbolic link
    ├── docs/        documentation
    ├── res/         resources: images, text files, default configs, anything that isn't code
    └── <submodule>/ the code, split into submodules, each made from a template

## Templates

Templates live in `res/templates`, which is its own git repo (a git submodule of this one).
Clone with `git clone --recurse-submodules`, or run `git submodule update --init` after cloning.

| template  | what it is                                                    |
|-----------|---------------------------------------------------------------|
| `main`    | the top level of a new project                                |
| `cli`     | C program                                                     |
| `library` | C static library (`src/test.c` builds a test program)         |
| `script`  | bash script (`src/main.sh` is installed under the folder name) |
| `service` | systemd unit files                                            |

Standard submodule layout (a template may differ):

- `src/` source code
- `res/` resources used only by this submodule
- `include/` headers other submodules need (usually only libraries)
- `Makefile` the build system (see below)
- `setup.sh` sets up the submodule; it is **not** copied into the project

## Make

Every submodule has the same commands, and the top-level Makefile runs them in each one:

| command             | C submodules                                | script submodules                      |
|---------------------|---------------------------------------------|----------------------------------------|
| `make build`        | `-Wall -Wextra -g`, into `build/debug`      | `bash -n` (+ `shellcheck` if installed) |
| `make check`        | `clang-tidy` with the submodule's `.clang-tidy`  | `bash -n` (+ `shellcheck` if installed) |
| `make install_user` | `-Wall -Wextra -Werror -O3`, to `~/.local`  | to `~/.local/bin`, `res/` to `~/.local/share/<name>` |
| `make install_root` | same flags, to `/usr/local` (use `sudo`)    | to `/usr/local/bin` (use `sudo`)        |
| `make clean`        | removes `build/`                            | removes `build/`                        |

- Run one submodule only: `make build SUBDIRS=pm`
- Change where things install: `make install_root ROOT_PREFIX=/usr` or `make install_user USER_PREFIX=...`

## pm

`pm/` is the ProjectManager tool itself, a bash script made from the `script` template.
Install it with `make install_user` (or `make -C pm install_user`).

Commands
    **git**
- pm push [new branch name] ( adds commits and push )
- pm pull [branch] ( pulls from repo )

    **project**
- pm new [name] ( creates new project )
- pm add [submoduleName] ( adds a submodule )
- pm install [root/user] (installes the program )
- pm test

- create a new project from the `main` template
- add a submodule to a project from a template (copy it in, then run its `setup.sh`)
- open a new terminal in a submodule / in the project
- build for test, then run
- build for test, then run in gdb
- launch the IDE
- ... to be added to

## Roadmap

- [x] design some basic submodule templates
- [x] set up make
- [x] move templates to their own repo
- [ ] write the `pm` script
- [ ] add to this list when reached here
