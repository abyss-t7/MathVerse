# MathVerse 20 release checks

## Results

The Node suite passed **94 tests** with no skipped or failed tests. The browser workflow completed with no uncaught page errors. The test environment was Linux with Node.js 24, Python 3.12 and Chromium. The desktop viewport was 1366 × 850. The narrow viewport was 390 × 844.

| Area | What was verified |
| --- | --- |
| Original site | All 106 original screen routes, including 101 subject entries, opened. Tests also cover the original lesson languages, sample inputs, solver operations and algorithms. |
| Engineering | All eight departments and 32 unique lab routes. Each model was checked at default values and all eight combinations of slider endpoints. Every lab rendered and accepted a slider change in the browser. Selected results were checked independently for each discipline. |
| Computation | Scientific notation, Euler’s constant, integral bounds, reciprocal integrals, inverse trig derivatives, singularity checks, tangent poles and percentage calculations. The three sphere slice orientations were checked against a zero residual. |
| Calculator and keyboard | All six calculator modes, physical unit conversions, complex arithmetic, a 3 × 3 matrix, integral handoff, active solver field and typed bounds. |
| Study tools | Recording a beam trial, exporting a report, checking a converted-unit answer, switching Urdu navigation, downloading a backup, simulating a failed save and declining to include CSV rows in a shared URL. |
| Optional service | Registration, sign-in, sign-out, manual sync, stale upload detection, assignment creation, student submissions, resubmission and teacher-only grade visibility for a given assignment. Tests use temporary data. |
| AI integration | The missing-key path and an authenticated server request using a simulated provider response. The automated tests did not send a request to the live AI provider. |
| Offline | After stopping the local server, the cached Graph Studio, CSV and robotic arm pages were refreshed successfully. The generated single HTML file was loaded on an isolated local origin and the calculator worked after that server stopped. |

## Reproduce the automated tests

From the project directory, with Node.js 24 or later installed, run these commands.

```sh
npm test
node tools/offline.cjs
```

The unit tests and the server require no npm dependency installation. The browser workflow is optional and uses Python Playwright with Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

If needed, set the CHROMIUM environment variable to your Chromium executable path. The script creates a temporary database, starts a local server on a free port and disables live AI requests.

## Before public use

The checks cover specific inputs and browser flows. They cannot prove every numerical case is correct. The browser in the test environment restricted direct file URLs, so the standalone release was tested over a local HTTP origin. Try opening the extracted HTML from disk in your own browser before a classroom rollout. No native Windows launcher, physical phone, Safari, Firefox, live AI service or production deployment was tested. Accessibility features need real assistive-technology testing. A security review and capacity tests are still appropriate before public registration.
