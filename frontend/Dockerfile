FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
# npm install (not ci): the lockfile is generated on macOS and misses
# Linux-only optional deps (npm optional-deps lockfile bug)
RUN npm install --no-audit --no-fund

COPY . .

EXPOSE 3000
CMD ["npm", "run", "dev"]
