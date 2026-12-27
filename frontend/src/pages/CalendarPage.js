import React from 'react';
import htm from 'htm';
const html=htm.bind(React.createElement);

export default function CalendarPage({data,navigate}){
 const dates=[];for(let d=new Date('2026-11-24T00:00:00');d<=new Date('2027-01-26T00:00:00');d.setDate(d.getDate()+1))dates.push(d.toISOString().slice(0,10));
 const logged={ntr:new Set([...data.ntr.history,...data.ntr.daily,...data.ntr.vendor].map(r=>r.date)),ggh:new Set([...data.ggh.history,...data.ggh.daily,...data.ggh.vendor].map(r=>r.date))};
 return html`<section className="card section"><div className="section-head"><div><h2>Sequence Calendar</h2><p>November 24, 2026 to January 26, 2027</p></div></div><div className="section-body"><div className="calendar-grid">${dates.map((date,index)=>{const project=index%2?'ggh':'ntr';const isLogged=logged[project].has(date);return html`<div className=${'card calendar-date '+(isLogged?'logged':'missing')} key=${project+'-'+date}><div className="calendar-date-top"><span className=${'badge '+project}>${project.toUpperCase()}</span><span className=${'badge '+(isLogged?'logged':'pending')}>${isLogged?'Logged':'Missing'}</span></div><strong>${date}</strong><button className="btn" style=${{marginTop:'8px',width:'100%'}} onClick=${()=>navigate('/'+project+'/daily')}>Open Daily Log</button></div>`})}</div></div></section>`;
}
