import React,{useEffect,useMemo,useState} from 'react';
import htm from 'htm';
import {getActivity,clearActivity} from '../api.js';
const html=htm.bind(React.createElement);

export default function AuditLogPage(){
 const [activity,setActivity]=useState([]);const [action,setAction]=useState('all');const [project,setProject]=useState('all');
 const reload=async()=>setActivity(await getActivity());
 useEffect(()=>{reload()},[]);
 const filtered=useMemo(()=>activity.filter(row=>(action==='all'||row.action===action)&&(project==='all'||row.project===project)),[activity,action,project]);
 const clear=async()=>{if(!confirm('Clear all audit history?'))return;await clearActivity();await reload()};
 const actions=[...new Set(activity.map(row=>row.action))].sort();
 return html`<div><section className="kpi-grid"><div className="card kpi"><div className="kpi-label">Total events</div><div className="kpi-value">${activity.length}</div></div><div className="card kpi"><div className="kpi-label">Creates</div><div className="kpi-value ggh">${activity.filter(r=>r.action==='create').length}</div></div><div className="card kpi"><div className="kpi-label">Updates</div><div className="kpi-value">${activity.filter(r=>r.action==='update').length}</div></div><div className="card kpi"><div className="kpi-label">Deletes</div><div className="kpi-value amber">${activity.filter(r=>r.action==='delete').length}</div></div></section><section className="card section"><div className="section-head"><div><h2>Audit Log</h2><p>Record changes and system actions</p></div><button className="btn danger" onClick=${clear}>Clear History</button></div><div className="section-body"><div className="toolbar"><select value=${action} onChange=${e=>setAction(e.target.value)}><option value="all">All actions</option>${actions.map(value=>html`<option key=${value} value=${value}>${value}</option>`)}</select><select value=${project} onChange=${e=>setProject(e.target.value)}><option value="all">All projects</option><option value="ntr">NTR</option><option value="ggh">GGH</option><option value="all">All</option></select><span style=${{marginLeft:'auto',fontSize:'12px',color:'#667085',alignSelf:'center'}}>${filtered.length} of ${activity.length} events</span></div><div className="table-wrap"><table><thead><tr><th>Time</th><th>Action</th><th>Project</th><th>Module</th><th>Record</th></tr></thead><tbody>${filtered.length?filtered.map(row=>html`<tr key=${row.id}><td>${new Date(row.timestamp).toLocaleString()}</td><td><span className=${'audit-badge '+row.action}>${row.action}</span></td><td>${row.project}</td><td>${row.section}</td><td>${row.recordId||'-'}</td></tr>`):html`<tr><td colSpan="5">No matching audit events</td></tr>`}</tbody></table></div></div></section></div>`;
}
