import React,{useMemo,useState} from 'react';
import htm from 'htm';
import {currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);

export default function SearchPage({data,navigate}){
 const [query,setQuery]=useState('');
 const [project,setProject]=useState('all');
 const [section,setSection]=useState('all');
 const results=useMemo(()=>{
  const rows=[];
  for(const proj of ['ntr','ggh']){
   if(project!=='all'&&project!==proj)continue;
   const recordTypes=[
    ['history','Payment history'],['daily','Daily payments'],['vendor','Vendor payments'],['outstanding','Outstanding dues']
   ];
   for(const [key,label] of recordTypes){
    if(section!=='all'&&section!==key)continue;
    for(const row of data[proj][key]){
     const text=[row.date,row.payee,row.sender,row.vendor,row.category,row.method,row.reference,row.item,row.status,row.amount,row.cost,row.pending,row.workers,row.wages,row.totalPayable].map(value=>String(value??'')).join(' ').toLowerCase();
     if(!query||text.includes(query.toLowerCase()))rows.push({id:row.id,project:proj,section:key,label,title:row.payee||row.sender||row.vendor||row.payee||'Record',date:row.date||'',amount:row.amount??row.totalPayable??row.amount??row.pending??row.cost,text:text});
    }
   }
  }
  return rows.sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,100);
 },[data,query,project,section]);
 const paths={history:'/centre',daily:'/daily',vendor:'/vendor',outstanding:'/centre'};
 return html`<div><section className="card section"><div className="section-head"><div><h2>Global Search</h2><p>Search records across NTR and GGH modules</p></div></div><div className="section-body"><div className="search-controls"><input type="search" autoFocus placeholder="Search payee, vendor, date, category, amount..." value=${query} onChange=${e=>setQuery(e.target.value)} /><select value=${project} onChange=${e=>setProject(e.target.value)}><option value="all">All projects</option><option value="ntr">NTR</option><option value="ggh">GGH</option></select><select value=${section} onChange=${e=>setSection(e.target.value)}><option value="all">All modules</option><option value="history">Payment history</option><option value="daily">Daily payments</option><option value="vendor">Vendor payments</option><option value="outstanding">Outstanding dues</option></select></div></div></section><section className="card section"><div className="section-head"><div><h2>Search Results</h2><p>${results.length} matching record(s)</p></div></div><div className="section-body"><div className="search-results">${results.length?results.map(row=>html`<button className="search-result" key=${row.id+'-'+row.section} onClick=${()=>navigate('/'+row.project+paths[row.section])}><span className=${'badge '+row.project}>${row.project.toUpperCase()}</span><div><b>${row.title}</b><small>${row.label}${row.date?' · '+row.date:''}</small></div><strong>${currency(Number(row.amount)||0)}</strong></button>`):html`<div className="search-empty"><b>No matching records</b><p>Try another name, date, category, or amount.</p></div>`}</div></div></section></div>`;
}
