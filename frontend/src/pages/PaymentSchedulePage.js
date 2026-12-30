import React,{useMemo,useState} from 'react';
import htm from 'htm';
import {currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);

export default function PaymentSchedulePage({data,navigate}){
 const [filter,setFilter]=useState('all');
 const today=new Date();today.setHours(0,0,0,0);
 const rows=useMemo(()=>{
  const all=[];
  for(const project of ['ntr','ggh'])for(const row of data[project].outstanding){
   const pending=Number(row.pending)||0;if(pending<=0)continue;
   const due=row.dueDate?new Date(row.dueDate+'T00:00:00'):null;
   let status='not-scheduled';
   if(due){const diff=Math.ceil((due-today)/86400000);status=diff<0?'overdue':diff<=7?'due-soon':'scheduled'}
   all.push({id:row.id,project,payee:row.payee||'Unknown',category:row.category||'Outstanding',amount:pending,dueDate:row.dueDate||'',status});
  }
  return all.filter(row=>filter==='all'||row.status===filter).sort((a,b)=>(a.dueDate||'9999-12-31').localeCompare(b.dueDate||'9999-12-31'));
 },[data,filter,today]);
 const total=rows.reduce((sum,row)=>sum+row.amount,0);
 return html`<div><section className="kpi-grid"><div className="card kpi"><div className="kpi-label">Scheduled Amount</div><div className="kpi-value">${currency(total)}</div></div><div className="card kpi"><div className="kpi-label">Overdue</div><div className="kpi-value amber">${rows.filter(r=>r.status==='overdue').length}</div></div><div className="card kpi"><div className="kpi-label">Due Within 7 Days</div><div className="kpi-value">${rows.filter(r=>r.status==='due-soon').length}</div></div><div className="card kpi"><div className="kpi-label">Not Scheduled</div><div className="kpi-value ggh">${rows.filter(r=>r.status==='not-scheduled').length}</div></div></section><section className="card section"><div className="section-head"><div><h2>Payment Schedule</h2><p>Due-date forecast for outstanding balances</p></div><select value=${filter} onChange=${e=>setFilter(e.target.value)}><option value="all">All statuses</option><option value="overdue">Overdue</option><option value="due-soon">Due soon</option><option value="scheduled">Scheduled</option><option value="not-scheduled">Not scheduled</option></select></div><div className="section-body"><div className="table-wrap"><table><thead><tr><th>Project</th><th>Payee</th><th>Category</th><th>Due Date</th><th>Status</th><th className="right">Amount</th><th className="right">Action</th></tr></thead><tbody>${rows.length?rows.map(row=>html`<tr key=${row.project+'-'+row.id}><td><span className=${'badge '+row.project}>${row.project.toUpperCase()}</span></td><td><b>${row.payee}</b></td><td>${row.category}</td><td>${row.dueDate||'-'}</td><td><span className=${'schedule-status '+row.status}>${row.status.replace('-',' ')}</span></td><td className="right"><b>${currency(row.amount)}</b></td><td className="right"><button className="btn" onClick=${()=>navigate('/'+row.project+'/centre')}>Open</button></td></tr>`):html`<tr><td colSpan="7">No payment schedules match this filter</td></tr>`}</tbody></table></div></div></section></div>`;
}
