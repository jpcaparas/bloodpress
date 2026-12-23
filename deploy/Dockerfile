FROM ubuntu:24.04 AS build
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      ca-certificates clang curl git libc6-dev make && rm -rf /var/lib/apt/lists/*
USER ubuntu
WORKDIR /home/ubuntu
# An optional temporary CA bundle supports private build networks.
RUN --mount=type=secret,id=build_ca,target=/etc/ssl/certs/ca-certificates.crt,mode=0444 \
    curl -fsSLo install-blood.sh https://raw.githubusercontent.com/anomalyco/blood/v0.0.19/tools/install/install.sh \
 && echo '2e2c0e901fda87443130bc45e69678974c581a466e645b441b3dc0d0dfe44ab8  install-blood.sh' | sha256sum -c - \
 && sh install-blood.sh --version 0.0.19
COPY --chown=ubuntu:ubuntu Makefile package.blood package.lock workspace.blood ./
COPY --chown=ubuntu:ubuntu vendor/ vendor/
COPY --chown=ubuntu:ubuntu parity/ parity/
RUN --mount=type=secret,id=build_ca,target=/etc/ssl/certs/ca-certificates.crt,mode=0444 make deps
COPY --chown=ubuntu:ubuntu src/ src/
RUN make build

FROM ubuntu:24.04
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      ca-certificates curl && rm -rf /var/lib/apt/lists/* \
 && groupadd --gid 10001 bloodpress \
 && useradd --no-create-home --uid 10001 --gid 10001 --home-dir /var/lib/bloodpress --shell /usr/sbin/nologin bloodpress \
 && install -d -m 0700 -o bloodpress -g bloodpress /var/lib/bloodpress
COPY --from=build /home/ubuntu/bin/bloodpress /usr/local/bin/bloodpress
COPY assets/ /usr/local/assets/
COPY LICENSE NOTICE.md /usr/local/share/doc/bloodpress/
COPY vendor/blood/ /usr/local/share/doc/bloodpress/vendor/blood/
COPY vendor/http/LICENSE /usr/local/share/doc/bloodpress/vendor/http/LICENSE
ENV BP_HOST=0.0.0.0 BP_PORT=8080
WORKDIR /var/lib/bloodpress
VOLUME ["/var/lib/bloodpress"]
EXPOSE 8080
USER 10001:10001
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=20s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -fsS --max-time 4 "http://127.0.0.1:${BP_PORT}/healthz" >/dev/null || exit 1
ENTRYPOINT ["/usr/local/bin/bloodpress"]
CMD ["demo"]
