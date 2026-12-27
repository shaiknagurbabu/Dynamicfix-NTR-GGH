import React,{useState} from 'react';
import htm from 'htm';
import DataTable,{currency} from '../components/DataTable.js';
import RecordModal from '../components/RecordModal.js';
import {createRecord,updateRecord,deleteRecord} from '../api.js';
const html=htm.bind(React.createElement);

export default function VendorPage({project,data,reload}){
 const [modal,setModal]=useState(null); const rows=data[project].vendor;
 const columns=[{key:'date',label:'Payment Date'},{key:'vendor',label:'Vendor'},{key:'item',label:'Item / Description'},{key:'reference',label:'Reference'},{key:'amount',label:'Amount',align:'right',format:currency}];
 const fields=[{name:'date',label:'Date',type:'date',required:true},{name:'vendor',label:'Vendor',required:true},{name:'item',label:'Item / Description',required:true,full:true},{name:'amount',label:'Amount',type:'number',min:0,required:true},{name:'reference',label:'Reference',full:true}];
 const save=async values=>{if(modal?.id)await updateRecord(project,'vendor',modal.id,values);else await createRecord(project,'vendor',values);setModal(null);await reload()};
 const remove=async row=>{if(confirm('Delete this vendor record?')){await deleteRecord(project,'vendor',row.id);await reload()}};
 const bulkRemove=async ids=>{if(confirm(`Delete ${ids.length} selected vendor records?`)){for(const id of ids)await deleteRecord(project,'vendor',id);await reload()}};
 const quickSave=async event=>{event.preventDefault();const form=new FormData(event.currentTarget);await createRecord(project,'vendor',{date:form.get('date'),vendor:form.get('vendor'),item:form.get('item'),amount:Number(form.get('amount')),reference:''});event.currentTarget.reset();await reload()};
 const name=project==='ntr'?'NTR Vidhya Seva Trust':'GGH Electrical Work';
 return html`<div><section className="card section"><div className="section-head"><div><h2>${name} - Vendor Payments</h2><p>Materials, rentals, equipment and expenses</p></div><button className="btn ${project}" onClick=${()=>setModal({})}>Add Vendor Bill</button></div><div className="section-body"><form className="toolbar" onSubmit=${quickSave}><input name="date" type="date" defaultValue="2026-12-27" required /><input name="vendor" defaultValue="Ajay" required /><input name="item" placeholder="Item / description" required /><input name="amount" type="number" min="0" placeholder="Amount ₹" required /><button className=${'btn '+project} type="submit">Quick Add</button></form></div></section><section className="card section"><div className="section-head"><h2>Vendor Payment Records</h2></div><div className="section-body"><${DataTable} columns=${columns} rows=${rows} onEdit=${row=>setModal({id:row.id,...row})} onDelete=${remove} onBulkDelete=${bulkRemove} /></div></section>${modal?html`<${RecordModal} title=${modal.id?'Edit Vendor Bill':'Add Vendor Bill'} fields=${fields} initial=${modal} onSave=${save} onClose=${()=>setModal(null)} />`:null}</div>`;
}
