import { OUTCOME_COLORS, fmtNum } from '../theme.js';
import data from '../data/precomputed.json';

const t = data.totals;

const SECTIONS = [
  {
    group: 'Core Tools',
    cards: [
      {
        title: 'Predictive Risk Model',
        desc: 'Logistic regression predicting in-hospital mortality (AUC 0.875) and ICU admission (AUC 0.944). Adjust 13 input features and observe real-time probability shifts.',
        tab: 'calc',
        accent: '#0072B2',
      },
      {
        title: 'OR Duration & Outcomes',
        desc: 'How operating time correlates with mortality and ICU admission. Box plots by department, quartile outcome analysis, and duration threshold benchmarks.',
        tab: 'or',
        accent: '#56B4E9',
      },
    ],
  },
  {
    group: 'Population Overview',
    cards: [
      {
        title: 'Outcome Breakdown',
        desc: 'Proportions of routine discharge, ICU admission, and death across departments, ASA scores, and age bands.',
        tab: 'outcomes',
        accent: '#E69F00',
      },
      {
        title: 'Emergency Burden',
        desc: 'Elective vs emergency mortality by department. Identifies which departments carry the highest emergency caseload and risk multiplier.',
        tab: 'emerg',
        accent: '#882255',
      },
      {
        title: 'Patient Flow',
        desc: 'Sankey diagram showing how 130,960 patients flow from surgery through ICU to final outcome.',
        tab: 'sankey',
        accent: '#009E73',
      },
    ],
  },
  {
    group: 'Clinical Deep Dives',
    cards: [
      {
        title: 'BMI Paradox',
        desc: 'The U-shaped mortality curve: underweight patients face 3.9% mortality, triple the rate of normal weight. Explore the confounders.',
        tab: 'bmi',
        accent: '#D55E00',
      },
      {
        title: 'Anaesthesia & LOS',
        desc: 'Length of stay by anaesthesia type. Box plots, mortality comparison, and department breakdowns showing selection bias, not causation.',
        tab: 'anaesth',
        accent: '#CC79A7',
      },
      {
        title: 'CPB Deep Dive',
        desc: 'Cardiopulmonary bypass: 2,512 cases with 98.7% ICU admission and 5.3% mortality. CPB vs non-CPB comparison within Cardiothoracic Surgery.',
        tab: 'cpb',
        accent: '#0072B2',
      },
    ],
  },
  {
    group: 'Department Analysis',
    cards: [
      {
        title: 'Risk by Age & Department',
        desc: 'Heatmap of mortality and ICU rates across department-age intersections. Identify high-risk cohorts at a glance.',
        tab: 'heatmap',
        accent: '#882255',
      },
      {
        title: 'Department Risk Landscape',
        desc: 'Bubble chart plotting departments by emergency rate, mortality, and case volume. See where resources and risk concentrate.',
        tab: 'bubble',
        accent: '#E69F00',
      },
      {
        title: 'Department Profiles',
        desc: 'Radar chart comparing any two departments across mortality, ICU rate, emergency rate, and OR duration.',
        tab: 'radar',
        accent: '#CC79A7',
      },
      {
        title: 'Age-Risk Trends',
        desc: 'Small multiples showing how mortality and ICU rates change with age in each department. Shared scales for direct comparison.',
        tab: 'sparkline',
        accent: '#56B4E9',
      },
    ],
  },
  {
    group: 'Operational Efficiency',
    cards: [
      {
        title: 'OR Utilisation',
        desc: 'Only 65.9% of OR time is actual surgery. Setup and teardown breakdown by department reveals operational improvement targets.',
        tab: 'or_util',
        accent: '#0072B2',
      },
      {
        title: 'ICU Bed-Day Burden',
        desc: 'Which departments consume the most ICU resources? Neurosurgery accounts for 34% of all ICU bed-days despite 7.8% of volume.',
        tab: 'icu_burden',
        accent: '#D55E00',
      },
      {
        title: 'Length of Stay Patterns',
        desc: 'LOS distributions by department and outcome. Identify long-tail cases driving bed occupancy and discharge planning challenges.',
        tab: 'los',
        accent: '#009E73',
      },
    ],
  },
];

export default function LandingPage({ onNavigate }) {
  return (
    <div style={{ animation: 'fadeIn 0.6s ease' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '48px 24px 40px', maxWidth: 720, margin: '0 auto' }}>
        <div style={{
          display: 'inline-block', background: '#e3eef7', color: '#1d5fa0',
          fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
          padding: '5px 14px', borderRadius: 20, marginBottom: 20,
        }}>
          Public Health Analytics Dashboard
        </div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 34, fontWeight: 600, lineHeight: 1.25, color: 'var(--text)', marginBottom: 14 }}>
          Surgical Risk &amp; Resource Analysis
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text-2)', maxWidth: 620, margin: '0 auto' }}>
          Explore patterns across {fmtNum(t.total_ops)} operations at Seoul National University Hospital.
          Identify departmental risk profiles, resource consumption patterns, and operational efficiency targets.
        </p>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 36 }}>
        {[
          { label: 'Total Operations', value: fmtNum(t.total_ops), color: 'var(--text)' },
          { label: 'Overall Mortality', value: `${t.overall_mortality_pct}%`, color: OUTCOME_COLORS.Died },
          { label: 'ICU Admission Rate', value: `${t.overall_icu_pct}%`, color: OUTCOME_COLORS.ICU },
          { label: 'Emergency Rate', value: `${t.overall_emergency_pct}%`, color: 'var(--text)' },
        ].map(s => (
          <div className="card" key={s.label} style={{ textAlign: 'center', padding: '16px 12px' }}>
            <div className="label" style={{ marginBottom: 4 }}>{s.label}</div>
            <div className="big-num" style={{ color: s.color, fontSize: 24 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Grouped sections */}
      {SECTIONS.map(section => (
        <div key={section.group} style={{ marginBottom: 28 }}>
          <div style={{
            fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: 'var(--text-3)', marginBottom: 10, paddingLeft: 2,
          }}>{section.group}</div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: section.cards.length <= 2 ? '1fr 1fr' : section.cards.length === 3 ? '1fr 1fr 1fr' : 'repeat(4, 1fr)',
            gap: 12,
          }}>
            {section.cards.map((c, i) => (
              <button
                key={c.tab}
                onClick={() => onNavigate(c.tab)}
                style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border-light)',
                  borderRadius: 8, padding: '18px 16px', textAlign: 'left', cursor: 'pointer',
                  transition: 'border-color 0.2s, box-shadow 0.2s', fontFamily: 'var(--font)',
                  borderTop: `3px solid ${c.accent}`,
                  animation: `fadeSlideUp 0.4s ease ${0.05 + i * 0.04}s both`,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = c.accent;
                  e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-light)';
                  e.currentTarget.style.borderTopColor = c.accent;
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
                  {c.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-3)', lineHeight: 1.5 }}>{c.desc}</div>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Methodology note */}
      <div className="card" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-light)', padding: '18px 22px', marginTop: 8 }}>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontWeight: 600, marginBottom: 6, color: 'var(--text)' }}>
          Data &amp; Methodology
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.7 }}>
          VitalDB Open Dataset: {fmtNum(t.total_ops)} operations across 99,886 patients at Seoul National University Hospital.
          Single-centre, all-Asian cohort. Anonymised timestamps (relative minutes from admission, not absolute dates).
          Logistic regression models trained on 80/20 split with class_weight=balanced.
          All visualisations follow Tamara Munzner's <em>Visualization Analysis and Design</em> framework.
          <strong> Not for clinical decision-making.</strong>
        </div>
      </div>
    </div>
  );
}
