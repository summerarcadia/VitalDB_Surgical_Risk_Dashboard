import data from '../data/precomputed.json';
import { fmtNum, CATEGORICAL } from '../theme.js';

/*
 * Length of Stay Distribution
 *
 * Munzner: Box plot with position encoding median and quartiles (Ch. 5).
 * Grouped bars for LOS by outcome category (Ch. 7).
 * Sorted by median LOS for pattern recognition.
 */

const losData = data.los_by_dept;

// SVG box plot
const BW = 680;
const BL = 160;
const BR = 40;
const BT = 25;
const rowH = 38;
const BH = losData.length * rowH + 55;
const plotW = BW - BL - BR;
const maxLOS = 40; // days

function losX(days) { return BL + (Math.min(days, maxLOS) / maxLOS) * plotW; }

export default function LosTab() {
  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #009E73' }}>
        <div className="card-title">Length of Stay: Department Patterns</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Length of stay varies dramatically by department, from a median of {losData[losData.length - 1].median} days
          in {losData[losData.length - 1].dept} to {losData[0].median} days in {losData[0].dept}.
          Understanding these patterns helps with bed management, discharge planning, and resource allocation.
        </p>
      </div>

      {/* Box plot */}
      <div className="card mb-20">
        <div className="card-title">LOS Distribution by Department</div>
        <div className="card-sub">
          Box plot: median (thick line), IQR (25th-75th), whiskers (10th-90th percentile).
          Sorted by median LOS. Departments with longer stays drive higher bed occupancy.
        </div>
        <svg viewBox={`0 0 ${BW} ${BH}`} style={{ width: '100%', height: 'auto' }}>
          {/* Gridlines */}
          {[0, 5, 10, 15, 20, 25, 30, 35, 40].map(d => (
            <g key={d}>
              <line x1={losX(d)} y1={BT} x2={losX(d)} y2={BH - 30}
                stroke="#eaeae6" strokeWidth={1} strokeDasharray={d === 0 ? 'none' : '3,3'} />
              <text x={losX(d)} y={BH - 15} textAnchor="middle"
                fontSize={9} fill="#888" fontFamily="IBM Plex Mono">{d}d</text>
            </g>
          ))}

          {losData.map((d, i) => {
            const y = BT + i * rowH;
            const cy = y + rowH / 2;
            const boxH = 16;
            const color = CATEGORICAL[i % CATEGORICAL.length];

            return (
              <g key={d.dept}>
                {i % 2 === 0 && <rect x={0} y={y} width={BW} height={rowH} fill="#fafaf8" />}
                <text x={BL - 10} y={cy} textAnchor="end" dominantBaseline="middle"
                  fontSize={11} fontFamily="IBM Plex Sans" fill="var(--text-2)">{d.dept}</text>

                {/* Whisker: p10 to p90 */}
                <line x1={losX(d.p10)} y1={cy} x2={losX(d.p90)} y2={cy}
                  stroke={color} strokeWidth={1.5} />
                <line x1={losX(d.p10)} y1={cy - 5} x2={losX(d.p10)} y2={cy + 5} stroke={color} strokeWidth={1.5} />
                <line x1={losX(d.p90)} y1={cy - 5} x2={losX(d.p90)} y2={cy + 5} stroke={color} strokeWidth={1.5} />

                {/* Box: Q25 to Q75 */}
                <rect x={losX(d.q25)} y={cy - boxH / 2} width={losX(d.q75) - losX(d.q25)} height={boxH}
                  fill={color} opacity={0.2} stroke={color} strokeWidth={1.5} rx={2} />

                {/* Median */}
                <line x1={losX(d.median)} y1={cy - boxH / 2 - 2} x2={losX(d.median)} y2={cy + boxH / 2 + 2}
                  stroke={color} strokeWidth={2.5} />

                <text x={losX(d.median)} y={cy - boxH / 2 - 6} textAnchor="middle"
                  fontSize={9} fontFamily="IBM Plex Mono" fill={color} fontWeight={600}>
                  {d.median}d
                </text>
              </g>
            );
          })}

          <text x={BL + plotW / 2} y={BH - 2} textAnchor="middle"
            fontSize={11} fill="var(--text-2)" fontFamily="IBM Plex Sans">
            Length of Stay (days)
          </text>
        </svg>
      </div>

      {/* LOS by outcome */}
      <div className="card mb-20">
        <div className="card-title">Median LOS by Outcome</div>
        <div className="card-sub">
          How long patients stay depending on whether they were routine discharge, ICU admission, or died in hospital.
          ICU and mortality cases have substantially longer stays.
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)' }}>
                <th style={thS}>Department</th>
                <th style={thR}>Cases</th>
                <th style={thR}>Overall Median</th>
                <th style={{ ...thR, color: '#56B4E9' }}>Routine</th>
                <th style={{ ...thR, color: '#D55E00' }}>ICU (survived)</th>
                <th style={{ ...thR, color: '#882255' }}>Died</th>
              </tr>
            </thead>
            <tbody>
              {losData.map(d => (
                <tr key={d.dept} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '6px 8px', color: 'var(--text-2)', fontWeight: 500 }}>{d.dept}</td>
                  <td className="mono" style={tdR}>{fmtNum(d.cases)}</td>
                  <td className="mono" style={{ ...tdR, fontWeight: 600 }}>{d.median}d</td>
                  <td className="mono" style={tdR}>{d.routine_median}d</td>
                  <td className="mono" style={tdR}>{d.icu_median}d</td>
                  <td className="mono" style={tdR}>{d.died_median}d</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visual: P90 comparison */}
      <div className="card">
        <div className="card-title" style={{ fontSize: 14 }}>P90 Length of Stay</div>
        <div className="card-sub">
          The 90th percentile shows the "long tail" cases that consume disproportionate bed resources.
          Cardiothoracic Surgery and Neurosurgery have the longest tails.
        </div>
        {[...losData].sort((a, b) => b.p90 - a.p90).map((d, i) => (
          <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
            <div style={{ width: 150, fontSize: 12, textAlign: 'right', color: 'var(--text-2)', flexShrink: 0 }}>{d.dept}</div>
            <div style={{ flex: 1, height: 16, background: 'var(--bg-muted)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${(d.p90 / losData.reduce((m, x) => Math.max(m, x.p90), 0)) * 100}%`,
                background: '#009E73', borderRadius: 2,
              }} />
            </div>
            <div className="mono" style={{ width: 45, fontSize: 11, textAlign: 'right', color: 'var(--text-2)' }}>
              {d.p90}d
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const thS = { textAlign: 'left', padding: '6px 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-3)' };
const thR = { ...thS, textAlign: 'right' };
const tdR = { padding: '6px 8px', textAlign: 'right' };
