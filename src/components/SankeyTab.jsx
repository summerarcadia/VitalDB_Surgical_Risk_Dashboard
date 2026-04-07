import { useState } from 'react';
import data from '../data/precomputed.json';
import { fmtNum, fmtPct } from '../theme.js';

/*
 * Sankey/Flow Diagram: Patient Journey
 *
 * Munzner: Area (flow width) as quantitative channel (Ch. 5).
 * Spatial position separates stages.
 * Shows how the full patient population splits at each decision point.
 */

const st = data.sankey_totals;
const byDept = data.sankey_by_dept;

const COL = {
  routine: '#56B4E9',
  icu_survived: '#D55E00',
  died: '#882255',
  all: '#0072B2',
  icu: '#E69F00',
  no_icu: '#009E73',
};

// SVG Sankey layout
const W = 760;
const H = 400;
const COLS = [30, 240, 480, 680]; // x positions for stages
const NODE_W = 24;

function SankeyDiagram() {
  const total = st.total;
  const scale = 300 / total; // px per case

  function nh(n) { return Math.max(n * scale, 3); }

  // Node positions
  const allY = 50;
  const allH = nh(total);

  const icuH = nh(st.icu);
  const noIcuH = nh(st.no_icu);
  const icuY = 50;
  const noIcuY = icuY + icuH + 20;

  const icuDiedH = nh(st.icu_died);
  const icuSurvH = nh(st.icu_survived);
  const noIcuDiedH = nh(st.no_icu_died);
  const routineH = nh(st.routine);

  const outY1 = 30; // icu_survived
  const outY2 = outY1 + icuSurvH + 8; // icu_died
  const outY3 = outY2 + icuDiedH + 20; // routine
  const outY4 = outY3 + routineH + 8; // no_icu_died

  function flowPath(x1, y1, h1, x2, y2, h2) {
    const mx = (x1 + x2) / 2;
    return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2} L${x2},${y2 + h2} C${mx},${y2 + h2} ${mx},${y1 + h1} ${x1},${y1 + h1} Z`;
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
      {/* Stage labels */}
      <text x={COLS[0] + NODE_W / 2} y={25} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text-2)" fontFamily="IBM Plex Sans">All Operations</text>
      <text x={COLS[1] + NODE_W / 2} y={25} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text-2)" fontFamily="IBM Plex Sans">ICU Admission?</text>
      <text x={COLS[2] + NODE_W / 2} y={25} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text-2)" fontFamily="IBM Plex Sans">Outcome</text>

      {/* Stage 1: All operations */}
      <rect x={COLS[0]} y={allY} width={NODE_W} height={allH} fill={COL.all} rx={3} />
      <text x={COLS[0] - 5} y={allY + allH / 2} textAnchor="end" dominantBaseline="middle" fontSize={10} fill="var(--text-2)" fontFamily="IBM Plex Mono">{fmtNum(total)}</text>

      {/* Flow: All -> ICU */}
      <path d={flowPath(COLS[0] + NODE_W, allY, nh(st.icu), COLS[1], icuY, icuH)} fill={COL.icu} opacity={0.4} />
      {/* Flow: All -> No ICU */}
      <path d={flowPath(COLS[0] + NODE_W, allY + nh(st.icu), noIcuH, COLS[1], noIcuY, noIcuH)} fill={COL.no_icu} opacity={0.4} />

      {/* Stage 2: ICU / No ICU */}
      <rect x={COLS[1]} y={icuY} width={NODE_W} height={icuH} fill={COL.icu} rx={3} />
      <text x={COLS[1] + NODE_W + 6} y={icuY + icuH / 2} dominantBaseline="middle" fontSize={10} fill={COL.icu} fontFamily="IBM Plex Sans" fontWeight={500}>ICU ({fmtNum(st.icu)})</text>

      <rect x={COLS[1]} y={noIcuY} width={NODE_W} height={noIcuH} fill={COL.no_icu} rx={3} />
      <text x={COLS[1] + NODE_W + 6} y={noIcuY + noIcuH / 2} dominantBaseline="middle" fontSize={10} fill={COL.no_icu} fontFamily="IBM Plex Sans" fontWeight={500}>No ICU ({fmtNum(st.no_icu)})</text>

      {/* Flow: ICU -> ICU Survived */}
      <path d={flowPath(COLS[1] + NODE_W, icuY, icuSurvH * (icuH / (icuSurvH + icuDiedH)), COLS[2], outY1, icuSurvH)} fill={COL.icu_survived} opacity={0.35} />
      {/* Flow: ICU -> ICU Died */}
      <path d={flowPath(COLS[1] + NODE_W, icuY + icuSurvH * (icuH / (icuSurvH + icuDiedH)), icuDiedH * (icuH / (icuSurvH + icuDiedH)), COLS[2], outY2, icuDiedH)} fill={COL.died} opacity={0.35} />
      {/* Flow: No ICU -> Routine */}
      <path d={flowPath(COLS[1] + NODE_W, noIcuY, routineH * (noIcuH / (routineH + noIcuDiedH)), COLS[2], outY3, routineH)} fill={COL.routine} opacity={0.35} />
      {/* Flow: No ICU -> No ICU Died */}
      <path d={flowPath(COLS[1] + NODE_W, noIcuY + routineH * (noIcuH / (routineH + noIcuDiedH)), noIcuDiedH * (noIcuH / (routineH + noIcuDiedH)), COLS[2], outY4, noIcuDiedH)} fill={COL.died} opacity={0.35} />

      {/* Stage 3: Outcomes */}
      <rect x={COLS[2]} y={outY1} width={NODE_W} height={icuSurvH} fill={COL.icu_survived} rx={3} />
      <text x={COLS[2] + NODE_W + 6} y={outY1 + icuSurvH / 2} dominantBaseline="middle" fontSize={10} fill={COL.icu_survived} fontFamily="IBM Plex Sans" fontWeight={500}>ICU Survived ({fmtNum(st.icu_survived)})</text>

      <rect x={COLS[2]} y={outY2} width={NODE_W} height={Math.max(icuDiedH, 4)} fill={COL.died} rx={3} />
      <text x={COLS[2] + NODE_W + 6} y={outY2 + Math.max(icuDiedH, 4) / 2} dominantBaseline="middle" fontSize={10} fill={COL.died} fontFamily="IBM Plex Sans" fontWeight={500}>Died in ICU ({fmtNum(st.icu_died)})</text>

      <rect x={COLS[2]} y={outY3} width={NODE_W} height={routineH} fill={COL.routine} rx={3} />
      <text x={COLS[2] + NODE_W + 6} y={outY3 + routineH / 2} dominantBaseline="middle" fontSize={10} fill={COL.routine} fontFamily="IBM Plex Sans" fontWeight={500}>Routine Discharge ({fmtNum(st.routine)})</text>

      <rect x={COLS[2]} y={outY4} width={NODE_W} height={Math.max(noIcuDiedH, 4)} fill={COL.died} rx={3} />
      <text x={COLS[2] + NODE_W + 6} y={outY4 + Math.max(noIcuDiedH, 4) / 2} dominantBaseline="middle" fontSize={10} fill={COL.died} fontFamily="IBM Plex Sans" fontWeight={500}>Died (no ICU) ({fmtNum(st.no_icu_died)})</text>
    </svg>
  );
}

export default function SankeyTab() {
  const [selectedDept, setSelectedDept] = useState(null);

  const topDepts = byDept.filter(d => d.total >= 1000);

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft: '4px solid #009E73' }}>
        <div className="card-title">Patient Flow: From Surgery to Outcome</div>
        <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginTop: 4 }}>
          This diagram shows what happens to all {fmtNum(st.total)} patients after surgery.
          The width of each flow is proportional to the number of patients.
          Most patients ({fmtPct(st.routine / st.total * 100)}) go home without ICU.
          Of the {fmtNum(st.icu)} who enter ICU, {fmtPct(st.icu_survived / st.icu * 100)} survive.
        </p>
      </div>

      <div className="card mb-20">
        <div className="card-title">Overall Patient Journey</div>
        <div className="card-sub">Flow width is proportional to patient count. Follow the flows from left to right.</div>
        <SankeyDiagram />
      </div>

      {/* Department breakdown table */}
      <div className="card">
        <div className="card-title" style={{ fontSize: 14 }}>Flow Breakdown by Department</div>
        <div className="card-sub">How the journey differs across surgical departments</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)' }}>
                <th style={thS}>Department</th>
                <th style={thR}>Cases</th>
                <th style={thR}>ICU</th>
                <th style={thR}>ICU Survived</th>
                <th style={thR}>ICU Died</th>
                <th style={thR}>Routine</th>
                <th style={thR}>Died (no ICU)</th>
              </tr>
            </thead>
            <tbody>
              {topDepts.map(d => (
                <tr key={d.dept} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '6px 8px', color: 'var(--text-2)', fontWeight: 500 }}>{d.dept}</td>
                  <td className="mono" style={tdR}>{fmtNum(d.total)}</td>
                  <td className="mono" style={tdR}>{fmtPct(d.icu / d.total * 100)}</td>
                  <td className="mono" style={tdR}>{fmtNum(d.icu_survived)}</td>
                  <td className="mono" style={{ ...tdR, color: '#882255' }}>{fmtNum(d.icu_died)}</td>
                  <td className="mono" style={tdR}>{fmtPct(d.routine / d.total * 100)}</td>
                  <td className="mono" style={{ ...tdR, color: '#882255' }}>{fmtNum(d.no_icu_died)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const thS = { textAlign: 'left', padding: '6px 8px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-3)' };
const thR = { ...thS, textAlign: 'right' };
const tdR = { padding: '6px 8px', textAlign: 'right' };
