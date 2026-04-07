import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import data from '../data/precomputed.json';
import { fmtNum, fmtPct, CATEGORICAL } from '../theme.js';

/*
 * ICU Bed-Day Burden
 *
 * Munzner: Bar charts with aligned baselines (Ch. 7).
 * Shows which departments consume the most ICU resources,
 * both in absolute bed-days and per-case intensity.
 * Sorted layouts for immediate pattern recognition.
 */

const icuData = data.icu_burden;
const totals = data.icu_burden_totals;

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 6, padding: '12px 16px', fontSize: 12, fontFamily: 'IBM Plex Sans', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{d.dept}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 14px' }}>
        <span style={{ color: 'var(--text-3)' }}>Total cases</span><span className="mono">{fmtNum(d.total_cases)}</span>
        <span style={{ color: 'var(--text-3)' }}>ICU cases</span><span className="mono">{fmtNum(d.icu_cases)} ({fmtPct(d.icu_rate)})</span>
        <span style={{ color: 'var(--text-3)' }}>Total ICU bed-days</span><span className="mono" style={{ fontWeight: 600 }}>{fmtNum(d.total_icu_days)}</span>
        <span style={{ color: 'var(--text-3)' }}>% of all ICU days</span><span className="mono">{d.pct_of_total_icu_days}%</span>
        <span style={{ color: 'var(--text-3)' }}>Avg days/ICU case</span><span className="mono">{d.avg_icu_days}d</span>
        <span style={{ color: 'var(--text-3)' }}>Median ICU stay</span><span className="mono">{d.median_icu_days}d</span>
        <span style={{ color: 'var(--text-3)' }}>P90 ICU stay</span><span className="mono">{d.p90_icu_days}d</span>
      </div>
    </div>
  );
};

export default function IcuBurdenTab() {
  // Sort by total ICU days for the main chart
  const byTotal = [...icuData].sort((a, b) => b.total_icu_days - a.total_icu_days);
  // Sort by avg days per case for intensity chart
  const byIntensity = [...icuData].filter(d => d.icu_cases >= 10).sort((a, b) => b.avg_icu_days - a.avg_icu_days);

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #D55E00' }}>
        <div className="card-title">ICU Bed-Day Burden: Where Do the Resources Go?</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Across {fmtNum(totals.total_icu_cases)} ICU admissions, the hospital consumed {fmtNum(totals.total_icu_bed_days)} ICU bed-days.
          The distribution is highly skewed: Neurosurgery alone accounts for 34% of all ICU bed-days
          despite representing only 7.8% of total surgical volume.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid-3 mb-20">
        <div className="card" style={{ padding: 16 }}>
          <div className="label">Total ICU Admissions</div>
          <div className="big-num" style={{ color: '#D55E00' }}>{fmtNum(totals.total_icu_cases)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">Total ICU Bed-Days</div>
          <div className="big-num">{fmtNum(totals.total_icu_bed_days)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">Avg ICU Stay</div>
          <div className="big-num">{(totals.total_icu_bed_days / totals.total_icu_cases).toFixed(1)}d</div>
        </div>
      </div>

      {/* Total ICU bed-days by department */}
      <div className="card mb-20">
        <div className="card-title">Total ICU Bed-Days by Department</div>
        <div className="card-sub">
          Absolute resource consumption. Neurosurgery and Cardiothoracic Surgery dominate
          despite lower case volumes than General Surgery.
        </div>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={byTotal} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
            <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => fmtNum(v)} />
            <YAxis type="category" dataKey="dept" fontSize={11} fontFamily="IBM Plex Sans" width={150} tick={{ fill: '#4a4a4a' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="total_icu_days" name="ICU Bed-Days" fill="#D55E00" radius={[0, 3, 3, 0]} barSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2">
        {/* ICU intensity: avg days per case */}
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>ICU Intensity: Days per Case</div>
          <div className="card-sub">Average ICU stay for patients who enter ICU</div>
          {byIntensity.map((d, i) => (
            <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
              <div style={{ width: 150, fontSize: 12, textAlign: 'right', color: 'var(--text-2)', flexShrink: 0 }}>{d.dept}</div>
              <div style={{ flex: 1, height: 16, background: 'var(--bg-muted)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min((d.avg_icu_days / byIntensity[0].avg_icu_days) * 100, 100)}%`,
                  background: '#D55E00', borderRadius: 2,
                }} />
              </div>
              <div className="mono" style={{ width: 55, fontSize: 11, textAlign: 'right', color: 'var(--text-2)' }}>
                {d.avg_icu_days}d
              </div>
            </div>
          ))}
        </div>

        {/* Share of total ICU days */}
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>Share of Total ICU Bed-Days</div>
          <div className="card-sub">Which departments consume the most ICU capacity?</div>
          {byTotal.map((d, i) => (
            <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
              <div style={{ width: 150, fontSize: 12, textAlign: 'right', color: 'var(--text-2)', flexShrink: 0 }}>{d.dept}</div>
              <div style={{ flex: 1, height: 16, background: 'var(--bg-muted)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${(d.pct_of_total_icu_days / byTotal[0].pct_of_total_icu_days) * 100}%`,
                  background: '#0072B2', borderRadius: 2,
                }} />
              </div>
              <div className="mono" style={{ width: 45, fontSize: 11, textAlign: 'right', color: 'var(--text-2)' }}>
                {d.pct_of_total_icu_days}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
