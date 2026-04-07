import { useState } from 'react';
import data from '../data/precomputed.json';
import { fmtPct, fmtNum, CATEGORICAL } from '../theme.js';

/*
 * Small Multiples Sparklines: Mortality by Age, per Department
 *
 * Munzner: Small multiples (Ch. 12, "eyes beat memory").
 * Position encoding on shared axes across facets.
 * Each mini chart shows the age-mortality curve for one department.
 * Identical scales allow direct visual comparison.
 */

const sparklines = data.sparklines_dept_age.filter(d => d.points.length >= 4);
const AGE_BANDS = ['20-29', '30-39', '40-49', '50-59', '60-69', '70-79', '80-89', '90+'];

// Find global max for consistent y-axis
const globalMaxMort = Math.max(...sparklines.flatMap(d => d.points.map(p => p.mortality_pct)));
const globalMaxIcu = Math.max(...sparklines.flatMap(d => d.points.map(p => p.icu_pct)));

function Sparkline({ dept, points, metric, globalMax, color, index }) {
  const W = 220;
  const H = 100;
  const PAD = { top: 8, right: 8, bottom: 20, left: 8 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  const metricKey = metric === 'mortality' ? 'mortality_pct' : 'icu_pct';

  // Map age bands to x positions
  const xScale = (ab) => {
    const idx = AGE_BANDS.indexOf(ab);
    return PAD.left + (idx / (AGE_BANDS.length - 1)) * plotW;
  };
  const yScale = (val) => PAD.top + plotH - (val / globalMax) * plotH;

  // Build path
  const pathPoints = points
    .filter(p => AGE_BANDS.includes(p.age_band))
    .sort((a, b) => AGE_BANDS.indexOf(a.age_band) - AGE_BANDS.indexOf(b.age_band));

  if (pathPoints.length < 2) return null;

  const linePath = pathPoints.map((p, i) => {
    const x = xScale(p.age_band);
    const y = yScale(p[metricKey]);
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ');

  // Area path
  const areaPath = linePath +
    ` L${xScale(pathPoints[pathPoints.length - 1].age_band)},${PAD.top + plotH}` +
    ` L${xScale(pathPoints[0].age_band)},${PAD.top + plotH} Z`;

  const totalCases = points.reduce((s, p) => s + p.cases, 0);

  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border-light)',
      borderRadius: 8, padding: '12px 12px 8px', borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{dept}</div>
      <div style={{ fontSize: 10, color: 'var(--text-3)', marginBottom: 4 }}>n={fmtNum(totalCases)}</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
        {/* Y gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map(t => (
          <line key={t} x1={PAD.left} y1={yScale(t * globalMax)} x2={W - PAD.right} y2={yScale(t * globalMax)}
            stroke="#eaeae6" strokeWidth={0.5} strokeDasharray={t === 0 ? 'none' : '2,2'} />
        ))}

        {/* Area fill */}
        <path d={areaPath} fill={color} opacity={0.1} />

        {/* Line */}
        <path d={linePath} fill="none" stroke={color} strokeWidth={2} />

        {/* Dots */}
        {pathPoints.map(p => (
          <circle key={p.age_band} cx={xScale(p.age_band)} cy={yScale(p[metricKey])}
            r={3} fill={color} stroke="#fff" strokeWidth={1.5} />
        ))}

        {/* X labels (first and last only) */}
        <text x={xScale(pathPoints[0].age_band)} y={H - 4} textAnchor="middle"
          fontSize={8} fill="var(--text-3)" fontFamily="IBM Plex Mono">{pathPoints[0].age_band}</text>
        <text x={xScale(pathPoints[pathPoints.length - 1].age_band)} y={H - 4} textAnchor="middle"
          fontSize={8} fill="var(--text-3)" fontFamily="IBM Plex Mono">{pathPoints[pathPoints.length - 1].age_band}</text>

        {/* Peak value label */}
        {(() => {
          const peak = pathPoints.reduce((max, p) => p[metricKey] > max[metricKey] ? p : max, pathPoints[0]);
          return (
            <text x={xScale(peak.age_band)} y={yScale(peak[metricKey]) - 8} textAnchor="middle"
              fontSize={9} fill={color} fontFamily="IBM Plex Mono" fontWeight={600}>
              {peak[metricKey].toFixed(1)}%
            </text>
          );
        })()}
      </svg>
    </div>
  );
}

export default function SparklineTab() {
  const [metric, setMetric] = useState('mortality');
  const globalMax = metric === 'mortality' ? globalMaxMort : globalMaxIcu;
  const metricLabel = metric === 'mortality' ? 'Mortality' : 'ICU Admission';

  const tog = (active) => ({
    background: active ? 'var(--accent)' : 'var(--bg-card)',
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 4, color: active ? '#fff' : 'var(--text-2)',
    padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontWeight: active ? 600 : 400, fontFamily: 'var(--font)',
  });

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #56B4E9' }}>
        <div className="card-title">How Age Affects Each Department Differently</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Each mini chart shows how {metricLabel.toLowerCase()} changes with age for a single department.
          All charts share the same vertical scale, so you can directly compare the height of curves
          across departments. Steeper curves mean age has a bigger impact in that department.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        <button style={tog(metric === 'mortality')} onClick={() => setMetric('mortality')}>Mortality</button>
        <button style={tog(metric === 'icu')} onClick={() => setMetric('icu')}>ICU Admission</button>
      </div>

      <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 12 }}>
        Shared y-axis: 0% to {globalMax.toFixed(1)}% | X-axis: age bands from 20-29 to 90+
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12,
      }}>
        {sparklines.map((d, i) => (
          <Sparkline
            key={d.dept}
            dept={d.dept}
            points={d.points}
            metric={metric}
            globalMax={globalMax}
            color={CATEGORICAL[i % CATEGORICAL.length]}
            index={i}
          />
        ))}
      </div>
    </div>
  );
}
