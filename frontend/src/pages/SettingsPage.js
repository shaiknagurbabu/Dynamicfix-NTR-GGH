import React,{useEffect,useState} from 'react';
import htm from 'htm';
const html=htm.bind(React.createElement);

const defaults={company:'DynamicFix Tech Innovation Pvt Ltd',defaultProject:'overview',density:'comfortable',accent:'navy',dateFormat:'YYYY-MM-DD'};

export function applyPreferences(pref){
  const accent={navy:['#1f3864','#6688b9'],teal:['#1b5e5a','#65aaa4'],charcoal:['#334155','#64748b']}[pref.accent]||['#1f3864','#6688b9'];
  document.documentElement.style.setProperty('--ntr',accent[0]);
  document.documentElement.style.setProperty('--ggh',accent[1]);
  document.body.classList.toggle('dense-layout',pref.density==='compact');
  document.body.dataset.company=pref.company||defaults.company;
}

export default function SettingsPage(){
  const [pref,setPref]=useState(()=>{try{return {...defaults,...JSON.parse(localStorage.getItem('dynamicfix_preferences')||'{}')}}catch{return {...defaults}}});
  useEffect(()=>applyPreferences(pref),[]);
  const update=(key,value)=>{const next={...pref,[key]:value};setPref(next);localStorage.setItem('dynamicfix_preferences',JSON.stringify(next));applyPreferences(next)};
  const reset=()=>{setPref({...defaults});localStorage.setItem('dynamicfix_preferences',JSON.stringify(defaults));applyPreferences(defaults)};
  return html`<div><section className="card section"><div className="section-head"><div><h2>Workspace Preferences</h2><p>Saved locally in this browser</p></div><button className="btn danger" onClick=${reset}>Reset Defaults</button></div><div className="section-body"><div className="settings-grid"><label><span>Company name</span><input value=${pref.company} onChange=${e=>update('company',e.target.value)} /></label><label><span>Default landing module</span><select value=${pref.defaultProject} onChange=${e=>update('defaultProject',e.target.value)}><option value="overview">Overview</option><option value="ledger">Payee & Vendor Ledger</option><option value="calendar">Sequence Calendar</option><option value="reports">Reports & Backup</option><option value="alerts">Alerts & Tasks</option></select></label><label><span>Table density</span><select value=${pref.density} onChange=${e=>update('density',e.target.value)}><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label><label><span>Accent theme</span><select value=${pref.accent} onChange=${e=>update('accent',e.target.value)}><option value="navy">Navy</option><option value="teal">Teal</option><option value="charcoal">Charcoal</option></select></label><label><span>Date format</span><select value=${pref.dateFormat} onChange=${e=>update('dateFormat',e.target.value)}><option value="YYYY-MM-DD">YYYY-MM-DD</option><option value="DD-MM-YYYY">DD-MM-YYYY</option><option value="DD/MM/YYYY">DD/MM/YYYY</option></select></label></div></div></section><section className="card section"><div className="section-head"><div><h2>Active Preferences</h2><p>Applied immediately across the dashboard</p></div></div><div className="section-body"><div className="metric-grid"><div className="metric"><small>Landing module</small><b>${pref.defaultProject}</b></div><div className="metric"><small>Density</small><b>${pref.density}</b></div><div className="metric"><small>Accent</small><b>${pref.accent}</b></div><div className="metric"><small>Date format</small><b>${pref.dateFormat}</b></div></div></div></section></div>`;
}
