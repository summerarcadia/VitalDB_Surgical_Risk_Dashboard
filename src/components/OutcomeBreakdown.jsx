import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import data from '../data/precomputed.json';
import { fmtPct, fmtNum } from '../theme.js';

/*
 * Outcome Breakdown - FIXED
 *
 * Fixes:
 * 1. Color consistency: Routine = sky blue (#56B4E9) EVERYWHERE (was green in summary cards)
 * 2. Added note about 90+ age band being absent from data
 * 3. Tooltip colors match bar colors exactly
 *
 * Munzner: Stacked bar for part-to-whole (Ch. 7), small multiples (Ch. 12),
 * luminance-ordered outcome colors (Ch. 10).
 */

// CONSISTENT color mapping: same 3 colors used in every chart, tooltip, legend, and summary card
const COLORS = {
  routine_pct: '#56B4E9',        // sky blue - CONSISTENT
  icu_survived_pct: '#D55E00',   // vermillion
  died_pct: '#882255',           // wine
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 6, padding: '10px 14px', fontSize: 12, fontFamily: 'IBM Plex Sans', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{d.dept || d.asa || d.age_band}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 14px' }}>
        {/* Colors match the bar chart exactly */}
        <span style={{ color: COLORS.died_pct }}>Died</span>
        <span className="mono">{fmtPct(d.died_pct)} ({fmtNum(d.died)})</span>
        <span style={{ color: COLORS.icu_survived_pct }}>ICU (survived)</span>
        <span className="mono">{fmtPct(d.icu_survived_pct)} ({fmtNum(d.icu_survived)})</span>
        <span style={{ color: COLORS.routine_pct }}>Routine</span>
        <span className="mono">{fmtPct(d.routine_pct)} ({fmtNum(d.routine)})</span>
        <span style={{ color: 'var(--text-3)' }}>Total</span>
        <span className="mono">{fmtNum(d.cases)}</span>
      </div>
    </div>
  );
}

function OutcomeChart({ chartData, dataKey, title, subtitle, height, footnote }) {
  return (
    <div className="card mb-20">
      <div className="card-title">{title}</div>
      <div className="card-sub">{subtitle}</div>
      <ResponsiveContainer width="100%" height={height || 320}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
          <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => `${v}%`} domain={[0, 100]} />
          <YAxis type="category" dataKey={dataKey} fontSize={11} fontFamily="IBM Plex Sans" width={110} tick={{ fill: '#4a4a4a' }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="routine_pct" name="Routine" stackId="a" fill={COLORS.routine_pct} />
          <Bar dataKey="icu_survived_pct" name="ICU (survived)" stackId="a" fill={COLORS.icu_survived_pct} />
          <Bar dataKey="died_pct" name="Died" stackId="a" fill={COLORS.died_pct} radius={[0, 3, 3, 0]} />
        </BarChart>
      </ResponsiveContainer>
      {footnote && (
        <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8, fontStyle: 'italic' }}>{footnote}</div>
      )}
    </div>
  );
}

export default function OutcomeBreakdown() {
  // Calculate routine percentage consistently
  const routinePct = (100 - data.totals.overall_icu_pct).toFixed(1);

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid var(--cat-2)' }}>
        <div className="card-title">Surgical Outcome Proportions</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Every operation ends in one of three outcomes: routine discharge, ICU admission (survived),
          or in-hospital death. The proportions vary dramatically across departments, ASA scores,
          and age bands. Cardiothoracic Surgery surgery sends nearly 56% of patients to ICU while
          Ophthalmology is virtually 100% routine. ASA 4+ patients face over 13% mortality.
        </p>
      </div>

      {/* Summary - FIXED: all colors consistent with chart */}
      <div className="grid-3 mb-20">
        <div className="card" style={{ padding: 16 }}>
          <div className="label">Routine Discharge</div>
          <div className="big-num" style={{ color: COLORS.routine_pct }}>{routinePct}%</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>of all operations</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">ICU Admission</div>
          <div className="big-num" style={{ color: COLORS.icu_survived_pct }}>{fmtPct(data.totals.overall_icu_pct)}</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{fmtNum(data.totals.total_icu)} patients</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">In-Hospital Death</div>
          <div className="big-num" style={{ color: COLORS.died_pct }}>{fmtPct(data.totals.overall_mortality_pct)}</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{fmtNum(data.totals.total_deaths)} patients</div>
        </div>
      </div>

      {/* Legend - FIXED: consistent colors */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 8, fontSize: 12 }}>
        {[
          { color: COLORS.routine_pct, label: 'Routine discharge' },
          { color: COLORS.icu_survived_pct, label: 'ICU admission (survived)' },
          { color: COLORS.died_pct, label: 'In-hospital death' },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 12, height: 12, borderRadius: 2, background: l.color }} />
            <span style={{ color: 'var(--text-2)' }}>{l.label}</span>
          </div>
        ))}
      </div>

      {/* By Department */}
      <OutcomeChart
        chartData={data.outcome_by_dept}
        dataKey="dept"
        title="By Department"
        subtitle="Sorted by mortality rate. Cardiothoracic Surgery and Neurosurgery dominate the non-routine outcomes."
        height={340}
      />

      <div className="grid-2">
        {/* By ASA */}
        <OutcomeChart
          chartData={data.outcome_by_asa}
          dataKey="asa"
          title="By ASA Score"
          subtitle="ASA 3+ marks the inflection point where ICU and death become substantial."
          height={240}
        />

        {/* By Age - with 90+ footnote */}
        <OutcomeChart
          chartData={data.outcome_by_age}
          dataKey="age_band"
          title="By Age Band"
          subtitle="Steady increase in non-routine outcomes with age. 80-90 has the highest mortality proportion."
          height={280}
          footnote="Note: The dataset does not include a 90+ age band. The 80-90 band is the oldest group available, containing 8,109 cases. Patients over 90 may be included in the 80-90 band or excluded from the dataset."
        />
      </div>
    </div>
  );
}
