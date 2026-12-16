# VitalDB Surgical Risk Visualisation

An interactive dashboard exploring 130,960 surgical operations from the VitalDB open dataset (Seoul National University Hospital). It combines a logistic regression risk model with visualisations of patient outcomes, department-level risk and operating room efficiency. The design follows Tamara Munzner's *Visualization Analysis and Design* framework.

**Live demo:** [vitaldb-final-visualiser.vercel.app](https://vitaldb-final-visualiser.vercel.app)

> Educational tool only. Not for clinical decision-making.

## Visualisations

The dashboard has 15 views, grouped into six sections.

### Risk Model

- **Predictive Risk Model:** Logistic regression predicting in-hospital mortality (AUC 0.875) and ICU admission (AUC 0.944). Adjust 13 input features and watch the predicted probabilities update in real time.

### OR Duration & Outcomes

- **OR Duration & Outcomes:** How operating time relates to mortality and ICU admission, with box plots by department, outcomes by duration quartile and threshold benchmarks for cases over 4 and 6 hours.

### Population Overview

- **Outcome Breakdown:** Proportions of routine discharge, ICU admission and death across departments, ASA scores and age bands.
- **Emergency Burden:** Elective vs emergency mortality by department, showing which departments carry the highest emergency caseload and risk multiplier.
- **Patient Flow:** Sankey diagram of how patients move from surgery through the ICU to their final outcome.

### Clinical Deep Dives

- **BMI Paradox:** The U-shaped relationship between BMI and mortality. Underweight patients have about triple the mortality of normal weight patients.
- **Anaesthesia & LOS:** Length of stay by anaesthesia type, showing that the differences reflect case selection rather than causation.
- **CPB Deep Dive:** Cardiopulmonary bypass cases compared with non-bypass cases within Cardiothoracic Surgery.

### Department Analysis

- **Risk by Age & Department:** Heatmap of mortality and ICU rates for each department and age group.
- **Department Risk Landscape:** Bubble chart of departments by emergency rate, mortality and case volume.
- **Department Profiles:** Radar chart comparing two departments on mortality, ICU rate, emergency rate and OR duration.
- **Age-Risk Trends:** Small multiples of how mortality and ICU rates change with age in each department, on shared scales.

### Operational Efficiency

- **OR Utilisation:** How much operating room time is actual surgery versus setup and teardown, by department.
- **ICU Bed-Day Burden:** Which departments use the most ICU bed-days relative to their case volume.
- **Length of Stay Patterns:** Length of stay distributions by department and outcome, highlighting long-stay cases.

## Design Principles

All views follow Munzner's *Visualization Analysis and Design*:

- **Position** as the primary channel for quantitative data (Ch. 5)
- **Bar charts with aligned baselines** for categorical comparison (Ch. 7)
- **No unjustified 3D** (Ch. 6)
- **Readable without interaction:** hover and click add detail but are not needed to understand a chart
- **Overview first, details on demand** (Ch. 6)
- **Grayscale-safe** palette with luminance-ordered risk encoding (Ch. 10)
- **Sorted layouts** so patterns stand out (Ch. 7)
- **Colourblind-safe** categorical palette (Tol's muted scheme)
- **Direct labelling** instead of legends where possible (Ch. 5)
- **Small multiples** instead of animation (Ch. 6)

## Risk Model

`build_model.py` trains the two logistic regression models with scikit-learn and writes their coefficients to `src/data/modelCoefficients.json`. The app reads these coefficients to calculate predictions in the browser.

| Outcome | Test AUC | 5-fold CV AUC |
| --- | --- | --- |
| In-hospital mortality | 0.875 | 0.860 (SD 0.013) |
| ICU admission | 0.944 | 0.946 (SD 0.002) |

## Setup

Requires [Node.js](https://nodejs.org/) v18 or later.

```bash
npm install
npm run dev
```

The app opens at http://localhost:5173.

To build for production:

```bash
npm run build
```

The output is written to `dist/` and can be deployed to any static host.

## Project Structure

```
src/
  App.jsx                    Main app and tab navigation
  main.jsx                   React entry point
  index.css                  Global styles
  theme.js                   Shared colour scales and constants
  components/
    LandingPage.jsx          Home page with an overview of each view
    RiskCalculator.jsx       Predictive risk model
    OrEfficiency.jsx         OR duration and outcomes
    OutcomeBreakdown.jsx     Outcome proportions
    EmergencyBurden.jsx      Elective vs emergency mortality
    SankeyTab.jsx            Patient flow
    BmiParadox.jsx           BMI and mortality
    AnesthesiaLOS.jsx        Anaesthesia type and length of stay
    CpbDeepDive.jsx          Cardiopulmonary bypass cases
    HeatmapTab.jsx           Risk by age and department
    BubbleTab.jsx            Department risk landscape
    RadarTab.jsx             Department profiles
    SparklineTab.jsx         Age-risk trends
    OrUtilTab.jsx            OR utilisation
    IcuBurdenTab.jsx         ICU bed-day burden
    LosTab.jsx               Length of stay patterns
  data/
    precomputed.json         Pre-aggregated statistics
    modelCoefficients.json   Logistic regression coefficients
build_model.py               Model training script (Python, scikit-learn)
```

## Data Source

[VitalDB](https://vitaldb.net/) open dataset: 130,960 operations from 99,886 patients at Seoul National University Hospital (single centre).

Only pre-aggregated statistics and model coefficients are included in this repository.

## Author

Hayley So, University of Waterloo
