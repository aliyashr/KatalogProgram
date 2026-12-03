# Image produksi: satu proses Node yang menyajikan situs (dist/), API (/api) dan file unggahan.

# ---- build -------------------------------------------------------------------
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npm run build

# ---- runtime -----------------------------------------------------------------
FROM node:22-bookworm-slim
ENV NODE_ENV=production \
    PORT=3000 \
    UPLOAD_DIR=/app/uploads
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
# Prisma client sudah ikut di bundle dist-server; tidak perlu `prisma generate` lagi.
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-server ./dist-server
RUN mkdir -p /app/uploads && chown node:node /app/uploads
USER node
EXPOSE 3000
# Terapkan migrasi database yang belum jalan, lalu mulai server.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist-server/server/index.js"]
