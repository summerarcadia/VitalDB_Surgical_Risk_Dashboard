import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import data from '../data/precomputed.json';
import { fmtNum, fmtPct } from '../theme.js';

/*
 * Cardiopulmonary Bypass Deep Dive
 *
 * Munzner: The Sankey/flow diagram uses AREA (width of flow) to encode
 * case volume proportionally. Spatial position separates the stages
 * (CPB -> ICU -> Outcome). Color hue distinguishes outcome categories.
 * Bar charts below use LENGTH along aligned baseline for comparison.
 * All numbers are directly labelled (text is unambiguous, Ch. 5).
 */

const f = data.cpb_flow;

// Sankey layout constants
const SW = 680;
const SH = 320;
const COL = [80, 260, 440, 600]; // x positions for 4 stages
const BOX_W = 30;

// Node heights proportional to case count
const totalCTS = f.cts_total;
const scale = 220 / totalCTS; // pixels per case

function nodeH(n) { return Math.max(n * scale, 4); }

export default function CpbDeepDive() {
  // Pre-calculate node positions
  const cpbYesH = nodeH(f.cpb_yes);
  const cpbNoH = nodeH(f.cpb_no);
  const cpbYesY = 40;
  const cpbNoY = cpbYesY + cpbYesH + 20;

  // ICU nodes
  const yIcuStart = 30;
  const cpbYesIcuH = nodeH(f.cpb_yes_icu);
  const cpbYesNoIcuH = nodeH(f.cpb_yes_no_icu);
  const cpbNoIcuH = nodeH(f.cpb_no_icu);
  const cpbNoNoIcuH = nodeH(f.cpb_no_no_icu);

  const icu1Y = yIcuStart;
  const noIcu1Y = icu1Y + cpbYesIcuH + 10;
  const icu2Y = noIcu1Y + cpbYesNoIcuH + 20;
  const noIcu2Y = icu2Y + cpbNoIcuH + 10;

  // Outcome nodes
  const diedH = nodeH(f.cpb_yes_icu_died + f.cpb_no_icu_died + f.cpb_yes_no_icu_died + f.cpb_no_no_icu_died);
  const survH = nodeH(totalCTS - (f.cpb_yes_icu_died + f.cpb_no_icu_died + f.cpb_yes_no_icu_died + f.cpb_no_no_icu_died));

  // Comparison bar data
  const compareData = [
    { name: 'CPB', mortality: f.cpb_yes_mortality, icu: f.cpb_yes_icu_rate, cases: f.cpb_yes },
    { name: 'No CPB', mortality: f.cpb_no_mortality, icu: f.cpb_no_icu_rate, cases: f.cpb_no },
  ];

  const ageData = data.cpb_age_bins.filter(b => (b.cpb_yes + b.cpb_no) > 0);

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid var(--cat-3)' }}>
        <div className="card-title">Cardiopulmonary Bypass: A Focused Look at Cardiac Surgery</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          Of {fmtNum(f.cts_total)} Cardiothoracic Surgery cases, {fmtNum(f.cpb_yes)} ({((f.cpb_yes/f.cts_total)*100).toFixed(1)}%)
          involved cardiopulmonary bypass. CPB cases have a {fmtPct(f.cpb_yes_icu_rate)} ICU admission rate
          and {fmtPct(f.cpb_yes_mortality)} mortality. These {fmtNum(f.cpb_yes)} cases represent only 1.9%
          of all operations in the dataset but account for a disproportionate share of ICU bed-days.
        </p>
      </div>

      {/* Summary stats with clarification */}
      <div className="grid-4 mb-20">
        <div className="card" style={{ padding: 16 }}>
          <div className="label">CTS Operations</div>
          <div className="big-num">{fmtNum(f.cts_total)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">CPB Cases</div>
          <div className="big-num">{fmtNum(f.cpb_yes)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">CPB ICU Rate</div>
          <div className="big-num" style={{ color: 'var(--risk-high)' }}>{fmtPct(f.cpb_yes_icu_rate)}</div>
          <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>Nearly all CPB patients go to ICU</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="label">CPB Mortality</div>
          <div className="big-num" style={{ color: 'var(--risk-high)' }}>{fmtPct(f.cpb_yes_mortality)}</div>
          <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>Of all CPB patients who died</div>
        </div>
      </div>

      {/* Clarification about ICU vs Mortality */}
      <div className="card mb-20" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-light)', padding: '16px 20px' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>How do ICU rate and mortality relate?</div>
        <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.7 }}>
          These are <strong>not</strong> meant to add up to 100%. They measure different things:
          <strong> ICU rate</strong> ({fmtPct(f.cpb_yes_icu_rate)}) means {fmtNum(f.cpb_yes_icu)} of {fmtNum(f.cpb_yes)} CPB patients were admitted to ICU.
          <strong> Mortality</strong> ({fmtPct(f.cpb_yes_mortality)}) means {fmtNum(f.cpb_yes_icu_died + f.cpb_yes_no_icu_died)} of {fmtNum(f.cpb_yes)} CPB patients died overall.
          Most deaths occurred <em>within</em> the ICU ({f.cpb_yes_icu_died} of {f.cpb_yes_icu_died + f.cpb_yes_no_icu_died}), but ICU admission does not mean death.
          In fact, {fmtNum(f.cpb_yes_icu_survived)} CPB patients went to ICU and survived.
        </div>
      </div>

      {/* Comparison bars */}
      <div className="grid-2 mb-20">
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>Mortality: CPB vs No CPB</div>
          <div className="card-sub">Bar length along common baseline for comparison</div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={compareData} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
              <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" fontSize={12} fontFamily="IBM Plex Sans" width={60} />
              <Tooltip formatter={v => [`${v}%`, 'Mortality']} contentStyle={{ fontSize: 12 }} />
              <Bar dataKey="mortality" radius={[0, 3, 3, 0]} barSize={20}>
                <Cell fill="#D55E00" />
                <Cell fill="#56B4E9" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>
            CPB: n={fmtNum(f.cpb_yes)} | No CPB: n={fmtNum(f.cpb_no)}
          </div>
        </div>
        <div className="card">
          <div className="card-title" style={{ fontSize: 14 }}>ICU Admission: CPB vs No CPB</div>
          <div className="card-sub">Near-universal ICU admission with CPB</div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={compareData} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
              <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => `${v}%`} domain={[0, 100]} />
              <YAxis type="category" dataKey="name" fontSize={12} fontFamily="IBM Plex Sans" width={60} />
              <Tooltip formatter={v => [`${v}%`, 'ICU Rate']} contentStyle={{ fontSize: 12 }} />
              <Bar dataKey="icu" radius={[0, 3, 3, 0]} barSize={20}>
                <Cell fill="#D55E00" />
                <Cell fill="#56B4E9" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Age distribution */}
      <div className="card">
        <div className="card-title" style={{ fontSize: 14 }}>Age Distribution: CPB vs Non-CPB in Cardiothoracic Surgery</div>
        <div className="card-sub">Grouped bar chart showing case volume by age band</div>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={ageData} margin={{ top: 10, right: 20, bottom: 30, left: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" />
            <XAxis dataKey="age_band" fontSize={11} fontFamily="IBM Plex Sans"
              label={{ value: 'Age Band', position: 'bottom', offset: 15, style: { fontSize: 12, fontFamily: 'IBM Plex Sans', fill: '#4a4a4a' } }} />
            <YAxis fontSize={11} fontFamily="IBM Plex Mono"
              label={{ value: 'Cases', angle: -90, position: 'insideLeft', offset: -25, style: { fontSize: 12, fontFamily: 'IBM Plex Sans', fill: '#4a4a4a' } }} />
            <Tooltip contentStyle={{ fontSize: 12, fontFamily: 'IBM Plex Sans' }} />
            <Bar dataKey="cpb_yes" name="CPB" fill="#D55E00" radius={[3, 3, 0, 0]} barSize={16} />
            <Bar dataKey="cpb_no" name="No CPB" fill="#56B4E9" radius={[3, 3, 0, 0]} barSize={16} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
