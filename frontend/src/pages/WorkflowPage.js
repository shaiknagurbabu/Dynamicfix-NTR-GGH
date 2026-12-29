import React,{useMemo,useState} from 'react';
import htm from 'htm';
const html=htm.bind(React.createElement);

const STORAGE='dynamicfix_workflow_tasks';
const defaults=[
 {id:'task_seed_1',title:'Review NTR outstanding dues',project:'ntr',assignee:'Admin',priority:'high',status:'open',due:'2026-12-28'},
 {id:'task_seed_2',title:'Reconcile GGH vendor bills',project:'ggh',assignee:'Accounts',priority:'medium',status:'progress',due:'2026-12-29'},
 {id:'task_seed_3',title:'Export monthly payment report',project:'both',assignee:'Manager',priority:'low',status:'done',due:'2026-12-27'}
];

export default function WorkflowPage(){
 const [tasks,setTasks]=useState(()=>{try{return JSON.parse(localStorage.getItem(STORAGE))||defaults}catch{return defaults}});
 const [filter,setFilter]=useState('all');
 const [draft,setDraft]=useState({title:'',project:'both',assignee:'Admin',priority:'medium',status:'open',due:''});
 const save=next=>{setTasks(next);localStorage.setItem(STORAGE,JSON.stringify(next))};
 const filtered=useMemo(()=>tasks.filter(task=>filter==='all'||task.project===filter),[tasks,filter]);
 const columns=[['open','To Do'],['progress','In Progress'],['done','Done']];
 const add=e=>{e.preventDefault();if(!draft.title.trim())return;save([...tasks,{...draft,id:'task_'+Date.now().toString(36),title:draft.title.trim()}]);setDraft({title:'',project:'both',assignee:'Admin',priority:'medium',status:'open',due:''})};
 const move=(id,status)=>save(tasks.map(task=>task.id===id?{...task,status}:task));
 const remove=id=>{if(confirm('Remove this workflow task?'))save(tasks.filter(task=>task.id!==id))};
 return html`<div><section className="card section"><div className="section-head"><div><h2>Workflow Board</h2><p>Task assignments and completion tracking</p></div><select value=${filter} onChange=${e=>setFilter(e.target.value)}><option value="all">All projects</option><option value="ntr">NTR</option><option value="ggh">GGH</option><option value="both">Both projects</option></select></div><div className="section-body"><form className="workflow-add" onSubmit=${add}><input required placeholder="Task title" value=${draft.title} onChange=${e=>setDraft({...draft,title:e.target.value})}/><select value=${draft.project} onChange=${e=>setDraft({...draft,project:e.target.value})}><option value="both">Both</option><option value="ntr">NTR</option><option value="ggh">GGH</option></select><select value=${draft.assignee} onChange=${e=>setDraft({...draft,assignee:e.target.value})}><option>Admin</option><option>Manager</option><option>Accounts</option><option>Operations</option></select><select value=${draft.priority} onChange=${e=>setDraft({...draft,priority:e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select><input type="date" value=${draft.due} onChange=${e=>setDraft({...draft,due:e.target.value})}/><button className="btn primary" type="submit">Add Task</button></form></div></section><section className="workflow-board">${columns.map(([status,label])=>html`<div className="workflow-column" key=${status}><div className="workflow-column-head"><h3>${label}</h3><span>${filtered.filter(task=>task.status===status).length}</span></div>${filtered.filter(task=>task.status===status).map(task=>html`<article className="workflow-task" key=${task.id}><div className="workflow-task-top"><span className=${'priority '+task.priority}>${task.priority}</span><button className="task-remove" title="Remove task" onClick=${()=>remove(task.id)}>×</button></div><h4>${task.title}</h4><div className="workflow-meta"><span>${task.project.toUpperCase()}</span><span>${task.assignee}</span></div>${task.due?html`<div className="workflow-due">Due ${task.due}</div>`:null}<div className="workflow-actions"><button disabled=${task.status==='open'} onClick=${()=>move(task.id,'open')}>To Do</button><button disabled=${task.status==='progress'} onClick=${()=>move(task.id,'progress')}>Progress</button><button disabled=${task.status==='done'} onClick=${()=>move(task.id,'done')}>Done</button></div></article>`)}</div>`)}</section></div>`;
}
