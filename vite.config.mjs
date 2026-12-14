import tailwind from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
export default {
  base: "./",
  plugins: [tailwind(), viteSingleFile()],
  server: { proxy: { "/api": "http://localhost:5080" } },
};
