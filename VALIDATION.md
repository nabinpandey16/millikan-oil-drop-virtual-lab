# Validation

- Model, application and formula JavaScript syntax checked in Node.
- Analytic force, velocity, radius, slip limit, balance, deterministic first-passage and charge inversion tested. Seeded Brownian variance, quantum-spacing ambiguity, mass conversion, uncertainty sensitivity and randomized configuration checks executed.
- Physical measurements, full stochastic first-passage convergence across all settings and real optical calibration not validated.
17230 assertions passed. Default fall 9.897820 s, rise 2.968816 s, balance 103.831900 V; analytic charge 4.806529902e-19 C. 2176 valid randomized rise cases, max relative inversion error 7.772e-16. Brownian variance ratio 1.0091.

## Deployed browser smoke test (25 December 2026)

GitHub Pages deployment succeeded; the live app opened in desktop Chrome. With the default seed and Brownian motion enabled, three timing estimates were recorded: 4.8321, 6.2835 and 7.4607 × 10⁻¹⁹ C. Candidate spacings included 1.2404 and 1.5387 × 10⁻¹⁹ C, demonstrating the ambiguity of a small sample. Selecting the latter and entering the illustrative e/m gave 8.8176 × 10⁻³¹ kg. The balance method at 104 V with Brownian motion disabled produced 4.7362 × 10⁻¹⁹ C (the model's charge was 4.8065 × 10⁻¹⁹ C); a fourth observation was recorded. The blind mode hid theoretical diagnostics and reference values. MathML fractions were visually checked and the Copy LaTeX button returned the corresponding LaTeX source. No application-origin console errors were observed. CSV export was clicked but the browser did not confirm the download, so end-to-end export is unverified. Mobile-device testing and physical apparatus calibration remain outside this check. The standalone .tex source has not been compiled separately.
