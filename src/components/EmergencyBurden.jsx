import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import data from '../data/precomputed.json';
import { fmtPct, fmtNum, PAIR } from '../theme.js';

/*
 * Emergency Burden Dashboard
 *
 * Munzner: Grouped bar chart with aligned baselines (Ch. 7).
 * Color: Elective = blue (#0072B2), Emergency = wine (#882255).
 * Overview first (Shneiderman's mantra).
 */

const COL_ELECTIVE = '#0072B2';
const COL_EMERGENCY = '#882255';

const DEPT_EXAMPLES = {
  'Internal Medicine': 'e.g. endoscopy, bronchoscopy',
  'Neurosurgery': 'e.g. brain tumour removal, spinal fusion',
  'Anesthesiology': 'e.g. pain procedures, nerve blocks',
  'Obstetrics & Gynaecology': 'e.g. caesarean section, hysterectomy',
  'Cardiothoracic Surgery': 'e.g. heart valve replacement, bypass grafting',
  'General Surgery': 'e.g. appendectomy, bowel resection',
  'Radiology': 'e.g. interventional radiology, embolisation',
  'Orthopedic Surgery': 'e.g. hip replacement, fracture repair',
  'Plastic Surgery': 'e.g. skin grafts, reconstructive surgery',
  'Ophthalmology': 'e.g. cataract surgery, retinal repair',
  'Oto-laryngology': 'e.g. tonsillectomy, head & neck cancer',
  'Pediatrics': 'e.g. paediatric procedures',
  'Urology': 'e.g. prostatectomy, kidney stone removal',
};

const SMALL_SAMPLE = 100;

const allDepts = data.emergency_dashboard
  .filter(d => d.emergency_mortality !== null)
  .sort((a, b) => (b.emergency_mortality || 0) - (a.emergency_mortality || 0));

const chartDepts = allDepts
  .filter(d => d.cases >= 50 && d.emergency_count >= 10);

const barData = chartDepts.map(d => ({
  ...d,
  name: d.label,
  fullName: d.label,
}));

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  const mult = d.elective_mortality > 0 ? (d.emergency_mortality / d.elective_mortality).toFixed(1) : 'N/A';
  const example = DEPT_EXAMPLES[d.fullName] || '';
  return (
    <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:6, padding:'12px 16px', fontSize:12, fontFamily:'IBM Plex Sans, sans-serif', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', maxWidth: 280 }}>
      <div style={{ fontWeight:600, marginBottom:2, fontSize:13 }}>{d.fullName}{d.cases < SMALL_SAMPLE ? ' *' : ''}</div>
      {example && <div style={{ fontSize:11, color:'var(--text-3)', marginBottom:6, fontStyle:'italic' }}>{example}</div>}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'4px 16px' }}>
        <span style={{ color:'var(--text-3)' }}>Elective mort.</span><span className="mono" style={{color: COL_ELECTIVE}}>{fmtPct(d.elective_mortality)}</span>
        <span style={{ color:'var(--text-3)' }}>Emergency mort.</span><span className="mono" style={{color: COL_EMERGENCY}}>{fmtPct(d.emergency_mortality)}</span>
        <span style={{ color:'var(--text-3)' }}>Multiplier</span><span className="mono">{mult}x</span>
        <span style={{ color:'var(--text-3)' }}>Emergency rate</span><span className="mono">{fmtPct(d.emergency_pct)}</span>
        <span style={{ color:'var(--text-3)' }}>Total cases</span><span className="mono">{fmtNum(d.cases)}</span>
      </div>
    </div>
  );
};

export default function EmergencyBurden() {
  return (
    <div>
      {/* OVERVIEW FIRST */}
      <div className="card mb-20" style={{ borderLeft: `4px solid ${COL_EMERGENCY}` }}>
        <div className="card-title">Emergency cases carry 7.9x the mortality of elective cases</div>
        <p style={{ fontSize:14, color:'var(--text-2)', lineHeight:1.6, marginTop:4 }}>
          Across 130,960 operations, emergency mortality is 5.69% compared to 0.72% for elective.
          The gap varies dramatically by department. Oto-laryngology shows the largest multiplier (15.2x)
          while Obstetrics & Gynaecology shows almost no gap.
        </p>
        <p style={{ fontSize:13, color:'var(--text-3)', lineHeight:1.6, marginTop:8 }}>
          <strong>What does "emergency" mean?</strong> An emergency operation is one that was not scheduled in advance.
          It typically means the patient arrived with an urgent condition (e.g. a ruptured appendix, severe trauma, or acute bleeding)
          that required immediate surgery, rather than a planned procedure.
        </p>
        <p style={{ fontSize:13, color:'var(--text-3)', lineHeight:1.6, marginTop:8 }}>
          <strong>How to read this chart:</strong> Every department listed below performs <em>both</em> elective and emergency operations.
          For example, General Surgery performs planned bowel resections (elective) and also emergency appendectomies.
          The chart compares mortality rates between the planned and unplanned cases <em>within</em> each department,
          not between departments. Departments marked with * have very few cases, so their percentages are less reliable.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid-4 mb-20">
        {[
          { label:'Elective Mortality', val:'0.72%', color: COL_ELECTIVE },
          { label:'Emergency Mortality', val:'5.69%', color: COL_EMERGENCY },
          { label:'Overall Emergency Rate', val: fmtPct(data.totals.overall_emergency_pct), color:'var(--text)' },
          { label:'Risk Multiplier', val:'7.9x', color: COL_EMERGENCY },
        ].map(s => (
          <div className="card" key={s.label} style={{ padding:16 }}>
            <div className="label">{s.label}</div>
            <div className="big-num" style={{ color:s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Main grouped bar chart - wider YAxis for full names */}
      <div className="card mb-20">
        <div className="card-title">Mortality: Elective vs Emergency by Department</div>
        <div className="card-sub">
          Sorted by emergency mortality. Both bars share a common baseline for precise comparison (Munzner Ch. 7).
        </div>
        <div style={{ display:'flex', gap:16, marginBottom:12, fontSize:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:12, height:12, borderRadius:2, background: COL_ELECTIVE }} />
            <span style={{ color:'var(--text-2)' }}>Elective</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:12, height:12, borderRadius:2, background: COL_EMERGENCY }} />
            <span style={{ color:'var(--text-2)' }}>Emergency</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={420}>
          <BarChart data={barData} layout="vertical" margin={{ top:5, right:30, bottom:5, left:10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
            <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v => `${v}%`} />
            <YAxis type="category" dataKey="name" fontSize={11} fontFamily="IBM Plex Sans" width={140} tick={{ fill:'#4a4a4a' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="elective_mortality" name="Elective" fill={COL_ELECTIVE} radius={[0,3,3,0]} barSize={12} />
            <Bar dataKey="emergency_mortality" name="Emergency" fill={COL_EMERGENCY} radius={[0,3,3,0]} barSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detail: Emergency rate and risk multiplier */}
      <div className="grid-2 mb-20">
        <div className="card">
          <div className="card-title" style={{ fontSize:14 }}>Emergency Rate by Department</div>
          <div className="card-sub">Which departments carry the highest emergency load?</div>
          {allDepts.sort((a,b) => b.emergency_pct - a.emergency_pct).map((d) => {
            const maxPct = Math.max(...allDepts.map(x => x.emergency_pct));
            const isSmall = d.cases < SMALL_SAMPLE;
            return (
              <div key={d.code} style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 0' }}>
                <div style={{ width:120, fontSize:12, textAlign:'right', color:'var(--text-2)', flexShrink:0 }}>
                  {d.label}{isSmall ? ' *' : ''}
                </div>
                <div style={{ flex:1, height:14, background:'var(--bg-muted)', borderRadius:2, overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${(d.emergency_pct/maxPct)*100}%`, background: COL_EMERGENCY, borderRadius:2 }} />
                </div>
                <div className="mono" style={{ width:50, fontSize:11, textAlign:'right', color:'var(--text-3)' }}>{fmtPct(d.emergency_pct)}</div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-title" style={{ fontSize:14 }}>Risk Multiplier</div>
          <div className="card-sub">How many times higher is emergency mortality compared to elective?</div>
          {allDepts
            .filter(d => d.elective_mortality > 0)
            .map(d => ({ ...d, mult: d.emergency_mortality / d.elective_mortality }))
            .sort((a, b) => b.mult - a.mult)
            .map((d) => {
              const isSmall = d.cases < SMALL_SAMPLE;
              return (
                <div key={d.code} style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 0' }}>
                  <div style={{ width:120, fontSize:12, textAlign:'right', color:'var(--text-2)', flexShrink:0 }}>
                    {d.label}{isSmall ? ' *' : ''}
                  </div>
                  <div style={{ flex:1, height:14, background:'var(--bg-muted)', borderRadius:2, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${Math.min((d.mult/16)*100, 100)}%`, background:'#0072B2', borderRadius:2 }} />
                  </div>
                  <div className="mono" style={{ width:40, fontSize:11, textAlign:'right', color:'var(--text-2)' }}>
                    {d.mult.toFixed(1)}x
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Footnote */}
      <div className="card" style={{ background:'var(--bg-muted)', border:'1px solid var(--border-light)', padding:'16px 20px' }}>
        <div style={{ fontSize:12, color:'var(--text-2)', lineHeight:1.6 }}>
          <strong>*</strong> Anesthesiology (68 cases), Internal Medicine (89 cases), and Pediatrics (38 cases) have small sample sizes.
          "Department" refers to the medical team that owns the case. Anesthesiology owns pain procedures like nerve blocks;
          Internal Medicine owns procedures like endoscopies. Both are performed in the operating room.
          Small samples make their percentages less reliable.
        </div>
      </div>
    </div>
  );
}
