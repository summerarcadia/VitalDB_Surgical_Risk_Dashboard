import { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, ResponsiveContainer, Cell, ReferenceLine, ComposedChart, Line } from 'recharts';
import data from '../data/precomputed.json';
import { CATEGORICAL, fmtPct, fmtNum } from '../theme.js';

/*
 * BMI Paradox - REBUILT
 *
 * Fixes:
 * 1. Added personal BMI input ("Enter your profile") with reference line on chart
 * 2. Added WHO category labels directly on the area chart (direct annotation, Ch. 5)
 * 3. Added ICU vs Mortality dual-line comparison chart
 *
 * Munzner: Position on both axes (Ch. 5), reference lines as direct annotation (Ch. 5),
 * juxtaposed views (Ch. 12).
 */

const bmiCurve = data.bmi_curve;
const bmiBands = data.bmi_bands;
const bmiDept = data.bmi_underweight_by_dept;

// WHO category boundaries and labels
const WHO_CATS = [
  { lo: 14, hi: 18.5, label: 'Underweight', color: '#D55E00' },
  { lo: 18.5, hi: 25, label: 'Normal', color: '#009E73' },
  { lo: 25, hi: 30, label: 'Overweight', color: '#E69F00' },
  { lo: 30, hi: 35, label: 'Obese', color: '#CC79A7' },
  { lo: 35, hi: 44, label: 'Morbidly Obese', color: '#882255' },
];

function getBmiCategory(bmi) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  if (bmi < 35) return 'Obese';
  return 'Morbidly Obese';
}

function getBmiCategoryColor(bmi) {
  const cat = WHO_CATS.find(c => bmi >= c.lo && bmi < c.hi);
  return cat ? cat.color : '#882255';
}

function Tip({ active, payload, userBmi }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const isUserBin = userBmi && d.bmi_lo <= userBmi && d.bmi_hi > userBmi;
  return (
    <div style={{ background:'#fff', border:`1px solid ${isUserBin ? '#0072B2' : 'var(--border)'}`, borderRadius:6, padding:'10px 14px', fontSize:12, fontFamily:'IBM Plex Sans', boxShadow:'0 2px 6px rgba(0,0,0,0.06)' }}>
      <div style={{ fontWeight:600, marginBottom:3 }}>BMI {d.bmi_lo}-{d.bmi_hi} {isUserBin ? '(Selected range)' : ''}</div>
      <div>Mortality: <strong>{fmtPct(d.mortality_pct)}</strong></div>
      <div>ICU: {fmtPct(d.icu_pct)}</div>
      <div style={{ color:'#888', fontSize:11 }}>n = {fmtNum(d.cases)}</div>
    </div>
  );
}

export default function BmiParadox() {
  const [metric, setMetric] = useState('mortality_pct');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');

  const userBmi = useMemo(() => {
    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);
    if (h > 0 && w > 0) return w / ((h / 100) ** 2);
    return null;
  }, [heightCm, weightKg]);

  const userCategory = userBmi ? getBmiCategory(userBmi) : null;
  const userCategoryColor = userBmi ? getBmiCategoryColor(userBmi) : null;

  // Find user's mortality/icu from the curve data
  const userBin = userBmi ? bmiCurve.find(d => userBmi >= d.bmi_lo && userBmi < d.bmi_hi) : null;

  const metricLabel = metric === 'mortality_pct' ? 'In-Hospital Mortality' : 'ICU Admission';

  const tog = (active) => ({
    background: active ? 'var(--accent)' : 'var(--bg-card)',
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius:4, color: active ? '#fff' : 'var(--text-2)',
    padding:'5px 12px', fontSize:12, cursor:'pointer', fontWeight: active ? 600 : 400, fontFamily:'var(--font)',
  });

  return (
    <div>
      <div className="card mb-20" style={{ borderLeft:'4px solid var(--accent)' }}>
        <div className="card-title">The BMI Paradox in Surgical Outcomes</div>
        <p style={{ fontSize:14, color:'var(--text-2)', lineHeight:1.6, marginTop:4 }}>
          Underweight patients (BMI &lt;18.5) have the highest surgical mortality at 3.9%,
          more than triple the 1.18% in normal-weight patients. Obesity does not elevate risk.
          The mortality nadir sits in the overweight range (BMI 25-30), not normal weight.
          This likely reflects cachexia from cancer or chronic disease in the underweight group.
        </p>
      </div>

      {/* Personal BMI Input */}
      <div className="card mb-20" style={{ borderLeft:'4px solid #0072B2' }}>
        <div className="card-title" style={{ fontSize:15 }}>Highlight a BMI Value</div>
        <div className="card-sub" style={{ marginBottom:12 }}>
          Enter a height and weight to see where that BMI falls on the charts below.
        </div>
        <div className="bmi-input-row">
          <label>Height:</label>
          <input type="number" placeholder="cm" value={heightCm} onChange={e => setHeightCm(e.target.value)} min={100} max={250} />
          <span style={{ fontSize:11, color:'var(--text-3)' }}>cm</span>
          <div style={{ width:16 }} />
          <label>Weight:</label>
          <input type="number" placeholder="kg" value={weightKg} onChange={e => setWeightKg(e.target.value)} min={20} max={300} />
          <span style={{ fontSize:11, color:'var(--text-3)' }}>kg</span>
          {userBmi && (
            <div style={{ marginLeft:16, display:'flex', alignItems:'center', gap:8, animation:'fadeIn 0.3s ease' }}>
              <div style={{
                background: userCategoryColor,
                color: '#fff',
                padding: '4px 12px',
                borderRadius: 4,
                fontSize: 13,
                fontWeight: 600,
                fontFamily: 'var(--font-mono)',
              }}>
                BMI {userBmi.toFixed(1)}
              </div>
              <span style={{ fontSize:13, fontWeight:500, color: userCategoryColor }}>
                {userCategory}
              </span>
              {userBin && (
                <span style={{ fontSize:12, color:'var(--text-3)' }}>
                  &middot; Mortality in this range: {fmtPct(userBin.mortality_pct)} &middot; ICU: {fmtPct(userBin.icu_pct)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div style={{ display:'flex', gap:6, marginBottom:16 }}>
        <button style={tog(metric==='mortality_pct')} onClick={()=>setMetric('mortality_pct')}>Mortality</button>
        <button style={tog(metric==='icu_pct')} onClick={()=>setMetric('icu_pct')}>ICU Admission</button>
      </div>

      {/* Main area chart with WHO category bands and user marker */}
      <div className="card mb-20">
        <div className="card-title">{metricLabel} by BMI</div>
        <div className="card-sub">
          Area chart with WHO category regions shown directly. Dashed lines mark thresholds.
          {userBmi && ' The selected BMI is marked with the blue line.'}
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={bmiCurve} margin={{ top:30, right:30, bottom:35, left:55 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" />

            {/* WHO category background regions */}
            {WHO_CATS.map(cat => (
              <ReferenceLine key={cat.label} x={cat.lo} stroke="transparent">
              </ReferenceLine>
            ))}

            <XAxis dataKey="bmi_mid" type="number" domain={[14,44]} tickCount={8} fontSize={11} fontFamily="IBM Plex Mono"
              label={{ value:'BMI (kg/m\u00B2)', position:'bottom', offset:18, style:{ fontSize:12, fontFamily:'IBM Plex Sans', fill:'#4a4a4a' } }} />
            <YAxis fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v=>`${v}%`}
              label={{ value:metricLabel, angle:-90, position:'insideLeft', offset:-40, style:{ fontSize:12, fontFamily:'IBM Plex Sans', fill:'#4a4a4a' } }} />
            <Tooltip content={<Tip userBmi={userBmi} />} />

            {/* Category threshold lines with labels */}
            <ReferenceLine x={18.5} stroke="#D55E00" strokeDasharray="4 4"
              label={{ value:'Underweight | Normal', position:'top', fontSize:9, fill:'#D55E00', offset:5 }} />
            <ReferenceLine x={25} stroke="#888" strokeDasharray="4 4"
              label={{ value:'Normal | Overweight', position:'top', fontSize:9, fill:'#888', offset:5 }} />
            <ReferenceLine x={30} stroke="#888" strokeDasharray="4 4"
              label={{ value:'Overweight | Obese', position:'top', fontSize:9, fill:'#888', offset:5 }} />
            <ReferenceLine x={35} stroke="#888" strokeDasharray="4 4"
              label={{ value:'Obese | Morbid', position:'top', fontSize:9, fill:'#888', offset:5 }} />

            {/* User's BMI marker */}
            {userBmi && userBmi >= 14 && userBmi <= 44 && (
              <ReferenceLine x={userBmi} stroke="#0072B2" strokeWidth={2.5}
                label={{ value:`You: ${userBmi.toFixed(1)}`, position:'insideTopRight', fontSize:11, fill:'#0072B2', fontWeight:700 }} />
            )}

            <Area type="monotone" dataKey={metric} stroke="#0072B2" strokeWidth={2} fill="#56B4E9" fillOpacity={0.5}
              dot={{ r:3, fill:'#0072B2', stroke:'#fff', strokeWidth:1.5 }}
              activeDot={{ r:5, fill:'#08519c', stroke:'#fff', strokeWidth:2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ICU vs Mortality dual line chart */}
      <div className="card mb-20">
        <div className="card-title">ICU Admission vs Mortality by BMI</div>
        <div className="card-sub">
          Both curves show a similar U-shape. ICU rates are consistently higher but follow the same pattern,
          confirming that the BMI effect applies to both outcomes.
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={bmiCurve} margin={{ top:15, right:30, bottom:35, left:55 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" />
            <XAxis dataKey="bmi_mid" type="number" domain={[14,44]} tickCount={8} fontSize={11} fontFamily="IBM Plex Mono"
              label={{ value:'BMI (kg/m\u00B2)', position:'bottom', offset:18, style:{ fontSize:12, fontFamily:'IBM Plex Sans', fill:'#4a4a4a' } }} />
            <YAxis fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v=>`${v}%`}
              label={{ value:'Rate (%)', angle:-90, position:'insideLeft', offset:-40, style:{ fontSize:12, fontFamily:'IBM Plex Sans', fill:'#4a4a4a' } }} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:6, padding:'10px 14px', fontSize:12, fontFamily:'IBM Plex Sans', boxShadow:'0 2px 6px rgba(0,0,0,0.06)' }}>
                    <div style={{ fontWeight:600, marginBottom:3 }}>BMI {d.bmi_lo}-{d.bmi_hi}</div>
                    <div><span style={{color:'#882255'}}>Mortality:</span> <strong>{fmtPct(d.mortality_pct)}</strong></div>
                    <div><span style={{color:'#D55E00'}}>ICU:</span> <strong>{fmtPct(d.icu_pct)}</strong></div>
                    <div style={{ color:'#888', fontSize:11 }}>n = {fmtNum(d.cases)}</div>
                  </div>
                );
              }}
            />

            {userBmi && userBmi >= 14 && userBmi <= 44 && (
              <ReferenceLine x={userBmi} stroke="#0072B2" strokeWidth={2} strokeDasharray="6 3"
                label={{ value:`You`, position:'top', fontSize:10, fill:'#0072B2', fontWeight:600 }} />
            )}

            <Area type="monotone" dataKey="icu_pct" stroke="#D55E00" strokeWidth={2} fill="#D55E00" fillOpacity={0.1}
              dot={{ r:2, fill:'#D55E00' }} name="ICU Admission" />
            <Line type="monotone" dataKey="mortality_pct" stroke="#882255" strokeWidth={2.5}
              dot={{ r:3, fill:'#882255', stroke:'#fff', strokeWidth:1.5 }} name="Mortality" />
          </ComposedChart>
        </ResponsiveContainer>
        <div style={{ display:'flex', gap:20, justifyContent:'center', fontSize:12, marginTop:8 }}>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:20, height:3, background:'#882255', borderRadius:1 }} />
            <span style={{ color:'var(--text-2)' }}>Mortality</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:20, height:8, background:'#D55E00', opacity:0.3, borderRadius:1 }} />
            <span style={{ color:'var(--text-2)' }}>ICU Admission</span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title" style={{fontSize:14}}>Mortality by WHO Category</div>
          <div className="card-sub">Bar length along common baseline for precise comparison</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={bmiBands} layout="vertical" margin={{ top:5, right:20, bottom:5, left:10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaeae6" horizontal={false} />
              <XAxis type="number" fontSize={11} fontFamily="IBM Plex Mono" tickFormatter={v=>`${v}%`} />
              <YAxis type="category" dataKey="label" fontSize={12} fontFamily="IBM Plex Sans" width={105} />
              <Tooltip formatter={v => [`${v.toFixed(2)}%`, 'Mortality']} contentStyle={{ fontSize:12, fontFamily:'IBM Plex Sans' }} />
              <Bar dataKey="mortality_pct" radius={[0,3,3,0]}>
                {bmiBands.map(e => {
                  const isUser = userCategory === e.label;
                  return <Cell key={e.label}
                    fill={e.label==='Underweight' ? '#D55E00' : e.label==='Morbidly Obese' ? '#E69F00' : '#0072B2'}
                    stroke={isUser ? '#0072B2' : 'none'}
                    strokeWidth={isUser ? 3 : 0}
                  />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ fontSize:11, color:'var(--text-3)', marginTop:4 }}>
            {bmiBands.map(b => (
              <span key={b.label} style={{ marginRight:10, fontWeight: userCategory === b.label ? 700 : 400, color: userCategory === b.label ? '#0072B2' : 'var(--text-3)' }}>
                {b.label}: n={fmtNum(b.cases)} {userCategory === b.label ? '(selected)' : ''}
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title" style={{fontSize:14}}>Underweight Patients by Department</div>
          <div className="card-sub">General Surgery dominates, suggesting oncological burden</div>
          {bmiDept.map((d, i) => (
            <div key={d.label} style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 0' }}>
              <div style={{ width:105, fontSize:12, textAlign:'right', color:'var(--text-2)', flexShrink:0 }}>{d.label}</div>
              <div style={{ flex:1, height:14, background:'var(--bg-muted)', borderRadius:2, overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${(d.pct_of_underweight/bmiDept[0].pct_of_underweight)*100}%`, background:CATEGORICAL[i%CATEGORICAL.length], borderRadius:2 }} />
              </div>
              <div className="mono" style={{ width:70, fontSize:11, textAlign:'right', color:'var(--text-3)' }}>{d.pct_of_underweight}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
