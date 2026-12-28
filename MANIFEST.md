# MANIFEST · 霁川精密传动企业官网题包

- 生成命令：`python tools/make_manifest.py`（排除 `.git`、`node_modules`、`dist`、测试产物目录、MANIFEST.md 自身与运行期日志）。
- 运行期日志不纳入哈希清单（在干净 clone 复跑会出现时间戳差异）：`verification/unit-test.log`、`e2e-test.log`、`e2e-summary.json`、`audit.log`、`oracle.log`、`negative-checks.log`、`cold-start.log`、`package-check.log`、`checks/ui-states.log`、`checks/capture.log`；它们的必需标记由 `tools/check_package.py` 校验。截图 `verification/shots/*.png` 已纳入清单。
- 生成时间（UTC）：2026-12-28T22:50:00Z
- 文件总数：135；总字节数：3673690。
- 下列每个分组都给出文件数、字节数与分组聚合 SHA-256（按 `sha256  bytes  path` 行排序后再次 sha256）。

## 目录分组统计

| 分组 | 路径 | 说明 | 文件数 | 字节数 | 聚合 SHA-256 |
| --- | --- | --- | ---: | ---: | --- |
| 01_brief | `01_brief/` | 原始需求 | 6 | 29419 | `69dfebb48116006ed99e042dda0b3939fa67835ac41f82a562d15545441358d1` |
| 02_inputs | `02_inputs/` | 输入素材 | 26 | 922360 | `3d47a0b12a540652e84db354564b839e3ba5be21c7dd953e14329f1124cda8af` |
| 03_reference_app | `03_reference_app/` | 参考成品 | 54 | 325450 | `33563fdf0c03c960d02110428f952b934851325ca95e1a61d70574bac35ca520` |
| 04_rubric | `04_rubric/` | 验收 rubric | 7 | 76408 | `f4b2f98feb02e91ac720016584a5987faf146bd31976af7f755ed14c96b96d21` |
| 05_sources | `05_sources/` | 来源与授权 | 4 | 120159 | `a4388d83623da84f52232e46ca68233934300c27e4d5a952ed0c87fc5e06bb77` |
| verification | `verification/` | 验证证据 | 23 | 2106043 | `56b9fe15a45717758e566142173578d82111428f3cfd96599b236331c184f314` |
| tools | `tools/` | 复现工具 | 10 | 78109 | `a1c6bfd907a0e57760f55409db5860af16bf009fd781a9edbb9ea729789c91b6` |
| 根文件 | `/` | 说明、许可证与运行入口 | 5 | 15742 | — |

## 四部分入口与自检

- 原始需求：`01_brief/final-brief.md`、`01_brief/round-01-brand-site.md`、`round-02-selection-compare.md`、`round-03-inquiry-a11y.md`、`acceptance-map.md`、`topic-uniqueness.md`。
- 输入素材：`02_inputs/products.json`、`scenarios.json`、`copy.json`、`design_tokens.json`、`component-interaction.md`、`generate_catalog.py`、`brand/*.svg`、`mockups/*.svg|*.png`。
- 参考成品：`03_reference_app/`（React 18 + TypeScript + Vite；README 给全部命令）。
- 验收 rubric：`04_rubric/rubric.yaml`（24 条 PASS/FAIL）、`score_sheet.csv`、`score_sheet-sample.csv`、`oracle.py`、`expected_metrics.json`、`scoring-example.md`、`negative-checks.md`。
- 运行自检：`python tools/check_package.py` → `PACKAGE_OK`（校验本清单全部哈希、四部分存在性、rubric 结构、来源表与证据日志）。

## 逐文件哈希（`sha256  字节数  相对路径`）

```manifest
dc53dbd5fec3a1deb0d268868d53765c3b63e93e29ee3129e3fc997b27f465fd  114  .gitattributes
c0803dab9b6b5e85c8a27d35a5af92c5f4a890a67a5903ee7caf47b8ad924b18  127  .gitignore
82adc93e4c6348c44b1d08a473ff3b3d31916dca4dfaa00362ea9ae7e28e97de  11562  01_brief/acceptance-map.md
cc15bf40b4e074553116e9980ee4c780304987898bb6925c459d51f3d02de857  4980  01_brief/final-brief.md
56f5960d40d817dde37c97bfd06422fffbcd4bb05b33e408eacaf80fd2004faa  2655  01_brief/round-01-brand-site.md
da4d52aad9ad5b36436f8a62be2d12d3ea3835dfff644d20b322da2f8a10c986  4402  01_brief/round-02-selection-compare.md
4115e0427d9e62af001f6e6dda2b7d0737b9c9c076358076ef870f30c9095d59  4259  01_brief/round-03-inquiry-a11y.md
1c14ed864b49c82b7a163fbd1c7dbdcc21131b7f0952a053ef2872455a51d02e  1561  01_brief/topic-uniqueness.md
6a8d591bc609c1b89d2349d3db29e3e1147b147dfcf5fc4f53f525b75eb7b8d3  6166  02_inputs/brand/color-swatches.svg
62475edb1fbc7cf8dce8a3f586acc4a36575ebb66afd76aee17d08a0af1fd8a6  4155  02_inputs/brand/icon-set.svg
3e3c965f033bbd35c283fd6f92be5896ec70c6c472aafe53132699ab22965d2a  982  02_inputs/brand/logo-lockup.svg
a026555ed9b8916e81ce9a03d6b8cb16526cd4dc1cb952011b00c27bbba7f619  684  02_inputs/brand/logo-mark.svg
6424b6accee766d8064a6c2ea617b61e0edef00ee6483f0f67f28e5c27a27113  13341  02_inputs/component-interaction.md
dad456fab8f479d5c851fca8aed9efd9338393681ba0fe2001f3c508d23ec573  13572  02_inputs/copy.json
787a01ac5a75b5e16f054b53b44f30c56c4b3da0a9be5023e015b4f96cecc571  3595  02_inputs/design_tokens.json
53dbe683819c2ce5f7a78552d0bd66c91b1a7824c15cadda25343a6712f3213d  22124  02_inputs/generate_catalog.py
b045e48ca4de7e5ddf350f9160162b1a7b2a4f08f54a3ace54037e71720f6a84  79170  02_inputs/mockups/compare-desktop.png
7efb5bf8556e88b255494da9ee84e853c3d63041944bc56add28b4afaca9c074  17783  02_inputs/mockups/compare-desktop.svg
968aabdb550758ddf49f3ee6d8442e0b5ff193a9d917e9dc662b9c3391aa229d  146415  02_inputs/mockups/design-board.png
48195dbdef6d4344baad88d59e4f1260c903edd5c80a0b9cac1f0f692ad1067d  16832  02_inputs/mockups/design-board.svg
3f1332fa1445b05de5ac7177e9a7f7ff9564422db13e9c881827e2fd9b0206e4  113301  02_inputs/mockups/home-desktop.png
1b79066fd0398787808ee921e1388dd9c94d21ad0bf0da21c82eeee983a811c8  14806  02_inputs/mockups/home-desktop.svg
3773750bcaaa6d0b71966f060b302663bdb94e6960ab63ed54131810122bdcb5  84815  02_inputs/mockups/inquiry-desktop.png
8f6219bcda8e06312f9a2a2ad7c0a9d88d8c91e60f95aef350173e4225838f04  13349  02_inputs/mockups/inquiry-desktop.svg
2278143eba8914fbcc673752eecb577140b6241542cbf6564709d6974d79b02f  49785  02_inputs/mockups/mobile-home.png
ce853323af10ca706f36467a0c6f150b8f1f27dc2843b528374f85a73e6ae3a1  7059  02_inputs/mockups/mobile-home.svg
f2601767829f1caeb6db0cbe0b21d4ebdfd5f05675079c1b2cd82bd096d913e6  35633  02_inputs/mockups/mobile-selector.png
f72e44bf831c835699becead0f7ffb3fb74660bd260a9683b9e8ed5dbd2b8dfd  6600  02_inputs/mockups/mobile-selector.svg
195a41b5895e64547bad64a8fb40fc3bb5f16f94206989fa414235f6fdb87904  105247  02_inputs/mockups/products-desktop.png
3486c510aacba4e93f458904f7ae18ed7a01ba516b17b73de0aab066cdf5af9d  28173  02_inputs/mockups/products-desktop.svg
2d86dce165ba51d9704fdf8f51f26f77e38f94531f2a63ffd6c4c58836aa2f84  91802  02_inputs/mockups/selector-desktop.png
9d5e25fe37c9885800128c8885080988d6538d6ef3f8fb0162f51d3deffa0351  15600  02_inputs/mockups/selector-desktop.svg
6317de9fc84a73e9ddcfe693bcbb927d4e9ff4d6f986e50dedc36a250d8530df  25635  02_inputs/products.json
afa92ed374c025f4d6f4da20311b935c1e53ea24d2864a7fadf040068cc1784f  5736  02_inputs/scenarios.json
b43a07edecc443bb12b9611cd80e76445c049cdf8a7d90386e546b675512c5eb  81  03_reference_app/.gitignore
a8bae434ae44517feca5f2a223e8119092734645f64904a58a9bdb40948ecce1  700  03_reference_app/index.html
106d5598328da17241b0d6958d8087490ae469011041ac9cb96f4bfb946f2e81  76356  03_reference_app/package-lock.json
0503d319b9efa05983ac7962ab107102e63a2795c18deecb1659d6214f52a189  1460  03_reference_app/package.json
55639f00721886ab72c1d6b1304dc043e203abb501ac470c9c2ce040eb4c0a83  429  03_reference_app/public/favicon.svg
d4cf1e5b586efdfe0a456fb753c0b24e3cd1661b2932ea29dafe0a814d3793c7  8651  03_reference_app/README.md
3f5a973d29555498bc96d35adf9090113e72659d9f3a2cd2f9640939c127976e  7494  03_reference_app/scripts/audit.mjs
74c2f85865648b1559781fab32d8f505d11b5b9a330cf4e712728f975ec8848e  8851  03_reference_app/scripts/capture.mjs
b80b9fb602656addc8fecdc35ad2efcba49b258bb938985eb5b696fd9b1f469d  47926  03_reference_app/scripts/e2e.mjs
4a45a67eed172de1c0aba00018bc2c9bddddf38a8c47e0a083c71389d1f350f6  2341  03_reference_app/scripts/sync-inputs.mjs
dd5ecdb4df49db2d3c31432fbdd033ee450bbedd1d896a5a31255599743739d0  1230  03_reference_app/src/App.tsx
1191568a520deee0645a5b126d3fe48e31578a6464bca549e9c3421eff885dfc  1126  03_reference_app/src/components/CompareBar.tsx
091f60b6eb9410293cd5083af46594b297d19be64ed7fd5e923cafddca571d23  1424  03_reference_app/src/components/Footer.tsx
3a7b34bab6091914c2fe6563e058b4644c551d6092253b820f5e33a4ce9bad96  3477  03_reference_app/src/components/Header.tsx
d5cca49db796ad8c506eff15f1e54a0fbf1fb78bc1f8bad9aba12c530dc8ab82  1473  03_reference_app/src/components/HeroArt.tsx
67dac019048a9beb4f5017bd2d4882fe53fd1475ed30ae40846d4e9296318ca0  2392  03_reference_app/src/components/Icons.tsx
19df2865d65cf67908eca71eb10d8b468be6492ce5506325d0614819d2191e02  630  03_reference_app/src/components/Layout.tsx
32de419c82cb5801ecf362cff5510d80d2de22d4aab3eb3ee6a25be336f1cfe8  708  03_reference_app/src/components/Logo.tsx
7d8f10fb43bb6344d5e0a7f947fcc4b5e37f48c602e4fea24f06cac280729739  383  03_reference_app/src/components/PageHeader.tsx
0201ded4f127300aeaabd9af455197ecfc7ee04be2379aa647fa484583cf6702  2487  03_reference_app/src/components/ProductCard.tsx
3853892ed0ab06acc910a7c89e749c01e6af552e320b1a632b271e6ab2f7fd00  382  03_reference_app/src/components/SectionIntro.tsx
70e6f36e327a8f4ddf90a60b9e6d6146cbaf07a289daec2f870f601433150136  664  03_reference_app/src/components/Toast.tsx
72b072ae1510445e46be1e86f39780e561dc91340b7aa1e3d4bc845624270d29  1296  03_reference_app/src/lib/compare.ts
6589886a3ea9679fe8345892058f32d6f219b2f0049f773fe59a879db28779d8  963  03_reference_app/src/lib/data.ts
658630ea3bf8c3be5a0e90e171963c0389030f65276a50f20652a5f9347d55e5  2144  03_reference_app/src/lib/filter.ts
08adebb86c98b9dac23e05577b2529483192bc3fa4063d219b6264eff5a2f73c  2902  03_reference_app/src/lib/format.ts
638ad161f834c8d9575d82783c602d56b9294e2232e7e7f00596dc5a028a5fbd  5236  03_reference_app/src/lib/inquiry.ts
1d7015c3620f5d85a0995e447346fca3e9b1d8d304cc9079e5b955e73b1a440c  4242  03_reference_app/src/lib/selection.ts
e7b332be1da328aa40cd57304f58e3c7fe25206c3eb6c45974d576f919031f5a  444  03_reference_app/src/lib/storage.ts
e771ccd399381bc4a19ca1d73cc83bfe3eacc0b6325db2732f4754fcbae38ec1  4507  03_reference_app/src/lib/types.ts
cb29fcdfaf8839439839416a95e78637ec1fbc064da042501b69b5623532feac  557  03_reference_app/src/main.tsx
a23d0092c5ba1c26f8d67512e3d23b1a7a215ae8aafb5694715a1f8bf6c73f2a  2249  03_reference_app/src/pages/AboutPage.tsx
62669b4b640f3a0492e4655bab1d637d0284d73443b6d93f8e3b71c7235a5cc6  3513  03_reference_app/src/pages/ComparePage.tsx
73100ad40129f2498fe5f7e723194b44ef6e61d0a0bdb753133ea53b636c4b9f  7387  03_reference_app/src/pages/HomePage.tsx
2fb86aa51f1653a4440bf076f345cebe9f8421471334389b8cb0b95ad3f89864  2612  03_reference_app/src/pages/IndustriesPage.tsx
43136e938b4f4b20c4816bbe7dcf89fae190f4cd4f2ebc2d2c82eb5dd1c6a02d  12240  03_reference_app/src/pages/InquiryPage.tsx
d14190e075c335ac10d179e473cfe3bb8272bfbe75c6df87be3655bfd508a08e  554  03_reference_app/src/pages/NotFoundPage.tsx
c136e62ca9f7da6ff513ef521de71ace766e53b1def283b60c25398e3aeec8a7  6736  03_reference_app/src/pages/ProductDetailPage.tsx
337c59f624fb301e7850ed8d7d74bbd9fbc08da2db73f5ccad13e519d8432cc7  6911  03_reference_app/src/pages/ProductsPage.tsx
c5af59d4366e3bb7127ebb3e64cde6355d72f93cf8fd2daa335209f20fdbdbb0  8589  03_reference_app/src/pages/SelectorPage.tsx
b904e42104883ff28e3358c0b86d6695c12e7319b4ef5c15870daaf9da113aac  4818  03_reference_app/src/state/StoreContext.tsx
007a84dad680eb6019034f4e8e429c54d72c0b08eddf2ee9d86113449f9c26fe  40451  03_reference_app/src/styles/global.css
9a37534aee6610eedc4eaee62f34d1d438cb8ec408a8c9530f7c993b065d4394  2122  03_reference_app/src/styles/tokens.css
65996936fbb042915f7b74a200fcdde7e410f32a669b1ab9597cfaa4b0faddb5  38  03_reference_app/src/vite-env.d.ts
79e1dcb88d06baaca5f6442ff101f537151be6e6c41367763e405ad7b21d7a87  4501  03_reference_app/tests/e2e/site.spec.ts
a98bdbb3a801a014448919a9c0cf541f977aa8cc6f53030d5956cef7b0f67e16  4159  03_reference_app/tests/unit/catalog.test.ts
922796edf6ac2310efddf277358a526200f9ee38834671637332cfedfb2756fc  2424  03_reference_app/tests/unit/compare.test.ts
1a6ced2cb774f1f4bb174f7ca0d9acfaad9c7d58adbc2141bba82ce8f25c39a5  3221  03_reference_app/tests/unit/filter.test.ts
4fa1b5b0b57e8a757034c9224e7cac70447318ae454edf0d9f8efd1b8fac9fdc  7494  03_reference_app/tests/unit/inquiry.test.ts
07dff45cbab8d6e6ccbd5a9046cb6b8026fd0618b71712049534985e023970a0  4272  03_reference_app/tests/unit/selection.test.ts
6b72df76087a21d743586aacc67105b3842fa26bdeac884f608cf4bdedb201f3  6973  03_reference_app/tests/unit/tokens.test.ts
e8cc93a76dacef085577416abd3cd067cdf24fc64acc814842fecd95c43cb36b  656  03_reference_app/tsconfig.json
e2b6a94356356fc93ca70180b5eb84de2e9e2209b5eec01073516bf64a1c77a9  359  03_reference_app/vite.config.ts
1a8bb97599c7291d8f9cf52067e25c7b97f1b20abf472d80b040526b8c7e546b  215  03_reference_app/vitest.config.ts
b62ce89efdc07802bb88127bb5b7be50ee445095960be8d98d5eb908f8c9e1f7  14761  04_rubric/expected_metrics.json
48a82545f58d9e5baba333446c19bbd5ba03619826e6627d6c52465420626c5a  2867  04_rubric/negative-checks.md
ad4cb0688cc2c1c2e9ed74e057e404734a1f205ae7e9c7f9c2a4ce85c4227a7b  22211  04_rubric/oracle.py
f272a6a5959de611b2a49ee6484bb50b8a46a67cea1b6500509cf32432c23a0d  24275  04_rubric/rubric.yaml
5f9e74a92e3e5970846dafa5c4b2ba1f727c730c200668fa733331c6c91ea737  3905  04_rubric/score_sheet-sample.csv
5fbb6559d7b795c10b033b712b397be2c66e42812bc97de1cee2ee71c0aa9703  3185  04_rubric/score_sheet.csv
6bcedd6982260052f28c8b372727c66400b18101a049b4c5c4577565d2852d5c  5204  04_rubric/scoring-example.md
b87e560d5ba3c7d651f7d4a9d5933e91be71a1ca512eec44c575b0702b18a6a9  2116  05_sources/LICENSE-OWNER.md
cad5320753f09ee382f71be67d5383404240fa6490516ad323cc5ef996e2f61f  65608  05_sources/provenance.json
e0340368db0d78f51279c2e6af3d2f79dbcd08557cda958681174523565dde20  42923  05_sources/PROVENANCE.md
689b96662dd2f71ffec0b89d721f985d7287e496979dd7a11459c83ca0240071  9512  05_sources/THIRD-PARTY.md
5cbf2904f5043d64c3c568eae0e2928cbd64185b04beb6dbe6b8a2de81481d87  1097  LICENSE
b87e560d5ba3c7d651f7d4a9d5933e91be71a1ca512eec44c575b0702b18a6a9  2116  LICENSE-OWNER.md
45b051dc7ae36d0a1568e6e87e83950febd465eb7d22109b1a104125cf7dec9b  12288  README.md
926487d0399e8f8306d3546f4b194a7ac2fadfab06845af5e83421c50bce0981  7003  tools/build_provenance.py
c677373eb46ca05a2565e4e504217685e0e8b28ce1948de3fe7c62adb4f1df1b  3149  tools/build_third_party.py
27d460fd73901bd19d89574981c7e8985ae95eb44199bc858244b48b38ba966a  17443  tools/check_package.py
c57310545162cb8bf0fca9557503516be8c9dde4944c381f5e441e8f628fe253  5793  tools/make_brand.py
49330a90be77dfb54a538a5a078b207078b71b621e8719d939af4afe8a211603  5133  tools/make_manifest.py
e31944c3fcfc13d79352b01fafcfd292a277b41da11c7bafb468f82536e9d427  27828  tools/make_mockups.py
175a9f75b4f53582ea683c472d8e84b42013b774c9cb06c465462bc5e5c611ce  1971  tools/normalize_eol.py
6b628aa6c418ac4d14f3f93412a6853de79953c82bb221bf3f67d80607a34ee2  1560  tools/render_mockups.mjs
cf3fd5515f491ea955861af45a94293797e3b8efa399403aafaabd92559295f3  5227  tools/run-cold-start.ps1
d7606f0709a70c78bc7c5bacdfbd89d517e162aca0c02c5a9c625238c49666e2  3002  tools/run-evidence.mjs
7ff3bfc67afd382f97cc40336bc0cba6c57e5c82d33c994fbfa799cc4f475fba  111751  verification/shots/desktop-about.png
ca0eb6a8026042e10ea1a8c7a84811a565662cd4c98f1212ac46ea451e836a3f  70801  verification/shots/desktop-compare-3.png
0a4cd3902ca3b12654dc3e3b5dfbf0d1f33c7cdd14a00652e5ab2b95466210ff  478875  verification/shots/desktop-home-full.png
d0d28050763aec2c2f64c05b2266f14bb39ed6953a505b57ee4270f8a0113733  119128  verification/shots/desktop-home.png
d976e152242f9809e1b2d3cfc4cc98b6a28b1ebc0f9b96d39d1258fb920a80fc  108461  verification/shots/desktop-industries.png
e4bc2cecd02bd4938d30982bf02f7e93c08b6fd9aa582bb8a7c6b7c65025bf90  79143  verification/shots/desktop-inquiry-list.png
9b895d21d1e1fe4b7819960b6daf4c9a2fe36f9576c1629a5edbd50c3edbe9d0  95548  verification/shots/desktop-inquiry-success.png
5895a7a0bdb9e9f89f6e7e29f695c7fe8a521fc9d5fd7caf627070717c2dfe2e  81510  verification/shots/desktop-inquiry-validation.png
b6e4d36170739e6530585fe4b5bf5f7bdcb96647a1fda8d70e7dde333b346493  96255  verification/shots/desktop-product-detail.png
bca8e0e375b233aec18839ab9eadb09ce2cce4a07b2d8220453d7d297b2a98d7  108726  verification/shots/desktop-products-default.png
8feb691d8e4e841bb7c04e14ada212151a0275e999fd8d8d8297642f5f9b3b8b  74914  verification/shots/desktop-products-empty.png
439b7b4471ac7f79b0e6e0184c91d50359a31350e1e53d59e05119a88e7f2508  110130  verification/shots/desktop-products-filtered.png
ddd4d362e901c48afcd64198e5de28db18c15cb3bf6c82105d1adaac3bfc012b  100109  verification/shots/desktop-selector-default.png
b53e0edd15780b0da26a6b59eb6277134d3805e903a05ab8b0e6d42f60f5f1eb  84280  verification/shots/desktop-selector-empty.png
73348c1632caa0f00964198d4088d2d1ef70d68441ed9b17a06eecd9751a6a1f  55576  verification/shots/mobile-about.png
e2e1ba953ebb9c4cc8b286a9a0c4ba9aced4b2fdf4a47c2e9b6515604fb85a70  47655  verification/shots/mobile-compare-3.png
bae13b9c7fa5d61b072d7bad03f075182955a7f5f17a800d3b4c4ff5a96bd0bb  32794  verification/shots/mobile-footers-compare-bar.png
eea2519f8f345eddfa4c23dd1be3cbb19804e40cb6a801f25227c1291d369273  58768  verification/shots/mobile-home.png
c6c6a315b329c841afd9ce692c9b8b7b2091710ff3bd22f6cb7e3242113e07de  45233  verification/shots/mobile-inquiry.png
143add8e31dbb05d64e9b7f000a9ed7b930658569115ad76d3998db79761bd0d  31647  verification/shots/mobile-menu-open.png
9429ce9aa6c770a942994b2d7b29e6df5ea87ad1e1c22219e8b68e729cbb5cba  41033  verification/shots/mobile-products-filtered.png
04297fd00ad6dc48dc488a8a008ac63d71f95f0b18ddde329f2bfdda06071d3d  39335  verification/shots/mobile-products.png
1bc38b2ca6d1d7b13e71f3d1da81aa890441ec03e2be16c6940770d603f55cab  34371  verification/shots/mobile-selector.png
```

