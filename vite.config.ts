import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative paths, so the built site works under any address, such as /falcon-scan-academy/ on GitHub Pages.
export default defineConfig({ base: "./", plugins: [react()] });
