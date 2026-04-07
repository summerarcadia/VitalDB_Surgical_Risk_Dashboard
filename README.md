# VitalDB Surgical Risk Visualisation

Interactive visualisation of 130,960 surgical operations from the VitalDB open dataset (Seoul National University Hospital). Built applying Tamara Munzner's *Visualization Analysis and Design* framework.

## Visualisations

1. **Surgical Risk Calculator** - Logistic regression predicting in-hospital mortality (AUC 0.875) and ICU admission (AUC 0.944). Interactive inputs with real-time probability updates and contribution breakdowns.

2. **Emergency Burden Dashboard** - Grouped bar chart comparing elective vs emergency mortality per department, sorted by emergency mortality. Emergency rate and risk multiplier bars shown side by side. All data visible without interaction.

3. **BMI Paradox Explainer** - Area chart revealing the U-shaped mortality curve by BMI. WHO category bars and department breakdown of underweight patients.

4. **Patient Journey Timeline** - Gantt-style lane chart showing 30 sampled patients from admission through OR, ICU, and discharge/death. Color-coded by outcome, sorted by severity.

5. **Anaesthesia & LOS** - Box plots of length of stay by anaesthesia type. Mortality and ICU bar comparisons showing that LOS differences reflect case selection, not causation.

6. **CPB Deep Dive** - Focused analysis of 2,522 cardiopulmonary bypass cases within Cardio-Thoracic surgery. CPB vs non-CPB comparison bars and age distribution.

7. **OR Efficiency** - Histogram of OR duration distribution, box plots by department, and mortality/ICU rates by duration quartile. Includes threshold analysis for >4h and >6h cases.

## Design Principles (Munzner Framework)

All visualisations follow Munzner's *Visualization Analysis and Design*:

- **Position** as primary channel for all quantitative data (Ch. 5)
- **Bar charts with aligned baselines** for categorical comparison (Ch. 7)
- **No unjustified 3D** (Ch. 6)
- **Everything readable without interaction** - hover/click adds depth, not required for comprehension
- **Overview + detail on demand** pattern (Ch. 6)
- **Grayscale-safe** palette with luminance-ordered risk encoding (Ch. 10)
- **Sorted layouts** for immediate pattern recognition (Ch. 7)
- **Colorblind-safe** categorical palette (Tol's muted scheme)
- **Direct labelling** over legends where possible (Ch. 5)
- **Small multiples** over animation ("eyes beat memory", Ch. 6)

## Setup

Requires [Node.js](https://nodejs.org/) v18+.

```bash
npm install
npm run dev
```

Opens at http://localhost:5173

## Build for Production

```bash
npm run build
```

Output in `dist/`. Deploy to GitHub Pages, Netlify, or any static host.

## Project Structure

```
src/
  App.jsx                     Main app with tab navigation
  main.jsx                    React entry point
  index.css                   Global styles
  theme.js                    Shared colour scales and constants
  components/
    RiskCalculator.jsx        Tab 1: Interactive risk predictor
    EmergencyBurden.jsx       Tab 2: Grouped bars, rate + multiplier
    BmiParadox.jsx            Tab 3: Area chart + breakdowns
    PatientJourney.jsx        Tab 4: Gantt timeline
    AnesthesiaLOS.jsx         Tab 5: Box plots + bars
    CpbDeepDive.jsx           Tab 6: CPB flow analysis
    OrEfficiency.jsx          Tab 7: Histogram + box plots + quartiles
  data/
    precomputed.json          Pre-aggregated statistics
    modelCoefficients.json    Logistic regression weights
build_model.py                Model training script (Python/scikit-learn)
```

## Data Source

VitalDB Open Dataset: 130,960 operations, 99,886 patients, single-centre all-Asian cohort.

**Educational tool only. Not for clinical decision-making.**

## Dependencies

- React 18
- Recharts
- Vite
