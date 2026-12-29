FROM node:24-bookworm-slim
WORKDIR /app/cloud
COPY cloud/package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY cloud/service.cjs cloud/web.cjs ./
COPY index.html manifest.webmanifest sw.js /app/
COPY scoring /app/scoring
COPY ui /app/ui
COPY content /app/content
USER node
CMD ["node","service.cjs"]
