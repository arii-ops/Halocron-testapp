export const DOCKERFILE_TEXT = `# ---- Stage 1: Build frontend + server bundle ----
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci || npm install

COPY . .
RUN npm run build

# ---- Stage 2: Production runtime ----
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/app/data

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server

# Persistent volume directory for saved campaign vault & dice history
RUN mkdir -p /app/data && chown -R node:node /app/data

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "dist-server/server.mjs"]`;

export const COMPOSE_TEXT = `services:
  holocron-foundry:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: holocron-foundry
    restart: unless-stopped
    ports:
      # Accessible on your Windows PC at http://localhost:3000
      # and over Tailscale at http://<your-tailscale-ip-or-magicdns>:3000
      # Tip: To restrict strictly to Tailscale, replace "3000:3000" with
      # "<your-tailscale-ipv4>:3000:3000" (e.g. "100.x.y.z:3000:3000")
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - DATA_DIR=/app/data
      - TZ=America/Los_Angeles
    volumes:
      # Persists your saved NPCs, loot, starships, encounters, and roll history
      - holocron_data:/app/data
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 10s

volumes:
  holocron_data:
    driver: local`;

export const DOCKERIGNORE_TEXT = `node_modules
dist
dist-server
data
.git
.gitignore
.env
.env.*
!.env.example
npm-debug.log*
.DS_Store
*.md`;
