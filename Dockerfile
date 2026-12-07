FROM node:20-alpine
WORKDIR /app
# Run as the image's built-in non-root user; it must own /app (next start writes .next/cache for ISR).
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci
COPY --chown=node:node . .
RUN npm run build && npm prune --omit=dev
EXPOSE 3000
CMD ["npm", "start"]
