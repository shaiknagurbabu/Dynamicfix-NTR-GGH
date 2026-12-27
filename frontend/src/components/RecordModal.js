import React,{useEffect,useState} from 'react';
import htm from 'htm';
const html=htm.bind(React.createElement);

export default function RecordModal({title,fields,initial,onSave,onClose}){
  const [values,setValues]=useState(initial||{});
  useEffect(()=>setValues(initial||{}),[initial]);
  const update=(name,value)=>setValues(v=>({...v,[name]:value}));
  return html`<div className="modal-backdrop"><div className="modal"><div className="modal-head"><h2>${title}</h2><button className="btn" onClick=${onClose}>Close</button></div><form className="modal-form" onSubmit=${e=>{e.preventDefault();onSave(values)}}>${fields.map(field=>html`<label key=${field.name} style=${field.full?{gridColumn:'1/-1'}:{}}>${field.label}${field.type==='select'?html`<select name=${field.name} value=${values[field.name]??''} onChange=${e=>update(field.name,e.target.value)}>${field.options.map(option=>html`<option key=${option} value=${option}>${option||'Unspecified'}</option>`)}</select>`:html`<input name=${field.name} type=${field.type||'text'} value=${values[field.name]??''} min=${field.min} readOnly=${field.readOnly||false} required=${field.required||false} onChange=${e=>update(field.name,e.target.value)} />`}</label>`)}<div className="modal-actions"><button type="button" className="btn" onClick=${onClose}>Cancel</button><button type="submit" className="btn primary">Save</button></div></form></div></div>`;
}
