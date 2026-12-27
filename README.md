# MathVerse 20

Explore math and engineering by changing a model, predicting what happens and checking the numbers. The project includes the original math, physics, algorithms, statistics and machine learning collection, plus 32 new teaching experiments across eight departments.

**Start here.** Extract the ZIP and open [MathVerse-v20-Offline.html](MathVerse-v20-Offline.html) in a modern browser. Guest study needs no account, installer or network. The optional account and classroom server is described in [PUBLISH.md](PUBLISH.md).

## Your first experiment

1. Choose **Civil engineering → Beam bending**. Keep the default 4 m span and 1,000 N center load.
2. Predict whether either support will carry more force if the span increases. Click **Record trial**.
3. Change the span to 6 m. The peak moment changes from 1,000 to 1,500 N·m. Both reactions stay at 500 N. Record a second trial and explain why.
4. Select **Lab report** for a self-contained HTML report with the current model, sweep chart, inputs, trials and observations. Open it and print to PDF.
5. Try a fresh numerical problem. The app accepts a number in the requested unit. For supported physical units it also accepts compatible conversions such as 1.5 kN·m for 1,500 N·m. Enter 1500 without a thousands separator.

## Departments

| Department | Interactive experiments |
| --- | --- |
| Electrical | RC low-pass filter, AC impedance, oscilloscope, ideal transformer |
| Mechanical | Gear train, torque and leverage, engine displacement, Carnot thermodynamics |
| Civil | Beam bending, bridge loading, triangular truss, axial stress |
| Computer | CPU performance, cache memory, digital full adder, bus bandwidth |
| Aerospace | Wing lift, drag, circular orbit, glide range |
| Mathematics | Multivariable surface, differential equations, numerical integration, vector projection |
| AI and machine learning | Neural activation, gradient descent, linear model training, classification metrics |
| Robotics | Robotic arm, ultrasonic sensor, differential drive, feedback control |

Drag or use arrow keys with the 3D view focused. Zoom with a pinch, the mouse wheel or the plus and minus buttons. The viewing angle does not change the physics. **Play** sweeps the first parameter. The chart shows that parameter against the first reading, with the other inputs fixed. The table provides a text alternative. The model illustrations are schematic and some represent a device whose geometry stays fixed while its operating values change.

**Learning path** remembers the selected department and the levels completed in this browser. Each lab has three parameterized levels, for 96 level checks in total. The advanced prompt asks for reasoning. The app checks only the numerical answer, within 0.5% or an absolute tolerance of 0.0000001, whichever is larger. The latest advanced reflection goes into the report. Use the separate **Practice & exams** area for the 40 foundation questions, timed attempts and revision. Use **Formula sheets** to browse, download or print equations and assumptions by department.

## Calculator and mathematical keyboard

Open **Calculator** with the toolbar, menu or Alt+C. Enter a number, paste an expression or use the touch keys. Click **Calculate** or press Enter.

| Mode | Try it |
| --- | --- |
| Basic | Enter 2+3×4 to get 14. Try 5!, 25%, fractions, Ans, M+ and MR. |
| Scientific | Choose DEG and evaluate sin(30). Choose RAD and evaluate sin(π/6). Both give 0.5. |
| Calculus | Enter x^3+5 and select Integral with bounds 0 and 2. The result is approximately 14. Sum uses x as the integer index. |
| Engineering | Enter 3+4i in Polar mode for magnitude 5. In Rectangular mode enter 1 kΩ × 1 µF for 1 ms. |
| Matrix | Choose 2 × 2 or 3 × 3. Set each cell and find an inverse, determinant, transpose or trace. Select Solve Ax = b to supply a right-hand side. |
| Units | Choose a dimension and a pair of units. Convert time, pressure, temperature, electrical units, force, energy and more. |

Use the **keyboard** icon in the Graph Studio equation bar to edit an expression, including a focused Step Solver field or a notebook entry. The keyboard includes digits, variables, fractions, roots, powers, Greek symbols, SI units, undo, redo and cursor movement. Select the calculus tab to carry an expression into an integral, partial, limit or summation. Use the notebook for free-form notation. The graph grammar accepts x, y, z, t, θ, a, b, c, π, e and supported real functions. A Greek letter or engineering unit can be useful in a note even if the graph parser does not interpret it.

- Graph and Solver require radians. Use * for explicit multiplication and ^ for powers. Scientific numbers such as 1e-3 are supported. Write 2*e for twice Euler’s constant.
- Calculator decimal commas are accepted for a single scalar. Use a decimal point in graph, solver and CSV expressions, where a comma can separate components.
- The calculator uses numerical quadrature for definite integrals and sampling for limits. These assume regular inputs. Domain checks cannot detect every pole or discontinuity. Step Solver provides symbolic steps only for supported expressions.
- **Graph** and **Solve** transfer graphable scalar expressions. **Notes** copies a calculated result with its input. Complex values, matrices and physical quantities may need conversion before plotting. History stores up to 25 results locally.

## Graph Studio

Type x^2+y^2+z^2=25 and press Enter. Choose **Slice at z** and set the plane to 3. Set Evaluate x to 4 and Evaluate y to 0. The point (4, 0, 3) lies on the sphere, so the residual should be zero. Move the plane or try another axis. The controlled coordinate stays on that plane. Choose **Equal units** for a 1:1:1 axis scale. Saved Studio views carry zoom.

Find a topic with Ctrl+K or Command+K. Visit [the classroom worksheet](WORKSHEET.md) for more guided activities.

## Data and languages

Local storage is scoped to a browser profile and origin. Work in a file, on localhost and on a hosted site can be separate. In **Account & backups**, download JSON before moving to another device or changing the URL. Restore only your own backup. Restoring replaces the local study data. Saved experiments may include datasets. Protect exported files. Shared CSV lab links use sample data unless you choose to include the dataset. A link to a local file is not portable across devices.

English, Urdu, Spanish and Arabic are available for core navigation. Urdu and Arabic support right-to-left navigation. The original 40 lessons have English and Urdu explanations. The new detailed lab instructions, many control labels and feedback messages are in English.

## Code and verification

- The static site is in [docs](docs/). The files engineering.js, models20.js, platform.js, calculator.js and campus.js hold the v20 features. studio.js also contains repaired math, storage, graph and navigation behavior.
- Node.js 24 or later can run the optional server and tests. Runtime libraries are bundled or built into Node. Run `npm test` for the Node suite. Run `node tools/offline.cjs` to regenerate the standalone file after changes.
- [Testing notes](TESTING.md) cover browser checks and known limits. [Contributor notes](CONTRIBUTING.md) explain how to add labs.
- The original MathVerse project credits ClickLytics. The bundled math.js 15.3.0 distribution includes [Apache 2.0 terms](docs/vendor/math-LICENSE.txt), the [notice](docs/vendor/math-NOTICE.txt) and [third-party notices](docs/vendor/math.js.LICENSE.txt). Font licenses are under [docs/fonts](docs/fonts/).

MathVerse is a teaching aid. Use a qualified engineering workflow to validate designs, materials, structures, circuits and other real-world systems.
