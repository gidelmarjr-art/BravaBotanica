import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Duas páginas: a inicial e a de sabores, em /sabores/.
  build: { rolldownOptions: { input: ["index.html", "sabores/index.html"] } },
});
