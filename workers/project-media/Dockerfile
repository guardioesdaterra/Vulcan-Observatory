# Use a current, patched build. Pin the approved base digest in the deployment.
FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
COPY sanitize.mjs /opt/media/sanitize.mjs
USER 65534:65534
ENTRYPOINT ["node", "/opt/media/sanitize.mjs", "encode"]
