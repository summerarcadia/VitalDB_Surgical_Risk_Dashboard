import { useState, useMemo } from 'react';
import data from '../data/precomputed.json';
import { fmtPct, fmtNum } from '../theme.js';

/*
 * Heatmap: Department x Age Band
 *
 * Munzner: Matrix layout with color saturation encoding a quantitative variable (Ch. 7).
 * Two categorical keys (department, age) mapped to rows and columns.
 * Sequential color scale from light (low risk) to dark (high risk).
 * Patient can find their intersection.
 */

const heatData = data.heatmap_dept_age;
const MAJOR_DEPTS = ['General Surgery', 'Orthopedic Surgery', 'Ophthalmology',
  'Obstetrics & Gynaecology', 'Urology', 'Oto-laryngology', 'Neurosurgery',
  'Cardiothoracic Surgery', 'Plastic Surgery'];

const AGE_BANDS = ['20-29', '30-39', '40-49', '50-59', '60-69', '70-79', '80-89', '90+'];

function getColor(value, maxVal, metric) {
  if (value === null || value === undefined) return '#f0efed';
  const t = Math.min(value / maxVal, 1);
  if (metric === 'mortality_pct') {
    const r = Math.round(56 + t * (136 - 56));
    const g = Math.round(180 + t * (34 - 180));
    const b = Math.round(233 + t * (85 - 233));
    return `rgb(${r},${g},${b})`;
  } else {
    const r = Math.round(56 + t * (213 - 56));
    const g = Math.round(180 + t * (94 - 180));
    const b = Math.round(233 + t * (0 - 233));
    return `rgb(${r},${g},${b})`;
  }
}

export default function HeatmapTab() {
  const [metric, setMetric] = useState('mortality_pct');
  const [userAge, setUserAge] = useState('');
  const [userDept, setUserDept] = useState('');

  const metricLabel = metric === 'mortality_pct' ? 'Mortality' : 'ICU Admission';

  const depts = MAJOR_DEPTS;

  const grid = useMemo(() => {
    const lookup = {};
    heatData.forEach(d => { lookup[`${d.dept}|${d.age_band}`] = d; });
    return lookup;
  }, []);

  const maxVal = useMemo(() => {
    return Math.max(...heatData.filter(d => depts.includes(d.dept)).map(d => d[metric] || 0));
  }, [metric]);

  const userAgeBand = useMemo(() => {
    const a = parseInt(userAge);
    if (!a || a < 20) return null;
    if (a >= 90) return '90+';
    const lo = Math.floor(a / 10) * 10;
    return `${lo}-${lo + 9}`;
  }, [userAge]);

  const userCell = userAgeBand && userDept ? grid[`${userDept}|${userAgeBand}`] : null;

  const tog = (active) => ({
    background: active ? 'var(--accent)' : 'var(--bg-card)',
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 4, color: active ? '#fff' : 'var(--text-2)',
    padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontWeight: active ? 600 : 400, fontFamily: 'var(--font)',
  });

  const cellSize = 64;

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #0072B2' }}>
        <div className="card-title">Risk by Department and Age</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          This heatmap shows how surgical risk varies across age bands and departments. Darker cells indicate higher risk. Select a cohort to highlight.
        </p>
      </div>

      {/* Personal input */}
      <div className="card mb-20" style={{ borderLeft: '4px solid #0072B2' }}>
        <div className="card-title" style={{ fontSize: 15 }}>Highlight a Cohort</div>
        <div className="card-sub" style={{ marginBottom: 12 }}>Select an age band and department to highlight that cohort in the heatmap.</div>
        <div className="bmi-input-row">
          <label>Age:</label>
          <input type="number" placeholder="years" value={userAge} onChange={e => setUserAge(e.target.value)} min={20} max={100} />
          <div style={{ width: 16 }} />
          <label>Department:</label>
          <select value={userDept} onChange={e => setUserDept(e.target.value)}
            style={{ padding: '6px 10px', fontSize: 13, borderRadius: 4, border: '1px solid var(--border)', fontFamily: 'var(--font)' }}>
            <option value="">Select...</option>
            {depts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {userCell && (
            <div style={{ marginLeft: 16, fontSize: 12, color: 'var(--text-2)', animation: 'fadeIn 0.3s ease' }}>
              Selected cohort: <strong>{fmtPct(userCell[metric])}</strong> {metricLabel.toLowerCase()} (n={fmtNum(userCell.cases)})
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        <button style={tog(metric === 'mortality_pct')} onClick={() => setMetric('mortality_pct')}>Mortality</button>
        <button style={tog(metric === 'icu_pct')} onClick={() => setMetric('icu_pct')}>ICU Admission</button>
      </div>

      {/* Heatmap */}
      <div className="card mb-20" style={{ overflowX: 'auto' }}>
        <div className="card-title">{metricLabel} Rate: Department x Age Band</div>
        <div className="card-sub">Color intensity encodes risk level. Darker = higher risk. Hover for details.</div>

        <div style={{ display: 'grid', gridTemplateColumns: `180px repeat(${AGE_BANDS.length}, ${cellSize}px)`, gap: 2, marginTop: 12 }}>
          {/* Header row */}
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', padding: '4px 0' }}></div>
          {AGE_BANDS.map(ab => (
            <div key={ab} style={{
              fontSize: 11, fontWeight: 600, textAlign: 'center', color: userAgeBand === ab ? '#0072B2' : 'var(--text-3)',
              padding: '4px 0', background: userAgeBand === ab ? '#e3eef7' : 'none', borderRadius: 3,
            }}>{ab}</div>
          ))}

          {/* Data rows */}
          {depts.map(dept => (
            <>
              <div key={`label-${dept}`} style={{
                fontSize: 12, color: userDept === dept ? '#0072B2' : 'var(--text-2)',
                fontWeight: userDept === dept ? 600 : 400,
                padding: '4px 8px 4px 0', display: 'flex', alignItems: 'center',
                background: userDept === dept ? '#e3eef7' : 'none', borderRadius: 3,
              }}>{dept}</div>
              {AGE_BANDS.map(ab => {
                const cell = grid[`${dept}|${ab}`];
                const val = cell ? cell[metric] : null;
                const isUser = userAgeBand === ab && userDept === dept;
                return (
                  <div key={`${dept}-${ab}`} title={cell ? `${dept}, ${ab}: ${fmtPct(val)} (n=${fmtNum(cell.cases)})` : 'No data'}
                    style={{
                      width: cellSize, height: 36,
                      background: val !== null ? getColor(val, maxVal, metric) : '#f0efed',
                      borderRadius: 3,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, fontFamily: 'var(--font-mono)',
                      color: val !== null && val > maxVal * 0.5 ? '#fff' : 'var(--text-2)',
                      fontWeight: isUser ? 700 : 400,
                      outline: isUser ? '3px solid #0072B2' : 'none',
                      outlineOffset: -1,
                      cursor: 'default',
                    }}>
                    {val !== null ? `${val.toFixed(1)}%` : '-'}
                  </div>
                );
              })}
            </>
          ))}
        </div>

        {/* Color scale legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, fontSize: 11, color: 'var(--text-3)' }}>
          <span>Low risk</span>
          <div style={{ display: 'flex', height: 12, borderRadius: 2, overflow: 'hidden' }}>
            {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map(t => (
              <div key={t} style={{ width: 30, height: 12, background: getColor(t * maxVal, maxVal, metric) }} />
            ))}
          </div>
          <span>High risk</span>
          <span style={{ marginLeft: 16 }}>
            <span style={{ display: 'inline-block', width: 12, height: 12, background: '#f0efed', borderRadius: 2, verticalAlign: 'middle', marginRight: 4 }} />
            Grey = fewer than 10 cases (insufficient data)
          </span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8, fontStyle: 'italic' }}>
          Note: The dataset contains no patients under 20 years old. All operations are adult surgical cases (age 20+).
        </div>
      </div>
    </div>
  );
}
