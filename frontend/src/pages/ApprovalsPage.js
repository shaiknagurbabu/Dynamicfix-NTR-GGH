import React,{useEffect,useMemo,useState} from 'react';
import htm from 'htm';
import {currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);
const STORAGE='dynamicfix_payment_approvals';

export default function ApprovalsPage({data,navigate}){
 const [items,setItems]=useState([]);const [filter,setFilter]=useState('pending');
 useEffect(()=>{
  let saved={};try{saved=JSON.parse(localStorage.getItem(STORAGE)||'{}')}catch{saved={}}
  const generated=[];
  for(const project of ['ntr','ggh']){
   for(const row of data[project].history)generated.push({id:`history-${row.id}`,project,kind:'Payment',title:`${row.payee||'Unknown'} - ${row.category||'Payment'}`,amount:Number(row.amount)||0,date:row.date||'',status:saved[`history-${row.id}`]?.status||'pending',comment:saved[`history-${row.id}`]?.comment||'',approver:saved[`history-${row.id}`]?.approver||''});
   for(const row of data[project].outstanding)if(Number(row.pending||0)>0)generated.push({id:`outstanding-${row.id}`,project,kind:'Outstanding Due',title:`${row.payee||'Unknown'} - ${row.category||'Due'}`,amount:Number(row.pending)||0,date:'',status:saved[`outstanding-${row.id}`]?.status||'pending',comment:saved[`outstanding-${row.id}`]?.comment||'',approver:saved[`outstanding-${row.id}`]?.approver||''});
  }
  setItems(generated);
 },[data]);
 const filtered=useMemo(()=>items.filter(item=>filter==='all'||item.status===filter),[items,filter]);
 const update=(id,status)=>{const approver=prompt('Approver name',localStorage.getItem('dynamicfix_approver')||'Admin')||'Admin';const comment=prompt('Approval comment','')||'';localStorage.setItem('dynamicfix_approver',approver);let saved={};try{saved=JSON.parse(localStorage.getItem(STORAGE)||'{}')}catch{saved={}}saved[id]={status,approver,comment};localStorage.setItem(STORAGE,JSON.stringify(saved));setItems(rows=>rows.map(row=>row.id===id?{...row,status,approver,comment}:row))};
 const counts={pending:items.filter(r=>r.status==='pending').length,approved:items.filter(r=>r.status==='approved').length,rejected:items.filter(r=>r.status==='rejected').length};
 return html`<div><section className="kpi-grid"><div className="card kpi"><div className="kpi-label">Pending</div><div className="kpi-value amber">${counts.pending}</div></div><div className="card kpi"><div className="kpi-label">Approved</div><div className="kpi-value ggh">${counts.approved}</div></div><div className="card kpi"><div className="kpi-label">Rejected</div><div className="kpi-value">${counts.rejected}</div></div><div className="card kpi"><div className="kpi-label">Total submitted</div><div className="kpi-value">${items.length}</div></div></section><section className="card section"><div className="section-head"><div><h2>Payment Approvals</h2><p>Review and approve payment entries and outstanding dues</p></div><select value=${filter} onChange=${e=>setFilter(e.target.value)}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All</option></select></div><div className="section-body"><div className="approval-list">${filtered.length?filtered.map(item=>html`<article className=${'approval-row '+item.status} key=${item.id}><div className="approval-main"><span className=${'badge '+item.project}>${item.project.toUpperCase()}</span><div><h3>${item.title}</h3><p>${item.kind}${item.date?' · '+item.date:''}${item.approver?' · '+item.approver:''}</p>${item.comment?html`<small>Comment: ${item.comment}</small>`:null}</div></div><strong>${currency(item.amount)}</strong><span className=${'approval-status '+item.status}>${item.status}</span><div className="approval-actions"><button className="btn ggh" disabled=${item.status==='approved'} onClick=${()=>update(item.id,'approved')}>Approve</button><button className="btn danger" disabled=${item.status==='rejected'} onClick=${()=>update(item.id,'rejected')}>Reject</button><button className="btn" onClick=${()=>navigate('/'+item.project+'/centre')}>Open</button></div></article>`):html`<div className="search-empty"><b>No approval records</b><p>No entries match this status.</p></div>`}</div></div></section></div>`;
}
