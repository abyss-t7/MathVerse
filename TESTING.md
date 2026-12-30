# MathVerse 23 verification

## Run the checks

Use Node 24 or later in the project root. The runtime, offline builder and Node tests need no package downloads.

    npm test
    node tools/offline.cjs

For end-to-end checks, use Python 3 with Playwright and Chromium installed. Set CHROMIUM to the browser executable if it is outside PATH. Both scripts use temporary test databases and turn off live AI.

    python tests/browser.py
    python tests/v23_browser.py

For additional visual and circuit checks, serve a temporary copy containing only docs/, tests/ and MathVerse-v23-Offline.html over localhost in a clean browser profile. Open tests/preview.html through that server and select Run checks. Keep private files and databases outside any public directory.

## Release coverage

- 129 Node tests passed on Node 24.22.3. They include the V22 test families and five numerical regression checks. V23 tests exercise all 96 practice families, feasible solutions for eight engineering briefs, the review schedule, backup field validation, and DC and subnet assignments. The optional tutor proxy uses a simulated provider.
- The base Chromium suite checks search, 106 original screens, 32 engineering labs, slider events, unit conversion, the calculator and equation keyboard, assignments, sync, RTL navigation, denied storage, dataset privacy, three offline deep links and an isolated single-file build.
- The focused V23 checks cover the mobile layout, guided and independent credit, the advanced prediction gate, linked 3D comparisons, pin and measurement recovery, exported portfolio, large pin controls, all four guided circuit languages, account separation, disposable sessions, new assignment resume, numerical UI cases and backup restoration. They deliberately delay render.js at startup.
- The preview harness checks 147 searchable routes, changing graph axes, target solving and exports, the DC builder and undo/redo, Kirchhoff equations, CIDR, VLSM, the standalone bridge circuit and phone-width overflow.

## Limits

The browser environment blocks file URLs. The single-file HTML was exercised from an isolated HTTP origin after shutting down its server and as the complete HTML document in a network-disabled browser context. Direct double-click launch on Windows, physical phones, other browser engines, assistive technology and real classroom outcomes still need field testing. No live AI requests or production deployment were required. Automated testing provides examples of correctness within these checks and does not establish universal numerical accuracy, accessibility compliance or production security.
