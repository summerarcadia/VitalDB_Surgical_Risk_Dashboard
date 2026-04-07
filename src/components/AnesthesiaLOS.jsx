import { useState } from 'react';
import data from '../data/precomputed.json';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CATEGORICAL, fmtPct, fmtNum } from '../theme.js';

/*
 * Anaesthesia-LOS Connection - FIXED
 *
 * Fixes:
 * 1. Added department breakdown toggle (by dept within each anaesthesia type)
 * 2. Fixed Y-axis increments: whole number percentages, not decimals
 * 3. Added caveat about Regional's tiny sample size (n=162)
 * 4. Consistent color usage
 *
 * Munzner: Box-plot-style chart (Ch. 5), bar charts (Ch. 7),
 * small multiples by department (Ch. 12).
 */

const anStats = data.anesthesia_los;
const anByDept = data.anesthesia_los_by_dept;

// SVG box plot dimensions
const BOX_W = 600;
const BL = 100;
const BR = 30;
const BT = 20;
const BB = 30;
const plotW = BOX_W - BL - BR;
const maxLOS = 30;

function losX(days) {
  return BL + (Math.min(days, maxLOS) / maxLOS) * plotW;
}

// Group department data by anaesthesia type
const deptByType = {};
anByDept.forEach(d => {
  if (!deptByType[d.type]) deptByType[d.type] = [];
  deptByType[d.type].push(d);
});

export default function AnesthesiaLOS() {
  const [showDeptBreakdown, setShowDeptBreakdown] = useState(false);
  const colors = { General: '#0072B2', MAC: '#009E73', Neuraxial: '#E69F00', Regional: '#CC79A7' };
  const rowH = 35;

  const tog = (active) => ({
    background: active ? 'var(--accent)' : 'var(--bg-card)',
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 4, color: active ? '#fff' : 'var(--text-2)',
    padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontWeight: active ? 600 : 400, fontFamily: 'var(--font)',
  });

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid var(--cat-2)' }}>
        <div className="card-title">The Anaesthesia-Length of Stay Connection</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          MAC cases have a median stay of {anStats.find(a=>a.type==='MAC')?.median} days while General anaesthesia
          cases stay a median of {anStats.find(a=>a.type==='General')?.median} days and Neuraxial cases {anStats.find(a=>a.type==='Neuraxial')?.median} days.
          This largely reflects case selection (MAC is used for minor day procedures) rather than a causal effect
          of anaesthesia type on recovery.
        </p>
      </div>

      {/* Box plot */}
      <div className="card mb-20">
        <div className="card-title">Length of Stay Distribution by Anaesthesia Type</div>
        <div className="card-sub">
          Box plot: line marks the median, box spans IQR (25th-75th percentile), whiskers extend to 10th-90th.
        </div>

        <svg viewBox={`0 0 ${BOX_W} ${BT + anStats.length * rowH + BB}`} style={{ width: '100%', height: 'auto' }}>
          {[0, 5, 10, 15, 20, 25, 30].map(d => (
            <g key={d}>
              <line x1={losX(d)} y1={BT} x2={losX(d)} y2={BT + anStats.length * rowH}
                stroke="#eaeae6" strokeWidth={1} strokeDasharray={d === 0 ? 'none' : '3,3'} />
              <text x={losX(d)} y={BT + anStats.length * rowH + 15} textAnchor="middle"
                fontSize={10} fill="#888" fontFamily="IBM Plex Mono">{d}d</text>
            </g>
          ))}

          {anStats.map((a, i) => {
            const y = BT + i * rowH;
            const cy = y + rowH / 2;
            const boxH = 16;
            const color = colors[a.type] || '#888';
            const isSmall = a.cases < 200;

            return (
              <g key={a.type}>
                <text x={BL - 10} y={cy} textAnchor="end" dominantBaseline="middle"
                  fontSize={12} fontFamily="IBM Plex Sans" fill="var(--text-2)" fontWeight={500}>
                  {a.type}
                </text>

                <line x1={losX(a.p10)} y1={cy} x2={losX(a.p90)} y2={cy}
                  stroke={color} strokeWidth={1.5} opacity={isSmall ? 0.5 : 1} />
                <line x1={losX(a.p10)} y1={cy - 5} x2={losX(a.p10)} y2={cy + 5} stroke={color} strokeWidth={1.5} opacity={isSmall ? 0.5 : 1} />
                <line x1={losX(a.p90)} y1={cy - 5} x2={losX(a.p90)} y2={cy + 5} stroke={color} strokeWidth={1.5} opacity={isSmall ? 0.5 : 1} />

                <rect x={losX(a.q25)} y={cy - boxH / 2} width={losX(a.q75) - losX(a.q25)} height={boxH}
                  fill={color} opacity={isSmall ? 0.12 : 0.25} stroke={color} strokeWidth={1.5} rx={2} />

                <line x1={losX(a.median)} y1={cy - boxH / 2 - 2} x2={losX(a.median)} y2={cy + boxH / 2 + 2}
                  stroke={color} strokeWidth={2.5} />

                <text x={losX(a.median)} y={cy - boxH / 2 - 6} textAnchor="middle"
                  fontSize={9} fontFamily="IBM Plex Mono" fill={color} fontWeight={600}>
                  {a.median}d
                </text>

                <text x={losX(a.p90) + 8} y={cy} dominantBaseline="middle"
                  fontSize={9} fill="#888" fontFamily="IBM Plex Mono">
                  n={fmtNum(a.cases)}{isSmall ? ' *' : ''}
                </text>
              </g>
            );
          })}

          <text x={BL + plotW / 2} y={BT + anStats.length * rowH + 28} textAnchor="middle"
            fontSize={11} fill="var(--text-2)" fontFamily="IBM Plex Sans">
            Length of Stay (days)
          </text>
        </svg>
      </div>

      {/* Mortality and ICU comparison - FIXED: whole number tick increments */}
      <div className="grid-2 mb-20">
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>Mortality by Anaesthesia Type</div>
          <div className="card-sub">Higher mortality in General reflects case acuity, not causation</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={anStats} margin={{ top: 5, right: 20, bottom: 5, left: 10 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
              <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono"
                tickFormatter={v => `${Math.round(v)}%`}
                ticks={[0, 1, 2, 3, 4]}
                domain={[0, 4]} />
              <YAxis type="category" dataKey="type" fontSize={12} fontFamily="IBM Plex Sans" width={80} />
              <Tooltip
                formatter={v => [`${v.toFixed(2)}%`, 'Mortality']}
                contentStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="mortality_pct" radius={[0, 3, 3, 0]}>
                {anStats.map((a) => <Cell key={a.type} fill={colors[a.type] || '#888'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>ICU Admission by Anaesthesia Type</div>
          <div className="card-sub">General anaesthesia cases are far more likely to require ICU</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={anStats} margin={{ top: 5, right: 20, bottom: 5, left: 10 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
              <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono"
                tickFormatter={v => `${Math.round(v)}%`}
                ticks={[0, 3, 6, 9, 12, 15]}
                domain={[0, 15]} />
              <YAxis type="category" dataKey="type" fontSize={12} fontFamily="IBM Plex Sans" width={80} />
              <Tooltip
                formatter={v => [`${v.toFixed(2)}%`, 'ICU']}
                contentStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="icu_pct" radius={[0, 3, 3, 0]}>
                {anStats.map((a) => <Cell key={a.type} fill={colors[a.type] || '#888'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regional anaesthesia caveat */}
      <div className="card mb-20" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-light)', padding: '16px 20px' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>Why does Regional anaesthesia show higher mortality?</div>
        <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6 }}>
          Regional anaesthesia has only <strong>162 cases</strong> in this dataset, making its 3.7% mortality rate statistically unreliable
          (that is roughly 6 deaths). The high rate likely reflects <em>selection bias</em>: Regional was chosen for specific, possibly
          higher-acuity patients (e.g. patients too frail for general anaesthesia). This does not mean Regional anaesthesia
          <em> causes</em> higher mortality.
        </div>
      </div>

      {/* Department breakdown toggle */}
      <div style={{ marginBottom: 12 }}>
        <button style={tog(showDeptBreakdown)} onClick={() => setShowDeptBreakdown(!showDeptBreakdown)}>
          {showDeptBreakdown ? 'Hide' : 'Show'} Department Breakdown
        </button>
      </div>

      {showDeptBreakdown && (
        <div className="grid-2">
          {Object.entries(deptByType)
            .filter(([type, depts]) => depts.length > 1)
            .map(([type, depts]) => (
            <div className="card mb-20" key={type}>
              <div className="card-title" style={{ fontSize: 14, color: colors[type] }}>{type} Anaesthesia by Department</div>
              <div className="card-sub">Median length of stay varies significantly within the same anaesthesia type</div>
              {depts
                .sort((a, b) => b.median - a.median)
                .map(d => {
                  const maxMed = Math.max(...depts.map(x => x.median));
                  return (
                    <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                      <div style={{ width: 100, fontSize: 12, textAlign: 'right', color: 'var(--text-2)', flexShrink: 0 }}>{d.dept}</div>
                      <div style={{ flex: 1, height: 14, background: 'var(--bg-muted)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(d.median / maxMed) * 100}%`, background: colors[type], opacity: 0.6, borderRadius: 2 }} />
                      </div>
                      <div className="mono" style={{ width: 65, fontSize: 11, textAlign: 'right', color: 'var(--text-3)' }}>
                        {d.median}d (n={fmtNum(d.cases)})
                      </div>
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
