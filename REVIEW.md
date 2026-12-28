# MathVerse 22 release review

Version 22 builds on the MathVerse 21 source ZIP. The new circuit laboratory uses its own route so old links to the DC circuits lesson keep working. [Circuit experiments](CIRCUITS.md) covers component limits, examples and meter conventions. [Verification](TESTING.md) describes the release checks.

The solver groups ideal connections, writes independent junction equations, builds a cycle basis for loop equations and solves for the battery and resistor currents with scaled pivoting. It reconstructs pin voltages and currents in ideal links, checks residuals and records row operations for teaching. Separate floating networks have separate voltage references. Ideal source conflicts and undetermined link currents give diagnostic messages.

## Archive of the version 21 review

The starting point was the supplied MathVerse v20 archive. All 59 project files outside Git metadata were inventoried. The original standalone build reproduced byte for byte from its source before changes. Review focused on application code, calculations, navigation, packaging, study records and tests. The bundled library, fonts, icons and notices were checked as assets. This was not a line-by-line audit of third-party code or a penetration test.

## What changed for students

| Earlier behavior | Change in this edition |
| --- | --- |
| Every lab showed only the first input against the first output. | Choose from nine combinations per lab. Playback, chart cursor, table, graph-to-calculator action and report follow the chosen axes. Shared lab links retain the pair. |
| Sweeps could sample off the slider grid. | Each allowed slider position is evaluated. Digital and count data are shown as points. Use the exported CSV for all rows. |
| A fixed formula left much of the numerical work to the student. | Three worked substitutions, live predictions and a conceptual question accompany each of 32 models. |
| Students could adjust values by trial and error. | A target search finds the nearest allowed setting with the other two inputs fixed. It explains constant results, ties and impossible targets. |
| Recorded trials required manual subtraction. | Pin a trial and compare changes in all six quantities. Zero baselines show no percentage. |
| There was no direct way to test a lab against measurements. | Paste pairs, compare crosses with the model, and export signed errors. Reports identify generated sample data. |
| Small but nonzero expected values could be graded as zero. | Practice and the optional classroom server now share a relative tolerance for nonzero results. Model calculations handle numerical noise at trigonometric zeros and tiny training residuals. |
| Saved trial rows accepted any finite numbers on import. | Restored input ranges, increments and lab notes are checked before replacing local study records. |
| Subnet boundaries were difficult to explore in the engineering catalog. | The new IPv4 lab shows the mask, octet operations, range, comparison, group allocations and randomized practice. |

## Model limits

A sweep samples the slider grid. A line between samples is visual interpolation. For a given target this tool varies one input at a time, and a narrow feature may lie between settings. Pasted continuous measurements may fall between slider stops within the model range. Integer counts, bits and discrete time steps must use legal settings. The sample generator adds illustrative variation and does not describe sensor uncertainty.

The measurement comparison treats the two fixed parameters as shared across the whole dataset. If those parameters change, the predictions and errors update. RMSE is the square root of the average squared residual. MAE is the average absolute residual. Bias is the average signed residual. Each has the output unit. These comparisons are descriptive and do not establish causality.

The subnet planner uses ordinary LANs with at least four addresses per allocation. It packs from the start of a free parent block and does not account for pre-existing reservations. Only the individual subnet calculator treats /31 as point-to-point and /32 as a single host route. No traffic is sent to the entered addresses. See [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632) and [RFC 3021](https://www.rfc-editor.org/rfc/rfc3021).

## Reach and privacy

The guest version runs as a static site and as a standalone file. Existing browser storage keys, bookmarks and the v20 backup envelope remain compatible. Raw measurements and pinned settings are transient. Exported reports may contain student-written observations and pasted readings. Use anonymized measurements when sharing.

English, Urdu, Spanish and Arabic navigation remain available. Additional experiment controls are localized. The new worked explanations and much of the detailed text remain in English. A good next step is an instructor-reviewed translation of the eight model collections.

The optional single-process Node server has no production database bundled. Live class accounts, sync and the networked tutor need separate setup. Review institutional privacy, enrollment, backups, access control and capacity requirements before using the server with real student records. See [PUBLISH.md](PUBLISH.md) and [TESTING.md](TESTING.md).
