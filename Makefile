export PATH := $(HOME)/.blood/bin:$(PATH)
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

.PHONY: parity runner
runner: | bin
	$(BLOOD) build --dev parity.main -o bin/parity
parity: runner
	bin/parity

.PHONY: site
site: deps
	$(MAKE) dev
	BP_WRITE=1 BP_SQLITE="$${BP_SQLITE:-data/site.sqlite}" bin/bloodpress install

.PHONY: demo
demo: deps
	$(MAKE) dev
	bin/bloodpress demo
