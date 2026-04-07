import { useState } from 'react';
import data from '../data/precomputed.json';
import { fmtPct, fmtNum, CATEGORICAL } from '../theme.js';

/*
 * Radar Chart: Department Profiles
 *
 * Munzner caveat: Radial layouts are harder to judge than linear (Ch. 7).
 * Justified here as a "shape comparison" tool where the goal is pattern
 * recognition (which departments have similar profiles) rather than
 * precise value reading. Values are also shown in a table below.
 */

const radarData = data.radar_dept.filter(d => d.cases >= 100);

const METRICS = [
  { key: 'norm_mortality', label: 'Mortality', rawKey: 'mortality', unit: '%' },
  { key: 'norm_icu_rate', label: 'ICU Rate', rawKey: 'icu_rate', unit: '%' },
  { key: 'norm_emergency_rate', label: 'Emergency Rate', rawKey: 'emergency_rate', unit: '%' },
  { key: 'norm_median_or_hours', label: 'OR Duration', rawKey: 'median_or_hours', unit: 'h' },
];

const CX = 200;
const CY = 200;
const R = 150;
const LEVELS = 5;

function polarToCart(angle, radius) {
  const rad = (angle - 90) * Math.PI / 180;
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
}

function RadarChart({ departments, colors }) {
  const angleStep = 360 / METRICS.length;

  return (
    <svg viewBox="0 0 400 400" style={{ width: '100%', maxWidth: 400, height: 'auto' }}>
      {/* Grid circles */}
      {Array.from({ length: LEVELS }, (_, i) => {
        const r = R * ((i + 1) / LEVELS);
        const points = METRICS.map((_, j) => {
          const p = polarToCart(j * angleStep, r);
          return `${p.x},${p.y}`;
        }).join(' ');
        return <polygon key={i} points={points} fill="none" stroke="#eaeae6" strokeWidth={1} />;
      })}

      {/* Axis lines and labels */}
      {METRICS.map((m, i) => {
        const end = polarToCart(i * angleStep, R);
        const labelPos = polarToCart(i * angleStep, R + 20);
        return (
          <g key={m.key}>
            <line x1={CX} y1={CY} x2={end.x} y2={end.y} stroke="#d8d8d4" strokeWidth={1} />
            <text x={labelPos.x} y={labelPos.y} textAnchor="middle" dominantBaseline="middle"
              fontSize={11} fontFamily="IBM Plex Sans" fill="var(--text-2)" fontWeight={500}>
              {m.label}
            </text>
          </g>
        );
      })}

      {/* Data polygons */}
      {departments.map((dept, di) => {
        const d = radarData.find(r => r.dept === dept);
        if (!d) return null;
        const points = METRICS.map((m, i) => {
          const val = d[m.key] || 0;
          const r = (val / 100) * R;
          const p = polarToCart(i * angleStep, r);
          return `${p.x},${p.y}`;
        }).join(' ');

        return (
          <g key={dept}>
            <polygon points={points} fill={colors[di]} fillOpacity={0.15} stroke={colors[di]} strokeWidth={2} />
            {METRICS.map((m, i) => {
              const val = d[m.key] || 0;
              const r = (val / 100) * R;
              const p = polarToCart(i * angleStep, r);
              return <circle key={m.key} cx={p.x} cy={p.y} r={4} fill={colors[di]} stroke="#fff" strokeWidth={1.5} />;
            })}
          </g>
        );
      })}
    </svg>
  );
}

export default function RadarTab() {
  const [dept1, setDept1] = useState('General Surgery');
  const [dept2, setDept2] = useState('Cardiothoracic Surgery');

  const deptOptions = radarData.map(d => d.dept);
  const colors = ['#0072B2', '#D55E00'];

  const d1 = radarData.find(d => d.dept === dept1);
  const d2 = radarData.find(d => d.dept === dept2);

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #CC79A7' }}>
        <div className="card-title">Department Risk Profiles</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Compare the risk profile of two departments side by side. Each axis represents a different
          metric, normalised so the department with the highest value reaches the outer edge.
          A larger shape means higher risk across more dimensions.
        </p>
      </div>

      {/* Department selectors */}
      <div className="card mb-20">
        <div style={{ display: 'flex', gap: 24, marginBottom: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: colors[0], marginBottom: 4 }}>DEPARTMENT 1</div>
            <select value={dept1} onChange={e => setDept1(e.target.value)}
              style={{ padding: '6px 10px', fontSize: 13, borderRadius: 4, border: `2px solid ${colors[0]}`, fontFamily: 'var(--font)', minWidth: 200 }}>
              {deptOptions.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: colors[1], marginBottom: 4 }}>DEPARTMENT 2</div>
            <select value={dept2} onChange={e => setDept2(e.target.value)}
              style={{ padding: '6px 10px', fontSize: 13, borderRadius: 4, border: `2px solid ${colors[1]}`, fontFamily: 'var(--font)', minWidth: 200 }}>
              {deptOptions.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <RadarChart departments={[dept1, dept2]} colors={colors} />
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 8, fontSize: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 14, height: 3, background: colors[0], borderRadius: 1 }} />
            <span style={{ color: colors[0], fontWeight: 600 }}>{dept1}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 14, height: 3, background: colors[1], borderRadius: 1 }} />
            <span style={{ color: colors[1], fontWeight: 600 }}>{dept2}</span>
          </div>
        </div>
      </div>

      {/* Raw values table */}
      {d1 && d2 && (
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>Raw Values</div>
          <div className="card-sub">Exact numbers behind the radar chart</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)' }}>
                <th style={thS}>Metric</th>
                <th style={{ ...thR, color: colors[0] }}>{dept1}</th>
                <th style={{ ...thR, color: colors[1] }}>{dept2}</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={tdL}>Cases</td>
                <td className="mono" style={tdR}>{fmtNum(d1.cases)}</td>
                <td className="mono" style={tdR}>{fmtNum(d2.cases)}</td>
              </tr>
              {METRICS.map(m => (
                <tr key={m.rawKey} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={tdL}>{m.label}</td>
                  <td className="mono" style={tdR}>{d1[m.rawKey]}{m.unit}</td>
                  <td className="mono" style={tdR}>{d2[m.rawKey]}{m.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const thS = { textAlign: 'left', padding: '6px 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-3)' };
const thR = { ...thS, textAlign: 'right' };
const tdL = { padding: '6px 8px', color: 'var(--text-2)' };
const tdR = { padding: '6px 8px', textAlign: 'right' };
