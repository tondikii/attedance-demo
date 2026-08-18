FROM oven/bun:latest
WORKDIR /app
COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile || bun install
COPY . .
EXPOSE 3001
CMD ["bun", "src/index.ts"]
