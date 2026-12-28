# ---- project top level ----
# Runs the same target in every submodule (any subdirectory with a Makefile).
#   make build | install_user | install_root | clean | check
#   make build SUBDIRS=cli    -> only one submodule

SUBDIRS ?= $(patsubst %/Makefile,%,$(wildcard */Makefile))
TARGETS := build install_user install_root clean check

.PHONY: $(TARGETS)
$(TARGETS):
	@for d in $(SUBDIRS); do \
		echo "==> $@: $$d"; \
		$(MAKE) --no-print-directory -C $$d $@ || exit 1; \
	done
