# 第三方开源依赖许可清单（THIRD-PARTY）

- 生成方式：`python tools/build_third_party.py`（读取 `03_reference_app/package-lock.json`）。
- 依赖总数（lockfile 条目）：151（runtime 3 / dev 8 / transitive 140）。
- 许可分布：Apache-2.0 × 4、BSD-3-Clause × 1、CC-BY-4.0 × 1、ISC × 6、MIT × 139。
- 直接运行依赖（react、react-dom、react-router-dom）与直接开发依赖（@types/*、@vitejs/plugin-react、playwright-core、typescript、vite、vitest）全部为 MIT 或 Apache-2.0。
- 传递依赖另含 ISC（picocolors、semver、lru-cache、yallist、electron-to-chromium、siginfo）与 CC-BY-4.0（仅 caniuse-lite 的浏览器兼容数据），均为允许商用、修改与再分发的宽松许可；未使用任何 GPL/AGPL/专有依赖。
- `playwright-core` 采用 Apache-2.0；其下载的 Chromium 浏览器二进制遵循 Playwright 随附的 Chromium 许可与 BSD 风格 Chromium 许可（只用于本地测试，不随仓库分发）；新机器执行 `npx playwright-core install chromium` 获取。
- 以上依赖仅用于构建/测试参考成品；最终生产包为静态文件，运行时无需 Node 服务。

| 包 | 版本 | 许可 | 类型 | 可选平台包 |
| --- | --- | --- | --- | --- |
| @babel/code-frame | 7.29.20 | MIT | transitive |  |
| @babel/compat-data | 7.29.17 | MIT | transitive |  |
| @babel/core | 7.29.21 | MIT | transitive |  |
| @babel/generator | 7.29.21 | MIT | transitive |  |
| @babel/helper-compilation-targets | 7.29.17 | MIT | transitive |  |
| @babel/helper-globals | 7.29.17 | MIT | transitive |  |
| @babel/helper-module-imports | 7.29.17 | MIT | transitive |  |
| @babel/helper-module-transforms | 7.29.20 | MIT | transitive |  |
| @babel/helper-plugin-utils | 7.29.17 | MIT | transitive |  |
| @babel/helper-string-parser | 7.29.20 | MIT | transitive |  |
| @babel/helper-validator-identifier | 7.29.20 | MIT | transitive |  |
| @babel/helper-validator-option | 7.29.17 | MIT | transitive |  |
| @babel/helpers | 7.29.20 | MIT | transitive |  |
| @babel/parser | 7.29.21 | MIT | transitive |  |
| @babel/plugin-transform-react-jsx-self | 7.29.7 | MIT | transitive |  |
| @babel/plugin-transform-react-jsx-source | 7.29.7 | MIT | transitive |  |
| @babel/template | 7.29.17 | MIT | transitive |  |
| @babel/traverse | 7.29.20 | MIT | transitive |  |
| @babel/types | 7.29.20 | MIT | transitive |  |
| @esbuild/aix-ppc64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/android-arm | 0.21.5 | MIT | transitive | yes |
| @esbuild/android-arm64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/android-x64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/darwin-arm64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/darwin-x64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/freebsd-arm64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/freebsd-x64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-arm | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-arm64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-ia32 | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-loong64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-mips64el | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-ppc64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-riscv64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-s390x | 0.21.5 | MIT | transitive | yes |
| @esbuild/linux-x64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/netbsd-x64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/openbsd-x64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/sunos-x64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/win32-arm64 | 0.21.5 | MIT | transitive | yes |
| @esbuild/win32-ia32 | 0.21.5 | MIT | transitive | yes |
| @esbuild/win32-x64 | 0.21.5 | MIT | transitive | yes |
| @jridgewell/gen-mapping | 0.3.13 | MIT | transitive |  |
| @jridgewell/remapping | 2.3.5 | MIT | transitive |  |
| @jridgewell/resolve-uri | 3.1.3 | MIT | transitive |  |
| @jridgewell/sourcemap-codec | 1.6.0 | MIT | transitive |  |
| @jridgewell/trace-mapping | 0.3.31 | MIT | transitive |  |
| @remix-run/router | 1.23.4 | MIT | transitive |  |
| @rolldown/pluginutils | 1.0.0-beta.27 | MIT | transitive |  |
| @rollup/rollup-android-arm-eabi | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-android-arm64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-android-x64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-darwin-arm64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-darwin-x64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-freebsd-arm64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-freebsd-x64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-arm-gnueabihf | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-arm-musleabihf | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-arm64-gnu | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-arm64-musl | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-loong64-gnu | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-loong64-musl | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-ppc64-gnu | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-ppc64-musl | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-riscv64-gnu | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-riscv64-musl | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-s390x-gnu | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-x64-gnu | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-linux-x64-musl | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-openbsd-x64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-openharmony-arm64 | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-win32-arm64-msvc | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-win32-ia32-msvc | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-win32-x64-gnu | 4.71.1 | MIT | transitive | yes |
| @rollup/rollup-win32-x64-msvc | 4.71.1 | MIT | transitive | yes |
| @types/babel__core | 7.20.5 | MIT | transitive |  |
| @types/babel__generator | 7.27.1 | MIT | transitive |  |
| @types/babel__template | 7.4.4 | MIT | transitive |  |
| @types/babel__traverse | 7.28.0 | MIT | transitive |  |
| @types/estree | 1.0.11 | MIT | transitive |  |
| @types/node | 22.20.8 | MIT | dev |  |
| @types/prop-types | 15.7.15 | MIT | transitive |  |
| @types/react | 18.3.33 | MIT | dev |  |
| @types/react-dom | 18.3.7 | MIT | dev |  |
| @vitejs/plugin-react | 4.7.0 | MIT | dev |  |
| @vitest/expect | 2.1.9 | MIT | transitive |  |
| @vitest/mocker | 2.1.9 | MIT | transitive |  |
| @vitest/pretty-format | 2.1.9 | MIT | transitive |  |
| @vitest/runner | 2.1.9 | MIT | transitive |  |
| @vitest/snapshot | 2.1.9 | MIT | transitive |  |
| @vitest/spy | 2.1.9 | MIT | transitive |  |
| @vitest/utils | 2.1.9 | MIT | transitive |  |
| assertion-error | 2.0.1 | MIT | transitive |  |
| baseline-browser-mapping | 2.11.46 | Apache-2.0 | transitive |  |
| browserslist | 4.30.0 | MIT | transitive |  |
| cac | 6.7.14 | MIT | transitive |  |
| caniuse-lite | 1.0.30001835 | CC-BY-4.0 | transitive |  |
| chai | 5.3.3 | MIT | transitive |  |
| check-error | 2.1.3 | MIT | transitive |  |
| convert-source-map | 2.0.0 | MIT | transitive |  |
| csstype | 3.2.4 | MIT | transitive |  |
| debug | 4.4.3 | MIT | transitive |  |
| deep-eql | 5.0.2 | MIT | transitive |  |
| electron-to-chromium | 1.5.515 | ISC | transitive |  |
| es-module-lexer | 1.7.0 | MIT | transitive |  |
| esbuild | 0.21.5 | MIT | transitive |  |
| escalade | 3.2.0 | MIT | transitive |  |
| estree-walker | 3.0.3 | MIT | transitive |  |
| expect-type | 1.4.0 | Apache-2.0 | transitive |  |
| fsevents | 2.3.3 | MIT | transitive | yes |
| gensync | 1.0.0-beta.2 | MIT | transitive |  |
| js-tokens | 4.0.0 | MIT | transitive |  |
| jsesc | 3.1.0 | MIT | transitive |  |
| json5 | 2.2.3 | MIT | transitive |  |
| loose-envify | 1.4.0 | MIT | transitive |  |
| loupe | 3.2.1 | MIT | transitive |  |
| lru-cache | 5.1.1 | ISC | transitive |  |
| magic-string | 0.30.21 | MIT | transitive |  |
| ms | 2.1.3 | MIT | transitive |  |
| nanoid | 3.3.20 | MIT | transitive |  |
| node-releases | 2.0.71 | MIT | transitive |  |
| pathe | 1.1.2 | MIT | transitive |  |
| pathval | 2.0.1 | MIT | transitive |  |
| picocolors | 1.1.1 | ISC | transitive |  |
| playwright-core | 1.66.0 | Apache-2.0 | dev |  |
| postcss | 8.5.35 | MIT | transitive |  |
| react | 18.3.1 | MIT | runtime |  |
| react-dom | 18.3.1 | MIT | runtime |  |
| react-refresh | 0.17.0 | MIT | transitive |  |
| react-router | 6.30.6 | MIT | transitive |  |
| react-router-dom | 6.30.6 | MIT | runtime |  |
| rollup | 4.71.1 | MIT | transitive |  |
| scheduler | 0.23.2 | MIT | transitive |  |
| semver | 6.3.2 | ISC | transitive |  |
| siginfo | 2.0.0 | ISC | transitive |  |
| source-map-js | 1.3.0 | BSD-3-Clause | transitive |  |
| stackback | 0.0.2 | MIT | transitive |  |
| std-env | 3.10.0 | MIT | transitive |  |
| tinybench | 2.9.0 | MIT | transitive |  |
| tinyexec | 0.3.2 | MIT | transitive |  |
| tinypool | 1.1.1 | MIT | transitive |  |
| tinyrainbow | 1.2.0 | MIT | transitive |  |
| tinyspy | 3.0.2 | MIT | transitive |  |
| typescript | 5.9.3 | Apache-2.0 | dev |  |
| undici-types | 6.21.0 | MIT | transitive |  |
| update-browserslist-db | 1.4.1 | MIT | transitive |  |
| vite | 5.4.21 | MIT | dev |  |
| vite-node | 2.1.9 | MIT | transitive |  |
| vitest | 2.1.9 | MIT | dev |  |
| why-is-node-running | 2.3.0 | MIT | transitive |  |
| yallist | 3.1.1 | ISC | transitive |  |
