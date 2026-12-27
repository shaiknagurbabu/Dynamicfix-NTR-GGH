import React,{useState} from 'react';
import {currency} from './DataTable.js';

const el=React.createElement;
const sum=(rows,key)=>rows.reduce((n,row)=>n+(Number(row[key])||0),0);

export default function AnalyticsSection({data}){
  const [month,setMonth]=useState('all');
  const [category,setCategory]=useState('ALL');
  const allHistory=[...data.ntr.history,...data.ggh.history];
  const months=[...new Set(allHistory.map(row=>String(row.date||'').slice(0,7)).filter(Boolean))].sort().reverse();
  const categories=['ALL',...new Set(allHistory.map(row=>row.category).filter(Boolean))];
  const history=allHistory.filter(row=>(month==='all'||String(row.date||'').startsWith(month))&&(category==='ALL'||row.category===category));

  const dateTotals={};
  const categoryTotals={};
  const methods={UPI:0,Cash:0,Unspecified:0};
  history.forEach(row=>{
    dateTotals[row.date]=(dateTotals[row.date]||0)+(Number(row.amount)||0);
    const cat=row.category||'Unspecified';
    categoryTotals[cat]=(categoryTotals[cat]||0)+(Number(row.amount)||0);
    const method=row.method==='UPI'||row.method==='Cash'?row.method:'Unspecified';
    methods[method]=(methods[method]||0)+(Number(row.amount)||0);
  });

  const trend=Object.entries(dateTotals).sort((a,b)=>a[0].localeCompare(b[0])).slice(-14);
  const maxTrend=Math.max(1,...trend.map(([,value])=>value));
  const monthRows=row=>month==='all'||String(row.date||'').startsWith(month);
  const workerDays=sum(data.ntr.daily.filter(monthRows),'workerDays')+sum(data.ggh.daily.filter(monthRows),'workerDays');
  const vendorSpend=sum(data.ntr.vendor.filter(monthRows),'amount')+sum(data.ggh.vendor.filter(monthRows),'amount');

  const monthInput=el('select',{value:month,onChange:event=>setMonth(event.target.value)},el('option',{value:'all'},'All months'),...months.map(value=>el('option',{key:value,value:value},value)));
  const categoryInput=el('select',{value:category,onChange:event=>setCategory(event.target.value)},...categories.map(value=>el('option',{key:value,value:value},value==='ALL'?'All categories':value)));
  const bars=trend.map(([date,value])=>el('div',{className:'bar-column',key:date},el('div',{className:'bar-value'},currency(value)),el('div',{className:'bar',style:{height:`${Math.max(8,Math.round(value/maxTrend*150))}px`}}),el('div',{className:'bar-label'},date.slice(5))));
  const methodRows=Object.entries(methods).map(([name,value])=>el('div',{className:'method-row',key:name},el('div',null,el('span',null,name),el('b',null,currency(value))),el('div',{className:'method-track'},el('div',{style:{width:`${Math.round(value/Math.max(1,sum(history,'amount'))*100)}%`}}))));
  const categoryRows=Object.entries(categoryTotals).sort((a,b)=>b[1]-a[1]).map(([name,value])=>el('div',{className:'method-row',key:name},el('div',null,el('span',null,name),el('b',null,currency(value)))));

  const header=el('div',{className:'section-head'},el('div',null,el('h2',null,'Payment Analytics'),el('p',null,'Filtered combined payment history')),el('div',{className:'toolbar'},monthInput,categoryInput,el('button',{className:'btn',onClick:()=>{setMonth('all');setCategory('ALL')}},'Clear filters')));
  const barPanel=el('div',null,el('h3',null,'Daily spend'),el('div',{className:'bar-chart'},...bars));
  const sidePanel=el('div',null,el('h3',null,'Payment methods'),...methodRows,el('h3',null,'Categories'),...categoryRows,el('div',{className:'method-row'},el('div',null,el('span',null,'Filtered worker-days'),el('b',null,String(workerDays))),el('div',null,el('span',null,'Filtered vendor spend'),el('b',null,currency(vendorSpend)))));
  const grid=el('div',{className:'analytics-grid'},barPanel,sidePanel);
  const body=el('div',{className:'section-body'},grid);
  return el('section',{className:'card section'},header,body);
}
