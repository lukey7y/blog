# ---- bash script submodule ----
# make build         -> syntax check (bash -n, + shellcheck if installed), copy to build/<name>
# make install_user  -> build, install to ~/.local/bin/<name>, res/ to ~/.local/share/<name>
# make install_root  -> build, install to $(ROOT_PREFIX)/bin (needs sudo)
# make check         -> bash -n, + shellcheck if installed
#
# Every src/*.sh is checked. src/main.sh is the entry point and is installed as $(NAME).

NAME        ?= $(notdir $(CURDIR))
USER_PREFIX ?= $(HOME)/.local
ROOT_PREFIX ?= /usr/local
MAIN        ?= src/main.sh
SRCS        := $(wildcard src/*.sh)
# Directories whose contents get installed to <prefix>/share/$(NAME)/<dir name>/
SHARE_DIRS  ?= $(wildcard res)

SHELLCHECK  := $(shell command -v shellcheck 2>/dev/null)

.PHONY: build install_user install_root clean check

build: build/$(NAME)

check:
	@for f in $(SRCS); do bash -n "$$f" || exit 1; done
	$(if $(SHELLCHECK),shellcheck $(SRCS),@echo "(shellcheck not installed, skipping lint)")

build/$(NAME): $(SRCS) | check
	mkdir -p build
	install -m 755 $(MAIN) $@

install_user: build
	@$(MAKE) --no-print-directory _install PREFIX="$(USER_PREFIX)"

install_root: build
	@$(MAKE) --no-print-directory _install PREFIX="$(ROOT_PREFIX)"

clean:
	rm -rf build

.PHONY: _install
_install:
	install -d "$(PREFIX)/bin"
	install -m 755 build/$(NAME) "$(PREFIX)/bin/$(NAME)"
	@for d in $(SHARE_DIRS); do \
		dest="$(PREFIX)/share/$(NAME)/$$(basename $$d)"; \
		echo "install $$d -> $$dest"; \
		rm -rf "$$dest"; install -d "$$dest"; \
		tar -C "$$d" --exclude=.git -cf - . | tar -C "$$dest" -xf -; \
	done
