import React from 'react';
import htm from 'htm';
const html = htm.bind(React.createElement);

export default function Layout({title,subtitle,children,onReset}){
  const route=location.hash.slice(1)||'/overview';
  const link=(path,label,theme='')=>html`<a href=${'#'+path} className=${'nav-link '+theme+(route===path?' active':'')}><span className="nav-dot"></span>${label}</a>`;
  return html`<div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">DF</div><div><b>DynamicFix</b><small>Payment Dashboard</small></div></div>
      <div className="nav-group"><div className="nav-label">Main Modules</div>${link('/overview','Overview')}${link('/ledger','Payee & Vendor Ledger')}${link('/calendar','Sequence Calendar')}${link('/reports','Reports & Backup')}${link('/alerts','Alerts & Tasks')}${link('/search','Global Search')}${link('/audit','Audit Log')}${link('/directory','People & Vendors')}${link('/workflow','Workflow Board')}${link('/approvals','Payment Approvals')}${link('/schedule','Payment Schedule')}${link('/settings','Settings & Preferences')}</div>
      <div className="nav-group"><div className="nav-label">NTR Vidhya Seva Trust</div>${link('/ntr/centre','NTR Payment Centre','ntr')}${link('/ntr/daily','NTR Daily Payments','ntr')}${link('/ntr/vendor','NTR Vendor Payments','ntr')}${link('/ntr/slab','NTR Slab Construction','ntr')}</div>
      <div className="nav-group"><div className="nav-label">GGH Electrical Work</div>${link('/ggh/centre','GGH Payment Centre','ggh')}${link('/ggh/daily','GGH Daily Payments','ggh')}${link('/ggh/vendor','GGH Vendor Payments','ggh')}</div>
    </aside>
    <main className="main"><header className="topbar"><div><h1>${title}</h1><p>${subtitle}</p></div><div className="actions"><a className="notification-btn" href="#/alerts" title="Open alerts">Alerts <span>${(()=>{try{return JSON.parse(localStorage.getItem('dynamicfix_workflow_tasks')||'[]').filter(t=>t.status!=='done').length}catch{return 0}})()}</span></a><button className="btn danger" onClick=${onReset}>Reset Seed</button></div></header><nav className="mobile-nav"><a href="#/overview">Overview</a><a href="#/ledger">Ledger</a><a href="#/calendar">Calendar</a><a href="#/reports">Reports</a><a href="#/alerts">Alerts</a><a href="#/search">Search</a><a href="#/audit">Audit</a><a href="#/directory">People</a><a href="#/workflow">Workflow</a><a href="#/approvals">Approvals</a><a href="#/schedule">Schedule</a><a href="#/settings">Settings</a><a href="#/ntr/centre">NTR</a><a href="#/ntr/slab">Slab</a><a href="#/ggh/centre">GGH</a></nav><div id="page-content">${children}</div></main>
  </div>`;
}
