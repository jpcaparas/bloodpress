BLOOD ?= blood
export BLOOD_PKG_CACHE ?= $(HOME)/.blood/pkgs
.PHONY: build dev test check deps run
deps:
	$(BLOOD) pkg fetch
build: | bin
	$(BLOOD) build bloodpress.main -o bin/bloodpress
dev: | bin
	$(BLOOD) build --dev bloodpress.main -o bin/bloodpress
bin:
	mkdir -p bin
test:
	$(BLOOD) test
check:
	$(BLOOD) check
	$(BLOOD) lint
run: build
	bin/bloodpress serve
