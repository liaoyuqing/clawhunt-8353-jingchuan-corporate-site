import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 源码位于 03_reference_app 子目录；允许开发服务器读取仓库根目录下的 02_inputs 合成数据。
export default defineConfig({
  plugins: [react()],
  server: { fs: { allow: [".."] } },
  build: { outDir: "dist", emptyOutDir: true, sourcemap: false },
});
