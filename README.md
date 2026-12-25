# Millikan Oil Drop Virtual Laboratory

**Nabin Pandey — B.Sc. Physics, Tri-Chandra Multiple Campus, Tribhuvan University, Nepal**

I am building a collection of interactive physics laboratories to help students connect theory, observation and quantitative measurement when access to equipment is limited. This original browser-based simulation lets students explore Millikan's oil drop experiment, infer the elementary charge and connect it to my earlier electron e/m laboratory.

**Live laboratory:** https://nabinpandey16.github.io/millikan-oil-drop-virtual-lab/

## Experiments

- **Terminal velocity**: select a droplet; time field-off fall and field-on rise between optical gates. Repeat readings and estimate radius and charge.
- **Voltage balance**: estimate radius from a fall, adjust lifting voltage, observe mean drift over three simulated seconds, and use force balance. A small observed drift is not proof of exact suspension.
- **Charge quantization**: record multiple distinct droplet states, compare alternative integer-lattice spacings, choose a candidate and combine it with a separate [electron specific-charge measurement](https://nabinpandey16.github.io/electron-em-virtual-lab/) to estimate electron mass.
- **Free exploration**: change plate voltage, polarity, separation, timing distance, air temperature and pressure, oil density, Brownian motion, and slip correction. Add or remove an excess electron in the simulated model.
- **Measurement and analysis**: repeat gate timings, change instrument uncertainty, inspect raw/summarized results, export separate CSVs and lab notes. Blind mode hides model truth and reference values, not a secure assessment.

The formulas are rendered with native browser MathML, preserving exact LaTeX source annotations. Students can copy the equations as LaTeX; a standalone source file `equations.tex` is also included. No external math-rendering library or internet connection is necessary after the files have been downloaded. Open `index.html` in a modern browser.

## Model

All calculations use SI units internally. Droplet charge is negative, $q=-ne$; the interface estimates its magnitude. Upward coordinates are positive. Voltage $V$ is the bottom-minus-top plate potential, so $E=V/d$ and a positive top plate (negative V) exerts an upward force on a negatively charged droplet. The effective weight and corrected drag coefficient are

$$
W_{\rm eff}=\frac43\pi a^3(\rho_{\rm oil}-\rho_{\rm air})g,\qquad
\zeta=\frac{6\pi\eta a}{C_c},\qquad C_c=1+\frac{b}{Pa}.
$$

The simplified slip coefficient is $b=8.2\times10^{-3}\,\mathrm{Pa\,m}$; disable it by setting b=0. Temperature-dependent dynamic viscosity is approximated using Sutherland's relation (reference 1.716×10⁻⁵ Pa s at 273.15 K, Sutherland constant 111 K), and dry-air density is approximated by the ideal-gas law. Gravitational acceleration is fixed at 9.80665 m/s².

At terminal drift, the signed vertical velocity is $v=(qE-W_{\rm eff})/\zeta$. With the field off, $v_f=L/t_f>0$ is the fall speed magnitude. Solving the slip-corrected Stokes relation gives

$$
a=\frac{\sqrt{(b/P)^2+18\eta v_f/[g(\rho_{\rm oil}-\rho_{\rm air})]}-b/P}{2}.
$$

With lifting polarity, $v_r=L/t_r$ is the upward speed. The charge estimators are

$$
|q|=\frac{6\pi\eta a d}{C_c |V|}(v_f+v_r),\qquad
|q|_{\rm balance}=\frac{W_{\rm eff}d}{|V_{\rm bal}|}.
$$

The Brownian diffusion coefficient is $D_B=k_BT/\zeta$; the stochastic simulation uses independent Gaussian increments per Cartesian direction, variance $2D_B\Delta t$, superposed on deterministic terminal drift. Motion is integrated at a 0.01 s step and linearly interpolated at gate crossings; this approximates first passage and can miss between-step recrossings. Trials stop on reaching the destination, upon reaching a plate, or after 180 simulated seconds. The visual droplet glyph and force arrows are illustrative; the microscope gate spacing maps to physical position. The model does not resolve inertial transients, evaporation, optical diffraction, plate fringing, humidity, thermal convection, charge loss or true experimental calibration.

Timing measurements use the simulated crossing time plus independent Gaussian stopwatch noise, rounded to the selected timer resolution and truncated at one resolution step. Separate reproducible random streams are used for drop generation, free animation, and measurement/observation. The measurement sequence depends on action order; recording carries seed and raw trial IDs, not a full replay of every intermediate random state. Changing voltage resets rise readings but retains field-off fall readings. Changing physical apparatus, motion model, droplet or timer settings starts a fresh active timing group. Prior raw timings and recorded charges remain accessible until cleared or exported.

## Uncertainty and quantization

For each charge, we compute a first-order illustrative propagation over the fall/rise mean times, voltage, plate separation and gate distance using numerical derivatives. The model timing uncertainty combines the ideal drift-diffusion first-passage variance $2D_B L/v^3$, stopwatch variance and uniform rounding variance, divided by the number of independent trials. The displayed sample SEM is separate and descriptive. A shared gate distance is propagated as one variable. Near zero drift or for very large stochastic errors, the approximation is unreliable; unknown calibration, air-property uncertainties, residual balance drift and model errors are not included. For balance, the three-second observed mean drift must be within ±0.015 mm/s before recording. That threshold is heuristic, and cannot establish exact equilibrium; the estimate assumes zero drift.

The inferred lattice model $|q_i|\simeq n_i e$ uses the latest estimate for each droplet state, assigns positive integers (1–16) for each candidate spacing within a user-specified range, iterates assignments with a least-squares spacing update

$$
\hat e=\frac{\sum_i n_i|q_i|}{\sum_i n_i^2},
$$

and ranks solutions by relative residual RMS, breaking exact numerical ties in favor of larger spacing. Alternative integer spacings are retained. The fit is a finite-grid exploratory search, not a mathematically unique estimator; a subharmonic or missed charge level can fit equally well. The search does not seed from CODATA but is constrained by the search bounds and allowed integers. It does not use uncertainty weighting or assign a formal confidence interval to the selected quantum.

Combine a selected spacing with an independently entered specific-charge magnitude:

$$
m_e=\frac{\hat e}{|e/m_e|}.
$$

This is a combination of two simulated experimental estimates. The optional 1.7450×10¹¹ C/kg example is from a synthetic live verification of the e/m lab and is not user-measured data. CODATA references $e=1.602176634\times10^{-19}$ C (exact by definition) and $m_e=9.1093837139\times10^{-31}$ kg are used only for model generation/comparison, never to tune estimates. All observations are synthetic, and remain in the browser session until exported.

## Reproduce

```sh
node --check model.js
node --check math.js
node --check app.js
node test-model.js
```

The model suite verifies velocity and force signs, ideal balance, slip/no-slip radius recovery, deterministic first-passage timing, stochastic displacement variance, seeded reproducibility, uncertainty sensitivity, charge-lattice ambiguities, and randomized inference. See VALIDATION.md for executed results.

## References

- [University of Massachusetts Amherst Millikan laboratory manual](https://people.umass.edu/physlabs/labresources/p286/manuals/millikan_10.pdf): balance, terminal speed and Brownian effects.
- [University of Wisconsin Millikan experiment](https://www.physics.wisc.edu/courses/home/spring2020/407/experiments/millikan/millikan_html.html): slip-corrected radius.
- [IIT Roorkee Millikan oil drop experiment](https://www.iitr.ac.in/Academics/static/Department/Physics/PHC-114/7._millikan_oil_drop.pdf): terminal fall/rise equations.
- [CCBC Physics lab manual](https://cwoer.ccbcmd.edu/science/physics/Baum/PHYS252S22/PHYS252LabManual.pdf): simplified slip coefficient.
- [NIST CODATA elementary charge](https://physics.nist.gov/cuu/Constants/Value/e.html) and [electron mass](https://physics.nist.gov/cgi-bin/cuu/Value?me%7Csearch_for=mass+of+electron).

## Acknowledgement

Created under my name, Nabin Pandey, as part of my virtual physics laboratory initiative. I acknowledge OpenAI's ChatGPT for AI-assisted design, implementation, equation typesetting, numerical validation and documentation. This is an educational original model, not a real calibrated instrument or a copy of an existing simulator.
