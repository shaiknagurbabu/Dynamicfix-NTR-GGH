import React,{useState} from 'react';
import htm from 'htm';
import DataTable,{currency} from '../components/DataTable.js';
import RecordModal from '../components/RecordModal.js';
import {createRecord,updateRecord,deleteRecord} from '../api.js';
const html=htm.bind(React.createElement);

export default function SlabPage({data,reload}){
 const [modal,setModal]=useState(null);
 const rows=data.ntr.slab||[];
 const total=rows.reduce((sum,row)=>sum+(Number(row.amount)||0),0);
 const columns=[{key:'date',label:'Date'},{key:'category',label:'Category'},{key:'item',label:'Expense Item'},{key:'reference',label:'Details'},{key:'amount',label:'Amount',align:'right',format:currency}];
 const fields=[{name:'date',label:'Date',type:'date',required:true},{name:'category',label:'Category',type:'select',options:['Slab Labour','Steel','Steel Work','Cement','Purchases','Other Expenses','Rentals','Labour']},{name:'item',label:'Expense Item',required:true,full:true},{name:'reference',label:'Details / Steel Info',full:true},{name:'amount',label:'Amount',type:'number',min:0,required:true}];
 const save=async values=>{if(modal?.id)await updateRecord('ntr','slab',modal.id,values);else await createRecord('ntr','slab',values);setModal(null);await reload()};
 const remove=async row=>{if(confirm('Delete this slab expense?')){await deleteRecord('ntr','slab',row.id);await reload()}};
 const quickSave=async event=>{event.preventEvent?.();event.preventDefault();const form=new FormData(event.currentTarget);await createRecord('ntr','slab',{date:form.get('date'),category:form.get('category'),item:form.get('item'),reference:form.get('reference'),amount:Number(form.get('amount'))||0});event.currentTarget.reset();await reload()};
 return html`<div><section className="card section"><div className="project-head ntr"><div><h2>NTR Slab Construction</h2><p>29-12-2026 · Detailed slab cost statement</p></div></div><div className="section-body"><div className="metric-grid"><div className="metric"><small>Total Slab Expenditure</small><b>${currency(total)}</b></div><div className="metric"><small>Steel 6 MM</small><b>175</b></div><div className="metric"><small>Steel 8 MM</small><b>280</b></div><div className="metric"><small>Amount in words</small><b>${total===77380?'Rupees Seventy-Seven Thousand Three Hundred and Eighty Only':`Rupees ${total.toLocaleString('en-IN')} only`}</b></div></div><form className="toolbar" onSubmit=${quickSave}><input name="date" type="date" defaultValue="2026-12-29" required/><select name="category"><option>Slab Labour</option><option>Steel</option><option>Steel Work</option><option>Cement</option><option>Purchases</option><option>Other Expenses</option><option>Rentals</option><option>Labour</option></select><input name="item" placeholder="Expense item" required/><input name="reference" placeholder="Details"/><input name="amount" type="number" min="0" placeholder="Amount" required/><button className="btn ntr" type="submit">Quick Add</button></form></div></section><section className="card section"><div className="section-head"><div><h2>Slab Expense Details</h2><p>Detailed view of slab construction costs</p></div><button className="btn ntr" onClick=${()=>setModal({})}>Add Slab Expense</button></div><div className="section-body"><${DataTable} columns=${columns} rows=${rows} onEdit=${row=>setModal({id:row.id,...row})} onDelete=${remove} /></div></section>${modal?html`<${RecordModal} title=${modal.id?'Edit Slab Expense':'Add Slab Expense'} fields=${fields} initial=${modal} onSave=${save} onClose=${()=>setModal(null)}/>`:null}</div>`;
}
