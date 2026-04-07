import { useState, useMemo } from 'react';
import modelData from '../data/modelCoefficients.json';
import { getRiskLevel } from '../theme.js';

function predict(model, features) {
  let logit = model.intercept;
  for (const key of Object.keys(model.coefficients)) {
    const scaled = (features[key] - model.scaler_mean[key]) / model.scaler_std[key];
    logit += model.coefficients[key] * scaled;
  }
  return 1 / (1 + Math.exp(-logit));
}

function getContributions(model, features) {
  const contribs = [];
  for (const key of Object.keys(model.coefficients)) {
    const scaled = (features[key] - model.scaler_mean[key]) / model.scaler_std[key];
    contribs.push({ key, contrib: model.coefficients[key] * scaled });
  }
  return contribs.sort((a, b) => Math.abs(b.contrib) - Math.abs(a.contrib));
}

const LABELS = {
  age:'Age', male:'Male', emergency:'Emergency', asa2:'ASA 2', asa3:'ASA 3',
  asa4plus:'ASA 4+', dept_cardiothoracic:'Cardiothoracic Surgery', dept_neurosurgery:'Neurosurgery',
  dept_general_surgery:'Gen. Surgery', or_duration:'OR Duration', bmi_underweight:'Underweight',
  cpb:'CPB', an_general:'General Anaesth.'
};

const DEPTS = [
  { value:'other', label:'Other / Low Risk' },
  { value:'dept_general_surgery', label:'General Surgery' },
  { value:'dept_neurosurgery', label:'Neurosurgery' },
  { value:'dept_cardiothoracic', label:'Cardiothoracic Surgery' },
];

function Gauge({ value, label, color, auc }) {
  const pct = Math.min(value * 100, 99.9);
  const display = pct < 1 ? pct.toFixed(2) : pct.toFixed(1);
  const risk = getRiskLevel(pct);
  return (
    <div className="card">
      <div className="label" style={{ marginBottom: 8 }}>{label}</div>
      <div style={{ display:'flex', alignItems:'baseline', gap:4 }}>
        <span className="big-num">{display}</span>
        <span style={{ fontSize:16, color:'var(--text-3)' }}>%</span>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:6, margin:'8px 0 14px' }}>
        <div style={{ width:10, height:10, borderRadius:'50%', background:risk.color }} />
        <span style={{ fontSize:13, fontWeight:600, color:risk.color }}>{risk.label} Risk</span>
      </div>
      <div style={{ height:5, background:'var(--bg-muted)', borderRadius:3, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${Math.max(Math.min(pct,100),0.4)}%`, background:color, borderRadius:3, transition:'width 0.4s ease' }} />
      </div>
      <div className="mono" style={{ fontSize:11, color:'var(--text-3)', marginTop:8 }}>AUC-ROC: {auc}</div>
    </div>
  );
}

function Bars({ contributions, color }) {
  const top = contributions.filter(c => Math.abs(c.contrib) > 0.01).slice(0, 7);
  const maxAbs = Math.max(...top.map(c => Math.abs(c.contrib)), 0.01);
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
      {top.map(({ key, contrib }) => (
        <div key={key} style={{ display:'flex', alignItems:'center', gap:6 }}>
          <div style={{ width:95, fontSize:12, color:'var(--text-2)', textAlign:'right', flexShrink:0 }}>{LABELS[key]}</div>
          <div style={{ flex:1, height:14, position:'relative' }}>
            <div style={{ position:'absolute', left:'50%', top:0, bottom:0, width:1, background:'var(--border)' }} />
            <div style={{
              position:'absolute', height:10, top:2, borderRadius:2,
              transition:'width 0.3s',
              ...(contrib >= 0
                ? { left:'50%', width:`${(contrib/maxAbs)*48}%`, background:color }
                : { right:'50%', width:`${(Math.abs(contrib)/maxAbs)*48}%`, background:'var(--cat-1)' })
            }} />
          </div>
          <div className="mono" style={{ width:42, fontSize:11, textAlign:'right', color: contrib >= 0 ? color : 'var(--cat-1)' }}>
            {contrib >= 0 ? '+' : ''}{contrib.toFixed(2)}
          </div>
        </div>
      ))}
      <div style={{ fontSize:11, color:'var(--text-3)', textAlign:'center', marginTop:2 }}>
        ← reduces risk | increases risk →
      </div>
    </div>
  );
}

export default function RiskCalculator() {
  const [age, setAge] = useState(55);
  const [sex, setSex] = useState('F');
  const [asa, setAsa] = useState(2);
  const [dept, setDept] = useState('other');
  const [emergency, setEmergency] = useState(false);
  const [orDuration, setOrDuration] = useState(120);
  const [heightCm, setHeightCm] = useState(165);
  const [weightKg, setWeightKg] = useState(65);
  const [cpb, setCpb] = useState(false);
  const [anGeneral, setAnGeneral] = useState(true);

  const bmi = useMemo(() => weightKg / ((heightCm / 100) ** 2), [heightCm, weightKg]);

  const features = useMemo(() => ({
    age, male: sex==='M'?1:0, emergency: emergency?1:0,
    asa2: asa===2?1:0, asa3: asa===3?1:0, asa4plus: asa>=4?1:0,
    dept_cardiothoracic: dept==='dept_cardiothoracic'?1:0,
    dept_neurosurgery: dept==='dept_neurosurgery'?1:0,
    dept_general_surgery: dept==='dept_general_surgery'?1:0,
    or_duration: orDuration, bmi_underweight: bmi<18.5?1:0,
    cpb: cpb?1:0, an_general: anGeneral?1:0,
  }), [age, sex, asa, dept, emergency, orDuration, bmi, cpb, anGeneral]);

  const mp = predict(modelData.mortality, features);
  const ip = predict(modelData.icu_admission, features);
  const mc = getContributions(modelData.mortality, features);
  const ic = getContributions(modelData.icu_admission, features);

  const tog = (active) => ({
    background: active ? 'var(--accent)' : 'var(--bg-card)',
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius:4, color: active ? '#fff' : 'var(--text-2)',
    padding:'6px 14px', fontSize:13, cursor:'pointer',
    fontWeight: active ? 600 : 400, fontFamily:'var(--font)',
  });
  const lbl = { fontSize:11, fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--text-3)', marginBottom:6, display:'block' };

  return (
    <div>
      <div className="grid-2 mb-20">
        <Gauge value={mp} label="In-Hospital Mortality" color="var(--risk-high)" auc="0.875" />
        <Gauge value={ip} label="ICU Admission" color="var(--seq-4)" auc="0.944" />
      </div>
      <div className="grid-2 mb-24">
        <div className="card">
          <div className="card-title" style={{fontSize:14}}>Mortality Drivers</div>
          <div className="card-sub">Logit contribution per feature</div>
          <Bars contributions={mc} color="var(--risk-high)" />
        </div>
        <div className="card">
          <div className="card-title" style={{fontSize:14}}>ICU Admission Drivers</div>
          <div className="card-sub">Logit contribution per feature</div>
          <Bars contributions={ic} color="var(--seq-4)" />
        </div>
      </div>
      <div className="card">
        <div className="card-title">Patient & Procedure</div>
        <div className="card-sub">Adjust inputs to update predictions</div>
        <div className="grid-3 mb-20">
          <div>
            <label style={lbl}>Age: {age}</label>
            <input type="range" min={20} max={95} value={age} onChange={e=>setAge(+e.target.value)} style={{width:'100%',accentColor:'var(--accent)'}} />
          </div>
          <div>
            <label style={lbl}>Sex</label>
            <div style={{display:'flex',gap:6}}>
              <button style={tog(sex==='F')} onClick={()=>setSex('F')}>Female</button>
              <button style={tog(sex==='M')} onClick={()=>setSex('M')}>Male</button>
            </div>
          </div>
          <div>
            <label style={lbl}>ASA</label>
            <div style={{display:'flex',gap:4}}>
              {[1,2,3,4,5].map(v=><button key={v} style={tog(asa===v)} onClick={()=>setAsa(v)}>{v}</button>)}
            </div>
          </div>
        </div>
        <div className="grid-3 mb-20">
          <div>
            <label style={lbl}>Department</label>
            <select value={dept} onChange={e=>setDept(e.target.value)} style={{width:'100%',padding:'7px 10px',fontSize:13,borderRadius:4,border:'1px solid var(--border)',fontFamily:'var(--font)'}}>
              {DEPTS.map(d=><option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Case Type</label>
            <div style={{display:'flex',gap:6}}>
              <button style={tog(!emergency)} onClick={()=>setEmergency(false)}>Elective</button>
              <button style={tog(emergency)} onClick={()=>setEmergency(true)}>Emergency</button>
            </div>
          </div>
          <div>
            <label style={lbl}>Anaesthesia</label>
            <div style={{display:'flex',gap:6}}>
              <button style={tog(anGeneral)} onClick={()=>setAnGeneral(true)}>General</button>
              <button style={tog(!anGeneral)} onClick={()=>setAnGeneral(false)}>Other</button>
            </div>
          </div>
        </div>
        <div className="grid-3">
          <div>
            <label style={lbl}>OR Duration: {orDuration} min</label>
            <input type="range" min={15} max={600} value={orDuration} onChange={e=>setOrDuration(+e.target.value)} style={{width:'100%',accentColor:'var(--accent)'}} />
          </div>
          <div>
            <label style={lbl}>Height / Weight</label>
            <div style={{display:'flex',gap:8}}>
              <input type="number" value={heightCm} onChange={e=>setHeightCm(+e.target.value)} style={{width:'50%',padding:'6px 8px',fontSize:13,borderRadius:4,border:'1px solid var(--border)',fontFamily:'var(--font-mono)'}} />
              <input type="number" value={weightKg} onChange={e=>setWeightKg(+e.target.value)} style={{width:'50%',padding:'6px 8px',fontSize:13,borderRadius:4,border:'1px solid var(--border)',fontFamily:'var(--font-mono)'}} />
            </div>
            <div style={{fontSize:12,marginTop:3,color:bmi<18.5?'var(--risk-mod)':'var(--text-3)'}}>BMI: {bmi.toFixed(1)}{bmi<18.5?' (Underweight)':''}</div>
          </div>
          <div>
            <label style={lbl}>CPB</label>
            <div style={{display:'flex',gap:6}}>
              <button style={tog(!cpb)} onClick={()=>setCpb(false)}>No</button>
              <button style={tog(cpb)} onClick={()=>setCpb(true)}>Yes</button>
            </div>
          </div>
        </div>
      </div>
      <div style={{marginTop:14,fontSize:11,color:'var(--text-3)',display:'flex',flexDirection:'column',gap:4,borderTop:'1px solid var(--border-light)',paddingTop:10}}>
        <span>Logistic regression | n=130,960 | Train: 104,768 | Test: 26,192 | class_weight=balanced</span>
        <span>Single-centre, all-Asian cohort (Seoul National University Hospital)</span>
        <span style={{fontStyle:'italic'}}>Only 4 departments shown because the model uses the 3 departments with statistically significant coefficients (General Surgery, Neurosurgery, Cardiothoracic Surgery). All other departments are grouped as "Other / Low Risk". The full department breakdown is in the Outcome Breakdown and Emergency Burden tabs.</span>
      </div>
    </div>
  );
}
