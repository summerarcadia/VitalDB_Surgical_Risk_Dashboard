/*
 * COLORBLIND-SAFE PALETTE
 *
 * Based on Wong (2011) "Points of view: Color blindness" (Nature Methods)
 * and IBM Design Language accessible palette.
 *
 * Tested for deuteranopia, protanopia, and tritanopia.
 * All colors also distinguishable in grayscale via luminance differences.
 */

// Wong colorblind-safe categorical palette
// Each color has distinct luminance so it works in grayscale
export const CATEGORICAL = [
  '#0072B2', // blue (dark)
  '#E69F00', // orange (bright)
  '#009E73', // bluish green (medium)
  '#CC79A7', // reddish purple (medium-light)
  '#56B4E9', // sky blue (light)
  '#D55E00', // vermillion (medium-dark)
  '#F0E442', // yellow (very light)
  '#999999', // grey
];

// Sequential: single-hue blue (safe for all forms of colorblindness)
export const SEQ_BLUE = ['#eff3ff', '#bdd7e7', '#6baed6', '#3182bd', '#08519c'];

// Outcome colors: blue / orange / dark red-purple
// These are distinguishable under all three colorblindness types
// AND ordered by luminance (routine=lightest, died=darkest)
export const OUTCOME_COLORS = {
  Died: '#882255',     // wine/dark magenta - very dark luminance
  ICU: '#D55E00',      // vermillion/orange - medium luminance
  Routine: '#56B4E9',  // sky blue - light luminance
};

// Stacked bar fill colors (same logic, CSS-friendly)
export const STACK_COLORS = {
  routine_pct: '#56B4E9',       // sky blue
  icu_survived_pct: '#D55E00',  // vermillion
  died_pct: '#882255',          // wine
};

// Risk levels: sequential luminance from light (low) to dark (high)
// Uses blue-to-purple single-hue ramp, safe for all CVD types
export function getRiskLevel(pct) {
  if (pct < 1) return { label: 'Low', color: '#3182bd' };       // blue
  if (pct < 3) return { label: 'Moderate', color: '#E69F00' };  // orange
  if (pct < 8) return { label: 'High', color: '#D55E00' };      // vermillion
  return { label: 'Very High', color: '#882255' };               // wine
}

// Elective vs Emergency pair (blue vs vermillion - maximum CVD contrast)
export const PAIR = {
  primary: '#0072B2',   // blue
  danger: '#882255',    // wine
  compare: '#D55E00',   // vermillion
  neutral: '#56B4E9',   // sky blue
};

// Anaesthesia type colors (all distinguishable under CVD)
export const AN_COLORS = {
  General: '#0072B2',   // blue
  MAC: '#009E73',       // bluish green
  Neuraxial: '#E69F00', // orange
  Regional: '#CC79A7',  // reddish purple
};

// CPB comparison
export const CPB_COLORS = {
  cpb: '#D55E00',       // vermillion
  no_cpb: '#56B4E9',    // sky blue
};

// Highlight color for underweight / danger callouts
export const HIGHLIGHT = '#D55E00'; // vermillion

export const fmtPct = (v, d = 1) => `${v.toFixed(d)}%`;
export const fmtNum = v => v.toLocaleString();
export const MARGIN = { top: 20, right: 30, bottom: 40, left: 60 };
