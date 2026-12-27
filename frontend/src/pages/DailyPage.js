import React,{useState} from 'react';
import htm from 'htm';
import DataTable,{currency} from '../components/DataTable.js';
import RecordModal from '../components/RecordModal.js';
import {createRecord,updateRecord,deleteRecord} from '../api.js';
const html=htm.bind(React.createElement);

export default function DailyPage({project,data,reload}){
 const [modal,setModal]=useState(null);
 const rows=data[project].daily;
 const columns=[{key:'date',label:'Date'},{key:'sender',label:'Sender'},{key:'workers',label:'Workers',align:'right'},{key:'wages',label:'Wages',align:'right',format:currency},{key:'senderPayment',label:'Sender Payment',align:'right',format:currency},{key:'totalPayable',label:'Total',align:'right',format:currency}];
 const fields=[{name:'date',label:'Date',type:'date',required:true},{name:'sender',label:'Sender',required:true},{name:'workers',label:'Workers',type:'number',min:0,required:true},{name:'wages',label:'Wages',type:'number',min:0,required:true},...(project==='ntr'?[{name:'senderPayment',label:'Sender Payment',type:'number',min:0}]:[])];
 const save=async values=>{if(modal?.id)await updateRecord(project,'daily',modal.id,values);else await createRecord(project,'daily',values);setModal(null);await reload()};
 const remove=async row=>{if(confirm('Delete this daily record?')){await deleteRecord(project,'daily',row.id);await reload()}};
 const bulkRemove=async ids=>{if(confirm(`Delete ${ids.length} selected daily records?`)){for(const id of ids)await deleteRecord(project,'daily',id);await reload()}};
 const quickSave=async event=>{event.preventDefault();const form=new FormData(event.currentTarget);await createRecord(project,'daily',{date:form.get('date'),sender:form.get('sender'),workers:Number(form.get('workers')),wages:Number(form.get('wages')),senderPayment:Number(form.get('senderPayment')||0)});event.currentTarget.reset();await reload()};
 const name=project==='ntr'?'NTR Vidhya Seva Trust':'GGH Electrical Work';
 return html`<div><section className="card section"><div className="section-head"><div><h2>${name} - Daily Payments</h2><p>${project==='ggh'?'Sender payment is ₹1,000 for every complete 4 workers':'Worker and sender wage entries'}</p></div><button className="btn ${project}" onClick=${()=>setModal({})}>Add Daily Entry</button></div><div className="section-body"><form className="toolbar" onSubmit=${quickSave}><input name="date" type="date" defaultValue="2026-12-27" required /><input name="sender" defaultValue=${project==='ntr'?'Subbarao':'Kartik'} required /><input name="workers" type="number" min="0" placeholder="Workers" required /><input name="wages" type="number" min="0" placeholder="Wages" required />${project==='ntr'?html`<input name="senderPayment" type="number" min="0" placeholder="Sender ₹" defaultValue="0" />`:null}<button className=${'btn '+project} type="submit">Quick Add</button></form></div></section><section className="card section"><div className="section-head"><h2>Daily Payments Records</h2></div><div className="section-body"><${DataTable} columns=${columns} rows=${rows} onEdit=${row=>setModal({id:row.id,...row})} onDelete=${remove} onBulkDelete=${bulkRemove} /></div></section>${modal?html`<${RecordModal} title=${modal.id?'Edit Daily Entry':'Add Daily Entry'} fields=${fields} initial=${modal} onSave=${save} onClose=${()=>setModal(null)} />`:null}</div>`;
}
