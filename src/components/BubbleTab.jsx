import { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, Cell } from 'recharts';
import data from '../data/precomputed.json';
import { fmtPct, fmtNum, CATEGORICAL } from '../theme.js';

/*
 * Bubble Chart: Department Risk Landscape
 *
 * Munzner: Position on both axes for two quantitative variables (Ch. 7).
 * Size as third quantitative channel. Color for department identity.
 * This is the standard idiom for multivariate point data.
 */

const bubbleData = data.bubble_dept;

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 6, padding: '12px 16px', fontSize: 12, fontFamily: 'IBM Plex Sans', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{d.dept}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 14px' }}>
        <span style={{ color: 'var(--text-3)' }}>Cases</span><span className="mono">{fmtNum(d.cases)}</span>
        <span style={{ color: 'var(--text-3)' }}>Mortality</span><span className="mono">{fmtPct(d.mortality_pct)}</span>
        <span style={{ color: 'var(--text-3)' }}>ICU Rate</span><span className="mono">{fmtPct(d.icu_pct)}</span>
        <span style={{ color: 'var(--text-3)' }}>Emergency Rate</span><span className="mono">{fmtPct(d.emergency_pct)}</span>
      </div>
    </div>
  );
};

export default function BubbleTab() {
  const [xMetric, setXMetric] = useState('emergency_pct');
  const [yMetric, setYMetric] = useState('mortality_pct');

  const labels = {
    emergency_pct: 'Emergency Rate (%)',
    mortality_pct: 'Mortality (%)',
    icu_pct: 'ICU Admission (%)',
  };

  const tog = (active) => ({
    background: active ? 'var(--accent)' : 'var(--bg-card)',
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 4, color: active ? '#fff' : 'var(--text-2)',
    padding: '5px 12px', fontSize: 12, cursor: 'pointer', fontWeight: active ? 600 : 400, fontFamily: 'var(--font)',
  });

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #E69F00' }}>
        <div className="card-title">Department Risk Landscape</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Each bubble represents a surgical department. Position shows risk metrics, and bubble size
          shows how many cases that department handles. Departments in the upper-right corner
          are both high-emergency and high-mortality.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4 }}>X-AXIS</div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button style={tog(xMetric === 'emergency_pct')} onClick={() => setXMetric('emergency_pct')}>Emergency Rate</button>
            <button style={tog(xMetric === 'icu_pct')} onClick={() => setXMetric('icu_pct')}>ICU Rate</button>
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-3)', marginBottom: 4 }}>Y-AXIS</div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button style={tog(yMetric === 'mortality_pct')} onClick={() => setYMetric('mortality_pct')}>Mortality</button>
            <button style={tog(yMetric === 'icu_pct')} onClick={() => setYMetric('icu_pct')}>ICU Rate</button>
          </div>
        </div>
      </div>

      <div className="card mb-20">
        <div className="card-title">{labels[yMetric]} vs {labels[xMetric]}</div>
        <div className="card-sub">Bubble size = number of cases. Larger bubbles = more operations performed.</div>
        <ResponsiveContainer width="100%" height={420}>
          <ScatterChart margin={{ top: 20, right: 30, bottom: 40, left: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" />
            <XAxis type="number" dataKey={xMetric} fontSize={11} fontFamily="IBM Plex Mono"
              tickFormatter={v => `${v}%`} name={labels[xMetric]}
              label={{ value: labels[xMetric], position: 'bottom', offset: 20, style: { fontSize: 12, fontFamily: 'IBM Plex Sans', fill: '#4a4a4a' } }} />
            <YAxis type="number" dataKey={yMetric} fontSize={11} fontFamily="IBM Plex Mono"
              tickFormatter={v => `${v}%`} name={labels[yMetric]}
              label={{ value: labels[yMetric], angle: -90, position: 'insideLeft', offset: -45, style: { fontSize: 12, fontFamily: 'IBM Plex Sans', fill: '#4a4a4a' } }} />
            <ZAxis type="number" dataKey="cases" range={[200, 3000]} name="Cases" />
            <Tooltip content={<CustomTooltip />} />
            <Scatter data={bubbleData} fill="#0072B2">
              {bubbleData.map((d, i) => (
                <Cell key={d.dept} fill={CATEGORICAL[i % CATEGORICAL.length]} fillOpacity={0.8} stroke={CATEGORICAL[i % CATEGORICAL.length]} strokeWidth={1.5} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginTop: 8, fontSize: 11 }}>
          {bubbleData.map((d, i) => (
            <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: CATEGORICAL[i % CATEGORICAL.length] }} />
              <span style={{ color: 'var(--text-2)' }}>{d.dept} ({fmtNum(d.cases)})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
