import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import data from '../data/precomputed.json';
import { CATEGORICAL, fmtPct, fmtNum } from '../theme.js';

/*
 * OR Efficiency Analysis
 *
 * Histogram removed: the distribution of surgery lengths is not actionable
 * for patients since every surgery type has different expected durations.
 * Focus is on: box plots by department, quartile outcomes, and personal input.
 *
 * Munzner: Box plots (Ch. 5), bar charts with aligned baselines (Ch. 7),
 * popout for user's quartile (Ch. 5).
 */

const orDept = data.or_by_dept;
const orQ = data.or_quartiles;

// Quartile boundaries in minutes
function getQuartile(minutes) {
  if (minutes <= 85) return 0;
  if (minutes <= 130) return 1;
  if (minutes <= 210) return 2;
  return 3;
}

// Box plot SVG - x-axis in hours
const BW = 750;
const BH = orDept.length * 38 + 60;
const BL = 175;
const BR = 40;
const BT = 25;
const plotW = BW - BL - BR;
const maxDur = 10; // hours

function durX(min) { return BL + (Math.min(min / 60, maxDur) / maxDur) * plotW; }

export default function OrEfficiency() {
  const [userDuration, setUserDuration] = useState('');

  const userMin = useMemo(() => {
    const h = parseFloat(userDuration);
    return h > 0 ? h * 60 : null;
  }, [userDuration]);

  const userQuartile = userMin !== null ? getQuartile(userMin) : null;
  const userQuartileData = userQuartile !== null ? orQ[userQuartile] : null;

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid var(--cat-5)' }}>
        <div className="card-title">Operating Room Duration and Outcomes</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          OR duration serves as a proxy for case complexity. The longest quartile of cases
          carries 2.16% mortality and a 33.4% ICU admission rate, compared to 0.58% mortality and 1.0% ICU
          in the shortest quartile. Cardiothoracic Surgery and Neurosurgery have the longest median OR times.
        </p>
      </div>

      {/* Personal quartile input */}
      <div className="card mb-20" style={{ borderLeft: '4px solid #0072B2' }}>
        <div className="card-title" style={{ fontSize: 15 }}>Highlight a Duration</div>
        <div className="card-sub" style={{ marginBottom: 12 }}>
          Enter a surgery duration to see which quartile it falls in and the associated outcomes.
        </div>
        <div className="bmi-input-row">
          <label>Expected duration:</label>
          <input type="number" placeholder="hours" value={userDuration} onChange={e => setUserDuration(e.target.value)}
            min={0} max={20} step={0.5} style={{ width: 90 }} />
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>hours</span>
          {userQuartileData && (
            <div style={{ marginLeft: 16, display: 'flex', alignItems: 'center', gap: 8, animation: 'fadeIn 0.3s ease' }}>
              <div style={{
                background: userQuartile === 3 ? '#882255' : '#0072B2',
                color: '#fff',
                padding: '4px 12px',
                borderRadius: 4,
                fontSize: 13,
                fontWeight: 600,
              }}>
                {userQuartileData.label}
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-2)' }}>
                Mortality: {fmtPct(userQuartileData.mortality_pct)} &middot; ICU: {fmtPct(userQuartileData.icu_pct)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Box plots by department - x-axis in hours */}
      <div className="card mb-20">
        <div className="card-title">OR Duration by Department</div>
        <div className="card-sub">
          Box plot: median (thick line), IQR box (25th-75th), whiskers (10th-90th).
          Sorted by median duration. X-axis in hours.
        </div>
        <svg viewBox={`0 0 ${BW} ${BH}`} style={{ width: '100%', height: 'auto' }}>
          {/* Gridlines in hour increments */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(h => {
            const m = h * 60;
            return (
              <g key={h}>
                <line x1={durX(m)} y1={BT} x2={durX(m)} y2={BH - 30}
                  stroke="#eaeae6" strokeWidth={1} strokeDasharray={h === 0 ? 'none' : '3,3'} />
                <text x={durX(m)} y={BH - 15} textAnchor="middle" fontSize={9} fill="#888" fontFamily="IBM Plex Mono">
                  {h}h
                </text>
              </g>
            );
          })}

          {/* User duration line */}
          {userMin && (
            <g>
              <line x1={durX(userMin)} y1={BT} x2={durX(userMin)} y2={BH - 30}
                stroke="#0072B2" strokeWidth={2} strokeDasharray="6,3" />
              <text x={durX(userMin)} y={BT - 5} textAnchor="middle" fontSize={10} fill="#0072B2" fontWeight={600} fontFamily="IBM Plex Mono">
                You: {userDuration}h
              </text>
            </g>
          )}

          {orDept.map((d, i) => {
            const y = BT + i * 38;
            const cy = y + 19;
            const color = CATEGORICAL[i % CATEGORICAL.length];
            const boxH = 16;
            return (
              <g key={d.dept}>
                {i % 2 === 0 && <rect x={0} y={y} width={BW} height={38} fill="#fafaf8" />}
                <text x={BL - 10} y={cy} textAnchor="end" dominantBaseline="middle"
                  fontSize={11} fontFamily="IBM Plex Sans" fill="var(--text-2)">{d.dept}</text>

                <line x1={durX(d.p10)} y1={cy} x2={durX(d.p90)} y2={cy} stroke={color} strokeWidth={1.5} />
                <line x1={durX(d.p10)} y1={cy-5} x2={durX(d.p10)} y2={cy+5} stroke={color} strokeWidth={1.5} />
                <line x1={durX(d.p90)} y1={cy-5} x2={durX(d.p90)} y2={cy+5} stroke={color} strokeWidth={1.5} />

                <rect x={durX(d.q25)} y={cy - boxH/2} width={durX(d.q75) - durX(d.q25)} height={boxH}
                  fill={color} opacity={0.2} stroke={color} strokeWidth={1.5} rx={2} />

                <line x1={durX(d.median)} y1={cy - boxH/2 - 2} x2={durX(d.median)} y2={cy + boxH/2 + 2}
                  stroke={color} strokeWidth={2.5} />

                <text x={durX(d.median)} y={cy - boxH/2 - 6} textAnchor="middle"
                  fontSize={9} fontFamily="IBM Plex Mono" fill={color} fontWeight={600}>
                  {(d.median/60).toFixed(1)}h
                </text>
              </g>
            );
          })}

          <text x={BL + plotW/2} y={BH - 2} textAnchor="middle"
            fontSize={11} fill="var(--text-2)" fontFamily="IBM Plex Sans">
            OR Duration (hours)
          </text>
        </svg>
      </div>

      {/* Mortality and ICU by OR quartile - single color, user highlight */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>Mortality by OR Duration Quartile</div>
          <div className="card-sub">Longer cases have 3.7x the mortality of shortest cases</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={orQ} margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" />
              <XAxis dataKey="label" fontSize={11} fontFamily="IBM Plex Sans" />
              <YAxis fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => `${v}%`} />
              <Tooltip formatter={v => [`${v}%`]} contentStyle={{ fontSize: 12 }} />
              <Bar dataKey="mortality_pct" name="Mortality" fill="#882255" radius={[3, 3, 0, 0]}>
                {orQ.map((q, i) => (
                  <Cell key={i}
                    fill="#882255"
                    stroke={userQuartile === i ? '#0072B2' : 'none'}
                    strokeWidth={userQuartile === i ? 3 : 0}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          {userQuartile !== null && (
            <div style={{ fontSize: 11, color: '#0072B2', fontWeight: 600, textAlign: 'center', marginTop: 4 }}>
              Selected duration falls in {orQ[userQuartile].label}
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>ICU Rate by OR Duration Quartile</div>
          <div className="card-sub">Q4 cases: 33.4% ICU admission vs 1.0% in Q1</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={orQ} margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" />
              <XAxis dataKey="label" fontSize={11} fontFamily="IBM Plex Sans" />
              <YAxis fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => `${v}%`} />
              <Tooltip formatter={v => [`${v}%`]} contentStyle={{ fontSize: 12 }} />
              <Bar dataKey="icu_pct" name="ICU Rate" fill="#D55E00" radius={[3, 3, 0, 0]}>
                {orQ.map((q, i) => (
                  <Cell key={i}
                    fill="#D55E00"
                    stroke={userQuartile === i ? '#0072B2' : 'none'}
                    strokeWidth={userQuartile === i ? 3 : 0}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Department threshold table - hours */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title" style={{ fontSize: 14 }}>Departments with Longest Cases</div>
        <div className="card-sub">Percentage of cases exceeding 4-hour and 6-hour thresholds</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)' }}>
              <th style={thS}>Department</th>
              <th style={thR}>Cases</th>
              <th style={thR}>Median</th>
              <th style={thR}>&gt;4 hours</th>
              <th style={thR}>&gt;6 hours</th>
            </tr>
          </thead>
          <tbody>
            {orDept.map((d) => (
              <tr key={d.dept} style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '6px 8px', color: 'var(--text-2)' }}>{d.dept}</td>
                <td className="mono" style={tdR}>{fmtNum(d.cases)}</td>
                <td className="mono" style={tdR}>{(d.median/60).toFixed(1)}h</td>
                <td className="mono" style={tdR}>{d.pct_over_4h}%</td>
                <td className="mono" style={tdR}>{d.pct_over_6h}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thS = { textAlign: 'left', padding: '6px 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-3)' };
const thR = { ...thS, textAlign: 'right' };
const tdR = { padding: '6px 8px', textAlign: 'right' };
