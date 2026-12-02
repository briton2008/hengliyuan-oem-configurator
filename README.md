# Hengliyuan OEM Configurator (v2.0)

[![CI](https://github.com/briton2008/hengliyuan-oem-configurator/actions/workflows/ci.yml/badge.svg)](https://github.com/briton2008/hengliyuan-oem-configurator/actions/workflows/ci.yml) [![Pages](https://github.com/briton2008/hengliyuan-oem-configurator/actions/workflows/pages.yml/badge.svg)](https://github.com/briton2008/hengliyuan-oem-configurator/actions/workflows/pages.yml) [![Release](https://img.shields.io/github/v/release/briton2008/hengliyuan-oem-configurator)](https://github.com/briton2008/hengliyuan-oem-configurator/releases) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**[Official Live Tool](https://heng-li-yuan.com/tools/oem-product-configurator/) · [GitHub Pages Demo](https://briton2008.github.io/hengliyuan-oem-configurator/) · [All 7 Free Tools Hub](https://heng-li-yuan.com/tools/) · [中文说明](README.zh-CN.md)**

![Hengliyuan OEM Configurator Cover](assets/team-cover-en.png)

Configure stick packs, jars, and pouches for private-label sweetener projects, calculate filling-loss gross powder demand, review 300 kg/carton MOQ readiness, and hand off to Carton Packing. Runs 100% in your browser with offline PWA support, EN/中文 language toggle, JSON/CSV local project persistence, cross-tool handoffs, and printable A4 company worksheets. No login or automatic formula submission.

## Live Previews (v2.0)

| Workspace Input & Presets | Calculated Output & Analytics |
| --- | --- |
| ![Workspace view](assets/screenshot-workspace.png) | ![Output view](assets/screenshot-output.png) |

## What's New in v2.0

- Fast-start OEM presets (30×5g Stick Box, 250g Retail Jar, 454g/1 lb Kraft Pouch, 25 kg Bulk Bag).
- Calculates net product kg, filling-loss adjusted gross powder, optional packaging/filling unit budget estimate, and 300 kg reference MOQ readiness.
- One-click handoff to Carton Packing Planner, JSON/CSV brief export, and A4 company-template brief PDF.
- **Unified Suite Bar & Standalone Shell**: Instant 7-tool workflow navigation, EN / 中文 toggle in the header, JSON/CSV project save & restore, mobile floating sticky summary bar, and offline PWA caching.

## Technical References

- [Guilin Hengliyuan Biotech Co., Ltd.](https://heng-li-yuan.com/en/)
- [All 7 Free Engineering Tools](https://heng-li-yuan.com/tools/)
- [Author ORCID](https://orcid.org/0009-0001-5898-1468) · [Zenodo Whitepaper DOI](https://doi.org/10.5281/zenodo.24450130) · [Figshare Model DOI](https://doi.org/10.6084/m9.figshare.35102362.v1)

## Hengliyuan 7-Tool Open-Source Suite

| Repository | Demo | Focus |
| --- | --- | --- |
| [Hengliyuan Sweetener Blend Cost Calculator](https://github.com/briton2008/hengliyuan-sweetener-blend-cost-calculator) | [Live App](https://briton2008.github.io/hengliyuan-sweetener-blend-cost-calculator/) | Sweetener blend cost & sweetness planner |
| [Hengliyuan Sugar Replacement Calculator](https://github.com/briton2008/hengliyuan-sugar-replacement-calculator) | [Live App](https://briton2008.github.io/hengliyuan-sugar-replacement-calculator/) | Sucrose reduction & carrier balance |
| [Hengliyuan US Nutrition Label Calculator](https://github.com/briton2008/hengliyuan-us-nutrition-label-calculator) | [Live App](https://briton2008.github.io/hengliyuan-us-nutrition-label-calculator/) | 21 CFR 101.9 Nutrition Facts & claims |
| [Hengliyuan Sample Comparison](https://github.com/briton2008/hengliyuan-sample-comparison) | [Live App](https://briton2008.github.io/hengliyuan-sample-comparison/) | Blinded tasting & radar scoring |
| [Hengliyuan Carton Packing Planner](https://github.com/briton2008/hengliyuan-carton-packing-planner) | [Live App](https://briton2008.github.io/hengliyuan-carton-packing-planner/) | Measured packs to 3D carton plan |
| [Hengliyuan Container Loading Calculator](https://github.com/briton2008/hengliyuan-container-loading-calculator) | [Live App](https://briton2008.github.io/hengliyuan-container-loading-calculator/) | 3D container & pallet load planner |

## Run Locally

Requires Node.js 22.12+ and npm:

```sh
npm ci --ignore-scripts
npm test
npm run check:release
npm run dev
```

Build and run full browser verification against a simulated GitHub Pages subdirectory:

```sh
npm run build
npx playwright install chromium
npm run test:browser
```

## Data Privacy & Limits

Customer-entered planning specification only, not an approved co-packing quote, MOQ waiver, or production schedule commitment.

All worksheet inputs remain in memory inside the current browser tab (cross-tool handoffs use tab-local `sessionStorage` only; zero server database, analytics, or silent uploads). Export JSON, CSV, or A4 PDF before closing.

## License & Trademarks

Code is licensed under [MIT](LICENSE); third-party notices are retained in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Company branding and PDF headers remain reserved under [TRADEMARKS.md](TRADEMARKS.md). See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY](.github/SECURITY.md).
