import React,{useMemo,useState} from 'react';
import htm from 'htm';
import {currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);

export default function DirectoryPage({data,navigate}){
 const [query,setQuery]=useState('');const [project,setProject]=useState('all');
 const people=useMemo(()=>{
  const directory=new Map();
  for(const proj of ['ntr','ggh']){
   const recordTypes=[['history','Payee'],['daily','Sender'],['vendor','Vendor'],['outstanding','Payee']];
   for(const [section,role] of recordTypes){for(const row of data[proj][section]){
    const name=row.payee||row.sender||row.vendor;if(!name)continue;const key=name.toLowerCase().trim();
    if(!directory.has(key))directory.set(key,{id:key,name:name.trim(),projects:new Set(),roles:new Set(),paid:0,billed:0,pending:0});
    const person=directory.get(key);person.projects.add(proj);person.roles.add(role);
    if(section==='history')person.paid+=(Number(row.amount)||0);
    if(section==='daily')person.billed+=(Number(row.totalPayable)||0);
    if(section==='vendor')person.billed+=(Number(row.amount)||0);
    if(section==='outstanding')person.pending+=(Number(row.pending)||0);
   }}
  }
  return [...directory.values()].map(person=>({...person,projects:[...person.projects],roles:[...person.roles]})).filter(person=>(project==='all'||person.projects.includes(project))&&( !query||person.name.toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>b.pending-a.pending||b.paid-a.paid||a.name.localeCompare(b.name));
 },[data,query,project]);
 const openPerson=person=>{const target=person.projects.length===1?person.projects[0]:project==='ntr'||project==='ggh'?project:'ntr';navigate('/'+target+'/centre')};
 return html`<div><section className="kpi-grid"><div className="card kpi"><div className="kpi-label">People / Vendors</div><div className="kpi-value">${people.length}</div></div><div className="card kpi"><div className="kpi-label">NTR directory</div><div className="kpi-value ntr">${people.filter(p=>p.projects.includes('ntr')).length}</div></div><div className="card kpi"><div className="kpi-label">GGH directory</div><div className="kpi-value ggh">${people.filter(p=>p.projects.includes('ggh')).length}</div></div><div className="card kpi"><div className="kpi-label">Pending balances</div><div className="kpi-value amber">${currency(people.reduce((n,p)=>n+p.pending,0))}</div></div></section><section className="card section"><div className="section-head"><div><h2>People & Vendor Directory</h2><p>Canonical names across NTR and GGH</p></div></div><div className="section-body"><div className="search-controls"><input type="search" placeholder="Search person or vendor" value=${query} onChange=${e=>setQuery(e.target.value)} /><select value=${project} onChange=${e=>setProject(e.target.value)}><option value="all">All projects</option><option value="ntr">NTR</option><option value="ggh">GGH</option></select></div><div className="directory-grid">${people.length?people.map(person=>html`<article className="directory-card" key=${person.id}><div className="directory-head"><div className="directory-avatar">${person.name.slice(0,1).toUpperCase()}</div><div><h3>${person.name}</h3><div className="directory-tags">${person.projects.map(proj=>html`<span className=${'badge '+proj} key=${proj}>${proj.toUpperCase()}</span>`)}${person.roles.map(role=>html`<span className="badge" key=${role}>${role}</span>`)}</div></div></div><div className="directory-totals"><div><span>Billed</span><b>${currency(person.billed)}</b></div><div><span>Paid</span><b className="ggh">${currency(person.paid)}</b></div><div><span>Pending</span><b className=${person.pending?'amber':''}>${currency(person.pending)}</b></div></div><button className="btn" onClick=${()=>openPerson(person)}>Open payment centre</button></article>`):html`<div className="search-empty"><b>No people found</b><p>Try another name or project filter.</p></div>`}</div></div></section></div>`;
}
