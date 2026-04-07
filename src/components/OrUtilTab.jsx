import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import data from '../data/precomputed.json';
import { fmtNum } from '../theme.js';

const orUtil = data.or_utilisation;
const overall = data.or_util_overall;

const COL_SETUP = '#E69F00';
const COL_SURG = '#0072B2';
const COL_TEARDOWN = '#CC79A7';

const stackData = [...orUtil].sort((a, b) => a.median_efficiency - b.median_efficiency);

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 6, padding: '12px 16px', fontSize: 12, fontFamily: 'IBM Plex Sans', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{d.dept}</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 14px' }}>
        <span style={{ color: COL_SETUP }}>Setup</span><span className="mono">{d.median_setup_min} min ({d.median_setup_pct}%)</span>
        <span style={{ color: COL_SURG }}>Surgery</span><span className="mono">{d.median_surg_min} min ({d.median_surg_pct}%)</span>
        <span style={{ color: COL_TEARDOWN }}>Teardown</span><span className="mono">{d.median_teardown_min} min ({d.median_teardown_pct}%)</span>
        <span style={{ color: 'var(--text-3)' }}>Total OR</span><span className="mono">{d.median_total_min} min</span>
        <span style={{ color: 'var(--text-3)' }}>Efficiency</span><span className="mono" style={{ fontWeight: 600 }}>{d.median_efficiency}%</span>
        <span style={{ color: 'var(--text-3)' }}>Cases</span><span className="mono">{fmtNum(d.cases)}</span>
      </div>
    </div>
  );
};

export default function OrUtilTab() {
  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #0072B2' }}>
        <div className="card-title">OR Utilisation: Where Does the Time Go?</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Only {overall.median_efficiency}% of total operating room time is spent on actual surgery.
          The rest is setup (median {overall.median_setup_min} min) and teardown (median {overall.median_teardown_min} min).
          Percentages are computed per case then aggregated, so each case's breakdown sums to 100%.
        </p>
      </div>

      <div className="grid-3 mb-20">
        <div className="card" style={{ padding: 16 }}>
          <div className="label">Median OR Efficiency</div>
          <div className="big-num" style={{ color: COL_SURG }}>{overall.median_efficiency}%</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Surgery time / total OR time</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">Median Setup Time</div>
          <div className="big-num" style={{ color: COL_SETUP }}>{overall.median_setup_min} min</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Before surgery begins</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">Median Teardown</div>
          <div className="big-num" style={{ color: COL_TEARDOWN }}>{overall.median_teardown_min} min</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>After surgery ends</div>
        </div>
      </div>

      <div className="card mb-20">
        <div className="card-title">OR Time Breakdown by Department</div>
        <div className="card-sub">
          Stacked bars show each department's median time split. Sorted by surgical efficiency (lowest to highest).
        </div>
        <div style={{ display: 'flex', gap: 16, marginBottom: 12, fontSize: 12 }}>
          {[
            { color: COL_SETUP, label: 'Setup (anaesthesia, positioning)' },
            { color: COL_SURG, label: 'Surgery' },
            { color: COL_TEARDOWN, label: 'Teardown (recovery, transfer)' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{ width: 12, height: 12, borderRadius: 2, background: l.color }} />
              <span style={{ color: 'var(--text-2)' }}>{l.label}</span>
            </div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={stackData} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
            <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => `${Math.round(v)}%`} domain={[0, 100]} />
            <YAxis type="category" dataKey="dept" fontSize={11} fontFamily="IBM Plex Sans" width={150} tick={{ fill: '#4a4a4a' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="median_setup_pct" name="Setup" stackId="a" fill={COL_SETUP} />
            <Bar dataKey="median_surg_pct" name="Surgery" stackId="a" fill={COL_SURG} />
            <Bar dataKey="median_teardown_pct" name="Teardown" stackId="a" fill={COL_TEARDOWN} radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="card-title" style={{ fontSize: 14 }}>Efficiency Ranking</div>
        <div className="card-sub">Departments sorted by what percentage of OR time is actual surgery</div>
        {stackData.slice().reverse().map((d) => (
          <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
            <div style={{ width: 150, fontSize: 12, textAlign: 'right', color: 'var(--text-2)', flexShrink: 0 }}>{d.dept}</div>
            <div style={{ flex: 1, height: 16, background: 'var(--bg-muted)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${d.median_efficiency}%`, background: '#0072B2', borderRadius: 2 }} />
            </div>
            <div className="mono" style={{ width: 50, fontSize: 11, textAlign: 'right', fontWeight: 600, color: 'var(--text-2)' }}>
              {d.median_efficiency}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
