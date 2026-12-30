import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import htm from 'htm';
import Layout from './components/Layout.js';
import OverviewPage from './pages/OverviewPage.js';
import LedgerPage from './pages/LedgerPage.js';
import CalendarPage from './pages/CalendarPage.js';
import PaymentCentrePage from './pages/PaymentCentrePage.js';
import DailyPage from './pages/DailyPage.js';
import VendorPage from './pages/VendorPage.js';
import ReportsPage from './pages/ReportsPage.js';
import AlertsPage from './pages/AlertsPage.js';
import SettingsPage,{applyPreferences} from './pages/SettingsPage.js';
import SearchPage from './pages/SearchPage.js';
import AuditLogPage from './pages/AuditLogPage.js';
import DirectoryPage from './pages/DirectoryPage.js';
import SlabPage from './pages/SlabPage.js';
import WorkflowPage from './pages/WorkflowPage.js';
import ApprovalsPage from './pages/ApprovalsPage.js';
import PaymentSchedulePage from './pages/PaymentSchedulePage.js';
import {getData,resetData} from './api.js';
const html=htm.bind(React.createElement);

function App(){
 const [route,setRoute]=useState(location.hash.slice(1)||'/overview');
 const [data,setData]=useState(null);const [error,setError]=useState('');
 const reload=async()=>{try{setData(await getData());setError('')}catch(e){setError(e.message)}};
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('dynamicfix_preferences')||'{}');applyPreferences({...{company:'DynamicFix Tech Innovation Pvt Ltd',defaultProject:'overview',density:'comfortable',accent:'navy',dateFormat:'YYYY-MM-DD'},...saved})}catch{}reload();const onHash=()=>setRoute(location.hash.slice(1)||(localStorage.getItem('dynamicfix_preferences')?'/'+(JSON.parse(localStorage.getItem('dynamicfix_preferences')).defaultProject||'overview'):'/overview'));window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
 const navigate=path=>{location.hash=path};
 const reset=async()=>{if(!confirm('Reset all modules to seed data?'))return;setData(await resetData())};
 if(error)return html`<div style=${{padding:'30px',fontFamily:'sans-serif'}}><h2>Dashboard could not connect to Python API</h2><p>${error}</p><p>Start the API with: <code>python3 -m uvicorn backend.main:app --host 127.0.0.1 --port 8000</code></p></div>`;
 if(!data)return html`<div style=${{padding:'30px',fontFamily:'sans-serif'}}>Loading dashboard...</div>`;
 let title='Executive Overview',subtitle='Combined summary across NTR and GGH',page=html`<${OverviewPage} data=${data} navigate=${navigate} />`;
 if(route==='\/ledger'){title='Payee & Vendor Ledger';subtitle='Aggregated balances across both projects';page=html`<${LedgerPage} data=${data} />`}
 else if(route==='\/calendar'){title='Sequence Calendar';subtitle='Missing-date tracker and one-click logging';page=html`<${CalendarPage} data=${data} navigate=${navigate} />`}
 else if(route==='\/reports'){title='Reports & Backup';subtitle='Reconciliation, exports and activity history';page=html`<${ReportsPage} />`}
 else if(route==='\/alerts'){title='Alerts & Tasks';subtitle='Exceptions and recommended actions';page=html`<${AlertsPage} data=${data} navigate=${navigate} />`}
 else if(route==='\/settings'){title='Settings & Preferences';subtitle='Workspace display and defaults';page=html`<${SettingsPage} />`}
 else if(route==='\/search'){title='Global Search';subtitle='Find records across every module';page=html`<${SearchPage} data=${data} navigate=${navigate} />`}
 else if(route==='\/audit'){title='Audit Log';subtitle='System actions and record changes';page=html`<${AuditLogPage} />`}
 else if(route==='\/directory'){title='People & Vendor Directory';subtitle='Contacts, roles and balances';page=html`<${DirectoryPage} data=${data} navigate=${navigate} />`}
 else if(route==='\/ntr/slab'){title='NTR Slab Construction';subtitle='Detailed slab expense statement';page=html`<${SlabPage} data=${data} reload=${reload} />`}
 else if(route==='\/workflow'){title='Workflow Board';subtitle='Tasks, assignments and completion tracking';page=html`<${WorkflowPage} />`}
 else if(route==='\/approvals'){title='Payment Approvals';subtitle='Approve, reject and review financial entries';page=html`<${ApprovalsPage} data=${data} navigate=${navigate} />`}
 else if(route==='\/schedule'){title='Payment Schedule';subtitle='Due-date forecast and settlement status';page=html`<${PaymentSchedulePage} data=${data} navigate=${navigate} />`}
 else if(route.startsWith('/ntr/')||route.startsWith('/ggh/')){const [,project,section]=route.split('/');const projectName=project==='ntr'?'NTR Vidhya Seva Trust':'GGH Electrical Work';if(section==='centre'){title=projectName+' - Payment Centre';subtitle='Outstanding dues and payment history';page=html`<${PaymentCentrePage} project=${project} data=${data} reload=${reload} navigate=${navigate} />`}else if(section==='daily'){title=projectName+' - Daily Payments';subtitle='Worker and sender wage entries';page=html`<${DailyPage} project=${project} data=${data} reload=${reload} />`}else if(section==='vendor'){title=projectName+' - Vendor Payments';subtitle='Materials, rentals and expenses';page=html`<${VendorPage} project=${project} data=${data} reload=${reload} />`}}
 return html`<${Layout} title=${title} subtitle=${subtitle} onReset=${reset}>${page}</${Layout}>`;
}
createRoot(document.getElementById('root')).render(html`<${App} />`);
