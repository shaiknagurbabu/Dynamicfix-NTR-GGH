import React from 'react';
import htm from 'htm';
import DataTable,{currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);

export default function LedgerPage({data}){
 const names=new Map();
 for(const project of ['ntr','ggh']) for(const section of ['history','daily','vendor','outstanding']) for(const row of data[project][section]){
   const name=row.payee||row.sender||row.vendor;if(name)names.set(name.toLowerCase().trim(),name);
 }
 const rows=[...names].map(([key,label])=>{let billed=0,paid=0,pending=0;for(const project of ['ntr','ggh']){billed+=data[project].vendor.filter(r=>(r.vendor||'').toLowerCase().trim()==key).reduce((n,r)=>n+(Number(r.amount)||0),0);billed+=data[project].daily.filter(r=>(r.sender||'').toLowerCase().trim()==key).reduce((n,r)=>n+(Number(r.totalPayable)||0),0);paid+=data[project].history.filter(r=>(r.payee||'').toLowerCase().trim()==key).reduce((n,r)=>n+(Number(r.amount)||0),0);pending+=data[project].outstanding.filter(r=>(r.payee||'').toLowerCase().trim()==key).reduce((n,r)=>n+(Number(r.pending)||0),0)}return{id:key,label,billed,paid,pending}}).sort((a,b)=>b.pending-a.pending);
 const columns=[{key:'label',label:'Payee / Vendor'},{key:'billed',label:'Billed / Wages',align:'right',format:currency},{key:'paid',label:'Paid',align:'right',format:currency},{key:'pending',label:'Pending',align:'right',format:currency}];
 return html`<section className="card section"><div className="section-head"><div><h2>Payee & Vendor Balances</h2><p>Combined across NTR and GGH</p></div></div><div className="section-body"><${DataTable} columns=${columns} rows=${rows} /></div></section>`;
}
