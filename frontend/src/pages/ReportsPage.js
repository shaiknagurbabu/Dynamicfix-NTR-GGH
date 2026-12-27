import React,{useEffect,useState} from 'react';
import htm from 'htm';
import {API_BASE,restoreData} from '../api.js';
import {currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);

export default function ReportsPage(){
 const [summary,setSummary]=useState(null);const [activity,setActivity]=useState([]);
 useEffect(()=>{Promise.all([fetch(`${API_BASE}/reports/summary`).then(r=>r.json()),fetch(`${API_BASE}/activity`).then(r=>r.json())]).then(([s,a])=>{setSummary(s);setActivity(a)}).catch(()=>{})},[]);
 const restore=async event=>{const file=event.target.files?.[0];if(!file)return;try{await restoreData(JSON.parse(await file.text()));window.location.hash='/overview'}catch(error){alert(error.message)}};
 const saveDownload=(blob,fileName)=>{const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=fileName;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const download=async(type)=>{
  const response=await fetch(`${API_BASE}/backup`);
  const data=await response.json();
  if(type==='json'){
   saveDownload(new Blob([JSON.stringify({generatedAt:new Date().toISOString(),summary,activity,data},null,2)],{type:'application/json'}),'dynamicfix-backup.json');
   return;
  }
  if(type==='xls'){
   let sheet='<table><tr><th>Project</th><th>Type</th><th>Date</th><th>Name</th><th>Category / Item</th><th>Amount</th><th>Status</th></tr>';
   for(const project of ['ntr','ggh']){
    for(const row of data[project].outstanding)sheet+=`<tr><td>${project}</td><td>Outstanding</td><td></td><td>${row.payee||''}</td><td>${row.category||''}</td><td>${row.pending||0}</td><td>Pending</td></tr>`;
    for(const row of data[project].history)sheet+=`<tr><td>${project}</td><td>History</td><td>${row.date||''}</td><td>${row.payee||''}</td><td>${row.category||''}</td><td>${row.amount||0}</td><td>${row.status||''}</td></tr>`;
    for(const row of data[project].daily)sheet+=`<tr><td>${project}</td><td>Daily</td><td>${row.date||''}</td><td>${row.sender||''}</td><td>Workers: ${row.workers||0}</td><td>${row.totalPayable||0}</td><td>Recorded</td></tr>`;
    for(const row of data[project].vendor)sheet+=`<tr><td>${project}</td><td>Vendor</td><td>${row.date||''}</td><td>${row.vendor||''}</td><td>${row.item||''}</td><td>${row.amount||0}</td><td>Recorded</td></tr>`;
   }
   sheet+='</table>';
   saveDownload(new Blob([sheet],{type:'application/vnd.ms-excel'}),'dynamicfix-report.xls');
   return;
  }
  let lines=['Type,Date,Project,Name,Category/Item,Amount,Status'];
  for(const project of ['ntr','ggh']){
   for(const row of data[project].outstanding)lines.push(['Outstanding','',project,row.payee||'',row.category||'',row.pending||0,'Pending'].join(','));
   for(const row of data[project].history)lines.push(['History',row.date||'',project,row.payee||'',row.category||'',row.amount||0,row.status||''].join(','));
   for(const row of data[project].daily)lines.push(['Daily',row.date||'',project,row.sender||'',`Workers: ${row.workers||0}`,row.totalPayable||0,'Recorded'].join(','));
   for(const row of data[project].vendor)lines.push(['Vendor',row.date||'',project,row.vendor||'',row.item||'',row.amount||0,'Recorded'].join(','));
  }
  saveDownload(new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'}),'dynamicfix-report.csv');
 };
 if(!summary)return html`<div className="card section"><div className="section-body">Loading reports...</div></div>`;
 return html`<div><section className="card section"><div className="section-head"><div><h2>Financial Reconciliation</h2><p>Paid history compared with daily wages and vendor spend</p></div><div className="toolbar"><button className="btn" onClick=${()=>window.print()}>Print Report</button><button className="btn primary" onClick=${()=>download('csv')}>Export CSV</button><button className="btn" onClick=${()=>download('xls')}>Export XLS</button><button className="btn" onClick=${()=>download('json')}>Backup JSON</button><label className="btn" style=${{cursor:'pointer'}}>Restore JSON<input type="file" accept="application/json" style=${{display:'none'}} onChange=${restore} /></label></div></div><div className="section-body"><div className="project-grid">${['ntr','ggh'].map(project=>{const row=summary[project];const name=project==='ntr'?'NTR Vidhya Seva Trust':'GGH Electrical Work';return html`<div className="card" key=${project}><div className=${'project-head '+project}><h2>${name}</h2></div><div className="section-body"><div className="metric-grid"><div className="metric"><small>Paid History</small><b>${currency(row.paid)}</b></div><div className="metric"><small>Expected</small><b>${currency(row.expected)}</b></div><div className="metric"><small>Variance</small><b className=${row.variance===0?'ggh':'amber'}>${currency(row.variance)}</b></div><div className="metric"><small>Pending Dues</small><b className="amber">${currency(row.pending)}</b></div><div className="metric"><small>Worker-Days</small><b>${row.workerDays}</b></div><div className="metric"><small>Vendor Spend</small><b>${currency(row.vendor)}</b></div></div></div></div>`})}</div></div></section><section className="card section"><div className="section-head"><h2>Recent Activity</h2></div><div className="section-body"><div className="table-wrap"><table><thead><tr><th>Time</th><th>Action</th><th>Project</th><th>Module</th><th>Record</th></tr></thead><tbody>${activity.length?activity.slice(0,30).map(row=>html`<tr key=${row.id}><td>${new Date(row.timestamp).toLocaleString()}</td><td>${row.action}</td><td>${row.project}</td><td>${row.section}</td><td>${row.recordId||'-'}</td></tr>`):html`<tr><td colSpan="5">No activity yet</td></tr>`}</tbody></table></div></div></section></div>`;
}
