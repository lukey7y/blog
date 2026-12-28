# ---- service submodule ----
# make build         -> nothing to compile, just checks the unit file exists
# make install_user  -> ~/.config/systemd/user/   (then: systemctl --user daemon-reload)
# make install_root  -> /etc/systemd/system/       (needs sudo; then: systemctl daemon-reload)

UNITS     := $(wildcard *.service)
USER_UNIT ?= $(HOME)/.config/systemd/user
ROOT_UNIT ?= /etc/systemd/system

.PHONY: build install_user install_root clean check
build:
	python -m http.server 8000

install_user:
	@:
	
install_root:
	@:

clean:
	@:

check:
	@:
