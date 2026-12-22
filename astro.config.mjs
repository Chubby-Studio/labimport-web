import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://labimport.app",
  trailingSlash: "always",
  build: { format: "directory" },
});
