import React from 'react';
import htm from 'htm';
import {currency} from '../components/DataTable.js';
const html=htm.bind(React.createElement);
const sum=(rows,key)=>rows.reduce((n,row)=>n+(Number(row[key])||0),0);

export default function AlertsPage({data,navigate}){
 const alerts=[];
 for(const project of ['ntr','ggh']){
   const pending=sum(data[project].outstanding,'pending');
   if(pending>0) alerts.push({severity:'high',title:`${project.toUpperCase()} outstanding dues`,detail:`${currency(pending)} remains pending across outstanding payments.`,action:'Review dues',path:`/${project}/centre`});
   const paid=sum(data[project].history,'amount');
   const expected=sum(data[project].daily,'totalPayable')+sum(data[project].vendor,'amount');
   const variance=paid-expected;
   if(variance!==0) alerts.push({severity:Math.abs(variance)>=5000?'high':'medium',title:`${project.toUpperCase()} reconciliation variance`,detail:`Payment history differs from daily plus vendor totals by ${currency(Math.abs(variance))}.`,action:'Open reports',path:'/reports'});
 }
 const logged={ntr:new Set([...data.ntr.history,...data.ntr.daily,...data.ntr.vendor].map(r=>r.date)),ggh:new Set([...data.ggh.history,...data.ggh.daily,...data.ggh.vendor].map(r=>r.date))};
 const missing=[];for(let d=new Date('2026-11-24T00:00:00');d<=new Date('2027-01-26T00:00:00');d.setDate(d.getDate()+1)){const date=d.toISOString().slice(0,10);const project=d.getDay()%2?'ggh':'ntr';if(!logged[project].has(date))missing.push({date,project})}
 if(missing.length) alerts.push({severity:'medium',title:'Missing sequence dates',detail:`${missing.length} dates are not logged across the calendar range.`,action:'Open calendar',path:'/calendar'});
 const categories={};for(const project of ['ntr','ggh'])for(const row of data[project].history){const category=row.category||'Unspecified';categories[category]=(categories[category]||0)+(Number(row.amount)||0)};
 const topCategory=Object.entries(categories).sort((a,b)=>b[1]-a[1])[0];
 if(topCategory) alerts.push({severity:'info',title:'Highest payment category',detail:`${topCategory[0]} totals ${currency(topCategory[1])} across payment history.`,action:'Open ledger',path:'/ledger'});
 const severityCount=severity=>alerts.filter(alert=>alert.severity===severity).length;
 return html`<div><section className="kpi-grid"><div className="card kpi"><div className="kpi-label">High priority</div><div className="kpi-value amber">${severityCount('high')}</div></div><div className="card kpi"><div className="kpi-label">Needs attention</div><div className="kpi-value">${severityCount('medium')}</div></div><div className="card kpi"><div className="kpi-label">Informational</div><div className="kpi-value ggh">${severityCount('info')}</div></div><div className="card kpi"><div className="kpi-label">Active alerts</div><div className="kpi-value">${alerts.length}</div></div></section><section className="card section"><div className="section-head"><div><h2>Active Alerts & Tasks</h2><p>Calculated from live balances, reconciliation, calendar, and category totals</p></div></div><div className="section-body"><div className="alert-list">${alerts.map((alert,index)=>html`<div className=${'alert-row '+alert.severity} key=${index}><span className="alert-severity">${alert.severity}</span><div className="alert-content"><h3>${alert.title}</h3><p>${alert.detail}</p></div><button className="btn" onClick=${()=>navigate(alert.path)}>${alert.action}</button></div>`)}</div></div></section></div>`;
}
