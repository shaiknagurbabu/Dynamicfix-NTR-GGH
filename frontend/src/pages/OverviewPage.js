import React from 'react';
import {currency} from '../components/DataTable.js';
import AnalyticsSection from '../components/AnalyticsSection.js';

const el=React.createElement;
const sum=(rows,key)=>rows.reduce((n,row)=>n+(Number(row[key])||0),0);

export default function OverviewPage({data,navigate}){
 const nPaid=sum(data.ntr.history,'amount');
 const gPaid=sum(data.ggh.history,'amount');
 const nPending=sum(data.ntr.outstanding,'pending');
 const gPending=sum(data.ggh.outstanding,'pending');
 const nDays=sum(data.ntr.daily,'workerDays');
 const gDays=sum(data.ggh.daily,'workerDays');
 const nVendor=sum(data.ntr.vendor,'amount');
 const gVendor=sum(data.ggh.vendor,'amount');
 const kpi=(label,value,meta,className='')=>el('div',{className:'card kpi'},el('div',{className:'kpi-label'},label),el('div',{className:'kpi-value '+className},value),el('div',{className:'kpi-meta'},el('span',null,meta)));
 const projectCard=(project,title,subtitle,paid,pending,days,daily,vendor)=>el('div',{className:'card'},el('div',{className:'project-head '+project},el('h2',null,title),el('p',null,subtitle)),el('div',{className:'section-body'},el('div',{className:'metric-grid'},el('div',{className:'metric'},el('small',null,'Paid'),el('b',null,currency(paid))),el('div',{className:'metric'},el('small',null,'Pending'),el('b',{className:'amber'},currency(pending))),el('div',{className:'metric'},el('small',null,'Worker-Days'),el('b',null,String(days))),el('div',{className:'metric'},el('small',null,'Vendor Spend'),el('b',null,currency(vendor))),el('div',{className:'metric'},el('small',null,'Recorded Costs'),el('b',null,currency(daily+vendor)))),el('div',{className:'toolbar'},el('button',{className:'btn '+project,onClick:()=>navigate('/'+project+'/centre')},'Open '+project.toUpperCase()+' Module'),el('button',{className:'btn',onClick:()=>navigate('/'+project+'/daily')},'Daily'),el('button',{className:'btn',onClick:()=>navigate('/'+project+'/vendor')},'Vendor'))));
 return el('div',null,el('div',{className:'kpi-grid'},kpi('Total Paid',currency(nPaid+gPaid),`NTR ${currency(nPaid)} · GGH ${currency(gPaid)}`),kpi('Pending Dues',currency(nPending+gPending),`NTR ${currency(nPending)} · GGH ${currency(gPending)}`,'amber'),kpi('Worker-Days',nDays+gDays,`NTR ${nDays} · GGH ${gDays}`),kpi('Vendor Spend',currency(nVendor+gVendor),`NTR ${currency(nVendor)} · GGH ${currency(gVendor)}`)),el('div',{className:'project-grid'},projectCard('ntr','NTR Vidhya Seva Trust','Navy Blue Ledger',nPaid,nPending,nDays,sum(data.ntr.daily,'totalPayable'),nVendor),projectCard('ggh','GGH Electrical Work','Teal Ledger',gPaid,gPending,gDays,sum(data.ggh.daily,'totalPayable'),gVendor)),el(AnalyticsSection,{data:data}));
}
