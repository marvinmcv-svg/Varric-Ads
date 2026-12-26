import { defineConfig } from "vite";
// Render server: no HMR and no watcher, so editing a film never reloads a render in progress.
export default defineConfig({ root: new URL("..", import.meta.url).pathname, server: { port: 5199, hmr: false, watch: null } });
