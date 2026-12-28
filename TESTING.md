# MathVerse 22 verification

## Completed checks

- Node.js 24.24.0 ran 119 tests with no failures or skips. The suite covers the existing math, renderer, calculator, lab, study and classroom tests and the DC network tests.
- The experiment tests cover all 288 input and output pairings across 32 labs, every slider stop for those sweeps at default fixed settings, the worked result labels, flat curves, ties, infeasible targets, unit range checks, signed errors and numerical precision. Selected models have independently known answers.
- The IPv4 tests cover all 33 prefix lengths across representative low and high addresses, strict parsing, bounds, special endpoint cases, VLSM allocation order and insufficient space.
- The static asset check validates that the service worker lists the runtime dependencies and that its files are present. The offline build test checks embedded assets.
- The browser harness in tests/preview.html ran in Chrome. It found 145 searchable routes, opened all 106 original screens, ran all 32 engineering labs, checked live sliders and axes, applied a prediction and an inverse target, restored a pinned trial, verified CSV and report contents, rejected invalid readings, tested subnetting and exercised a calculation in the generated standalone HTML.
- Width checks covered the catalog, beam, circuit and subnet layouts at 360, 768 and 1180 CSS pixels. All 32 lab pages also ran at 390 pixels.
- Circuit tests include independently calculated results, reversals, a floating network, invalid layouts, ideal loops, conservation checks and 120 generated networks. Chrome checks covered building a circuit from a blank board, changing the resistance, swapping probes, switching branches, tracing a loop, final values, undo and redo, and the generated report, CSV and JSON contents. The standalone file was also checked with the bridge example.
- The optional server tests use a temporary database and a simulated AI provider. No real class data, live tutor requests or administrator credentials are needed.

## Reproduce the checks

From the extracted root, with Node.js 24 or later, run the following.

~~~sh
npm test
npm run offline
~~~

The app and Node tests use built-in or bundled dependencies. For the in-browser checks, use an isolated profile and a private local test directory with no personal files. Run the following from the extracted project root.

~~~sh
python -m http.server 8080 --bind 127.0.0.1
~~~

Open [the local test page](http://127.0.0.1:8080/tests/preview.html) and select **Run checks**. The test page loads the app and the standalone file in a frame. Use this local server only for testing. The classroom server rejects framing. Never publish the project root.

There is also an optional Python Playwright integration script for the account UI, quiz, calculator, language switch, storage failure and cached reload flows. This separate script could not be run to completion here because the local Chromium binary was unavailable. The Chrome checks above used the static browser harness.

~~~sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
~~~

## Remaining limits

The standalone HTML was tested via HTTP. Opening it directly from a Windows disk, native Windows startup, Safari, Firefox, physical mobile devices, assistive technology, live AI and sustained classroom traffic remain unverified. Sampled checks cannot establish accuracy for every real-world design. Engineering instructors should review the model assumptions before using a result in assessed work.
