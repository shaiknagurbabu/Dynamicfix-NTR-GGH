import React,{useEffect,useState} from 'react';
import htm from 'htm';
import {API_BASE,restoreData} from '../api.js';
import {currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);

export default function ReportsPage(){
 const [summary,setSummary]=useState(null);const [activity,setActivity]=useState([]);
 useEffect(()=>{Promise.all([fetch(`${API_BASE}/reports/summary`).then(r=>r.json()),fetch(`${API_BASE}/activity`).then(r=>r.json())]).then(([s,a])=>{setSummary(s);setActivity(a)}).catch(()=>{})},[]);
 const restore=async event=>{const file=event.target.files?.[0];if(!file)return;try{await restoreData(JSON.parse(await file.text()));window.location.hash='/overview'}catch(error){alert(error.message)}};
 const download=(type)=>{
  const endpoint=type==='xls'?'xls':type==='json'?'json':'csv';
  const link=document.createElement('a');
  link.href=`${API_BASE}/reports/${endpoint}`;
  link.target='_blank';
  link.rel='noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
 };
 if(!summary)return html`<div className="card section"><div className="section-body">Loading reports...</div></div>`;
 return html`<div><section className="card section"><div className="section-head"><div><h2>Financial Reconciliation</h2><p>Paid history compared with daily wages and vendor spend</p></div><div className="toolbar"><button className="btn" onClick=${()=>window.print()}>Print Report</button><button className="btn primary" onClick=${()=>download('csv')}>Export CSV</button><button className="btn" onClick=${()=>download('xls')}>Export XLS</button><button className="btn" onClick=${()=>download('json')}>Backup JSON</button><label className="btn" style=${{cursor:'pointer'}}>Restore JSON<input type="file" accept="application/json" style=${{display:'none'}} onChange=${restore} /></label></div></div><div className="section-body"><div className="project-grid">${['ntr','ggh'].map(project=>{const row=summary[project];const name=project==='ntr'?'NTR Vidhya Seva Trust':'GGH Electrical Work';return html`<div className="card" key=${project}><div className=${'project-head '+project}><h2>${name}</h2></div><div className="section-body"><div className="metric-grid"><div className="metric"><small>Paid History</small><b>${currency(row.paid)}</b></div><div className="metric"><small>Expected</small><b>${currency(row.expected)}</b></div><div className="metric"><small>Variance</small><b className=${row.variance===0?'ggh':'amber'}>${currency(row.variance)}</b></div><div className="metric"><small>Pending Dues</small><b className="amber">${currency(row.pending)}</b></div><div className="metric"><small>Worker-Days</small><b>${row.workerDays}</b></div><div className="metric"><small>Vendor Spend</small><b>${currency(row.vendor)}</b></div></div></div></div>`})}</div></div></section><section className="card section"><div className="section-head"><h2>Recent Activity</h2></div><div className="section-body"><div className="table-wrap"><table><thead><tr><th>Time</th><th>Action</th><th>Project</th><th>Module</th><th>Record</th></tr></thead><tbody>${activity.length?activity.slice(0,30).map(row=>html`<tr key=${row.id}><td>${new Date(row.timestamp).toLocaleString()}</td><td>${row.action}</td><td>${row.project}</td><td>${row.section}</td><td>${row.recordId||'-'}</td></tr>`):html`<tr><td colSpan="5">No activity yet</td></tr>`}</tbody></table></div></div></section></div>`;
}
