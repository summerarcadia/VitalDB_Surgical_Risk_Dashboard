import { useState, useRef, useEffect } from 'react';
import LandingPage from './components/LandingPage.jsx';
import RiskCalculator from './components/RiskCalculator.jsx';
import EmergencyBurden from './components/EmergencyBurden.jsx';
import BmiParadox from './components/BmiParadox.jsx';
import OutcomeBreakdown from './components/OutcomeBreakdown.jsx';
import AnesthesiaLOS from './components/AnesthesiaLOS.jsx';
import CpbDeepDive from './components/CpbDeepDive.jsx';
import OrEfficiency from './components/OrEfficiency.jsx';
import HeatmapTab from './components/HeatmapTab.jsx';
import SankeyTab from './components/SankeyTab.jsx';
import BubbleTab from './components/BubbleTab.jsx';
import RadarTab from './components/RadarTab.jsx';
import SparklineTab from './components/SparklineTab.jsx';
import OrUtilTab from './components/OrUtilTab.jsx';
import IcuBurdenTab from './components/IcuBurdenTab.jsx';
import LosTab from './components/LosTab.jsx';

const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'calc', label: 'Risk Model' },
  { id: 'or', label: 'OR Duration & Outcomes' },
  {
    label: 'Population Overview',
    children: [
      { id: 'outcomes', label: 'Outcome Breakdown' },
      { id: 'emerg', label: 'Emergency Burden' },
      { id: 'sankey', label: 'Patient Flow' },
    ],
  },
  {
    label: 'Clinical Deep Dives',
    children: [
      { id: 'bmi', label: 'BMI Paradox' },
      { id: 'anaesth', label: 'Anaesthesia & LOS' },
      { id: 'cpb', label: 'CPB Deep Dive' },
    ],
  },
  {
    label: 'Department Analysis',
    children: [
      { id: 'heatmap', label: 'Risk by Age & Department' },
      { id: 'bubble', label: 'Department Risk Landscape' },
      { id: 'radar', label: 'Department Profiles' },
      { id: 'sparkline', label: 'Age-Risk Trends' },
    ],
  },
  {
    label: 'Operational Efficiency',
    children: [
      { id: 'or_util', label: 'OR Utilisation' },
      { id: 'icu_burden', label: 'ICU Bed-Day Burden' },
      { id: 'los', label: 'Length of Stay Patterns' },
    ],
  },
];

const COMPONENTS = {
  calc: RiskCalculator, emerg: EmergencyBurden, bmi: BmiParadox,
  outcomes: OutcomeBreakdown, anaesth: AnesthesiaLOS, cpb: CpbDeepDive, or: OrEfficiency,
  heatmap: HeatmapTab, sankey: SankeyTab, bubble: BubbleTab, radar: RadarTab, sparkline: SparklineTab,
  or_util: OrUtilTab, icu_burden: IcuBurdenTab, los: LosTab,
};

// Get all tab IDs that belong to a nav group
function getGroupIds(navItem) {
  if (navItem.children) return navItem.children.map(c => c.id);
  return [navItem.id];
}

function DropdownNav({ item, activeTab, onNavigate }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const closeTimer = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleMouseEnter = () => {
    if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; }
    setOpen(true);
  };
  const handleMouseLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 250);
  };

  if (!item.children) {
    return (
      <button onClick={() => onNavigate(item.id)} style={{
        background: 'none', border: 'none', cursor: 'pointer',
        borderBottom: activeTab === item.id ? '2px solid var(--accent)' : '2px solid transparent',
        padding: '8px 16px', fontSize: 13, fontFamily: 'var(--font)',
        fontWeight: activeTab === item.id ? 600 : 400,
        color: activeTab === item.id ? 'var(--text)' : 'var(--text-3)',
        whiteSpace: 'nowrap',
      }}>{item.label}</button>
    );
  }

  const isActive = item.children.some(c => c.id === activeTab);
  const activeChild = item.children.find(c => c.id === activeTab);

  return (
    <div ref={ref} style={{ position: 'relative' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
          padding: '8px 16px', fontSize: 13, fontFamily: 'var(--font)',
          fontWeight: isActive ? 600 : 400,
          color: isActive ? 'var(--text)' : 'var(--text-3)',
          whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4,
        }}>
        {isActive && activeChild
          ? <>{item.label}<span style={{ color: 'var(--accent)', fontWeight: 600 }}> : {activeChild.label}</span></>
          : item.label
        }
        <svg width="10" height="6" viewBox="0 0 10 6" style={{ opacity: 0.5, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, zIndex: 100,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          padding: '6px 0', minWidth: 230, marginTop: 0,
          paddingTop: 4,
        }}>
          {item.children.map(child => (
            <button key={child.id}
              onClick={() => { onNavigate(child.id); setOpen(false); }}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                background: activeTab === child.id ? 'var(--accent-light)' : 'none',
                border: 'none', cursor: 'pointer',
                padding: '9px 18px', fontSize: 13, fontFamily: 'var(--font)',
                fontWeight: activeTab === child.id ? 600 : 400,
                color: activeTab === child.id ? 'var(--accent)' : 'var(--text-2)',
              }}
              onMouseEnter={e => { if (activeTab !== child.id) e.target.style.background = 'var(--bg-muted)'; }}
              onMouseLeave={e => { if (activeTab !== child.id) e.target.style.background = 'none'; }}
            >
              {child.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('home');

  const handleNavigate = (tabId) => {
    setTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', padding: '20px 0 0' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-3)', fontWeight: 600, marginBottom: 2 }}>
              VitalDB Open Dataset
            </div>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 600, marginBottom: 2, cursor: 'pointer' }}
              onClick={() => handleNavigate('home')}>
              Surgical Risk Visualisation
            </h1>
            <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 14 }}>
              130,960 operations &middot; Seoul National University Hospital &middot; For public health analysts and hospital administrators
            </p>
          </div>
          <nav style={{ display: 'flex', gap: 0, alignItems: 'stretch' }}>
            {NAV.map((item, i) => (
              <DropdownNav key={item.label} item={item} activeTab={tab} onNavigate={handleNavigate} />
            ))}
          </nav>
        </div>
      </header>
      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 32px 48px' }}>
        {tab === 'home'
          ? <LandingPage onNavigate={handleNavigate} />
          : (() => { const View = COMPONENTS[tab]; return View ? <View /> : null; })()
        }
      </main>
    </div>
  );
}
