"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarClock, CheckCircle2, CircleAlert, Clock3, Cpu, Eye, Globe2,
  HardDrive, Laptop, Plus, RefreshCw, Search, ShieldCheck, Trash2, Wrench, X,
} from "lucide-react";

const devices = [
  ["NIPO-PC-003","Desktop Computer","Desktop Computer","DL-PC-83421","Finance"],
  ["NIPO-LAP-001","Laptop Computer","Laptop Computer","LN-LT-22981","Legal"],
  ["NIPO-SW-002","Network Switch","Network Switch","CS-SW-12077","IT Department"],
  ["NIPO-PR-001","Laser Printer","Printer","HP-PR-55042","Administration"],
  ["NIPO-RTR-001","Edge Router","Router","CN-RT-90831","IT Department"],
  ["NIPO-UPS-004","UPS Unit","UPS","AP-UPS-71420","Administration"],
  ["NIPO-SRV-001","Application Server","Server","DE-SRV-63018","IT Department"],
].map(([code,name,type,serial,department]) => ({code,name,type,serial,department}));

const initialMaintenance = [
  {id:1,assetCode:"NIPO-PC-003",deviceName:"Desktop Computer",deviceType:"Desktop Computer",serialNumber:"DL-PC-83421",issue:"System freezes during memory-intensive work",actionsTaken:"Replaced thermal paste and cleaned cooling assembly",outcome:"System stable after stress testing",serviceDate:"2026-11-24",technician:"TechnoCare Services",reference:"SRV-2026-118",cost:"18500",status:"Completed",notes:"Monitor temperatures for one month."},
  {id:2,assetCode:"NIPO-LAP-001",deviceName:"Laptop Computer",deviceType:"Laptop Computer",serialNumber:"LN-LT-22981",issue:"Battery drains quickly",actionsTaken:"Battery inspection in progress",outcome:"Awaiting replacement battery",serviceDate:"2026-12-02",technician:"NIPO IT Support",reference:"SRV-2026-124",cost:"0",status:"In Progress",notes:"Temporary replacement provided."},
  {id:3,assetCode:"NIPO-PR-001",deviceName:"Laser Printer",deviceType:"Printer",serialNumber:"HP-PR-55042",issue:"Paper feed jams in tray one",actionsTaken:"Awaiting technician visit",outcome:"Not yet assessed",serviceDate:"2026-12-05",technician:"Print Solutions Lanka",reference:"SRV-2026-130",cost:"",status:"Scheduled",notes:"Use tray two until serviced."},
  {id:4,assetCode:"NIPO-SW-002",deviceName:"Network Switch",deviceType:"Network Switch",serialNumber:"CS-SW-12077",issue:"Intermittent uplink loss",actionsTaken:"Replaced damaged uplink cable",outcome:"Link remains stable",serviceDate:"2026-10-18",technician:"Lanka Network Services",reference:"SRV-2026-091",cost:"8200",status:"Completed",notes:""},
];

const initialUpgrades = [
  {id:1,assetCode:"NIPO-LAP-001",deviceName:"Laptop Computer",deviceType:"Laptop Computer",upgradeType:"RAM",previous:"8 GB RAM",next:"16 GB RAM",upgradeDate:"2026-09-14",performedBy:"NIPO IT Support",remarks:"Memory tested successfully."},
  {id:2,assetCode:"NIPO-PC-003",deviceName:"Desktop Computer",deviceType:"Desktop Computer",upgradeType:"Storage",previous:"256 GB SSD",next:"1 TB SSD",upgradeDate:"2026-08-22",performedBy:"TechnoCare Services",remarks:"Data migrated successfully."},
  {id:3,assetCode:"NIPO-SRV-001",deviceName:"Application Server",deviceType:"Server",upgradeType:"RAM",previous:"16 GB RAM",next:"32 GB RAM",upgradeDate:"2026-11-03",performedBy:"DataHost Lanka",remarks:"Dual-channel memory installed."},
  {id:4,assetCode:"NIPO-PC-008",deviceName:"Desktop Computer",deviceType:"Desktop Computer",upgradeType:"GPU",previous:"Integrated graphics",next:"NVIDIA T600",upgradeDate:"2026-07-29",performedBy:"NIPO IT Support",remarks:"Drivers installed."},
];

const initialWarranties = [
  {id:1,assetCode:"NIPO-PC-003",deviceName:"Desktop Computer",deviceType:"Desktop Computer",serialNumber:"DL-PC-83421",provider:"Dell Sri Lanka",startDate:"2026-01-15",endDate:"2027-01-14"},
  {id:2,assetCode:"NIPO-LAP-001",deviceName:"Laptop Computer",deviceType:"Laptop Computer",serialNumber:"LN-LT-22981",provider:"Lenovo Lanka",startDate:"2024-06-01",endDate:"2026-12-12"},
  {id:3,assetCode:"NIPO-SW-002",deviceName:"Network Switch",deviceType:"Network Switch",serialNumber:"CS-SW-12077",provider:"Cisco Partner",startDate:"2024-02-10",endDate:"2026-10-15"},
  {id:4,assetCode:"NIPO-PR-001",deviceName:"Laser Printer",deviceType:"Printer",serialNumber:"HP-PR-55042",provider:"HP Service Center",startDate:"2025-03-05",endDate:"2027-03-04"},
  {id:5,assetCode:"NIPO-SRV-001",deviceName:"Application Server",deviceType:"Server",serialNumber:"DE-SRV-63018",provider:"",startDate:"",endDate:""},
];

const initialIps = [
  {id:1,ip:"192.168.1.101",deviceName:"Desktop Computer",assetCode:"NIPO-PC-001",department:"IT Department",status:"Assigned",assignmentDate:"2026-10-10",notes:"Primary workstation"},
  {id:2,ip:"192.168.1.102",deviceName:"Laser Printer",assetCode:"NIPO-PR-001",department:"Administration",status:"Assigned",assignmentDate:"2026-09-18",notes:"Administration printer"},
  {id:3,ip:"192.168.1.103",deviceName:"Application Server",assetCode:"NIPO-SRV-001",department:"IT Department",status:"Assigned",assignmentDate:"2026-08-01",notes:"Internal server"},
  {id:4,ip:"192.168.1.104",deviceName:"Available",assetCode:"-",department:"-",status:"Available",assignmentDate:"",notes:""},
  {id:5,ip:"192.168.1.105",deviceName:"Available",assetCode:"-",department:"-",status:"Available",assignmentDate:"",notes:""},
];

function validDate(value) {
  if (!value) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime());
}

function formatDate(value) {
  if (!validDate(value)) return "Not available";
  return new Intl.DateTimeFormat("en-LK",{day:"2-digit",month:"short",year:"numeric"}).format(new Date(`${value}T00:00:00`));
}

function warrantyStatus(w) {
  if (!validDate(w.startDate)||!validDate(w.endDate)) return "Not Available";
  const today=new Date(); today.setHours(0,0,0,0);
  const end=new Date(`${w.endDate}T00:00:00`);
  if(end<today) return "Expired";
  return Math.ceil((end-today)/86400000)<=30?"Expiring Soon":"Active";
}

function remainingDays(w) {
  if(!validDate(w.endDate)) return "Not available";
  const today=new Date(); today.setHours(0,0,0,0);
  return Math.ceil((new Date(`${w.endDate}T00:00:00`)-today)/86400000);
}

function validIpv4(value) {
  if(!/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) return false;
  return value.split(".").every(v=>Number(v)<=255);
}

function Status({value}) {
  const cls=value==="Expiring Soon"?"expiring":value==="Not Available"?"na":value.toLowerCase().replaceAll(" ","-");
  return <span className={`maintenance-status status-${cls}`}>{value}</span>;
}

function Modal({title,onClose,children,confirm=false}) {
  return <div className="maintenance-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section className={`maintenance-dialog${confirm?" confirm-dialog":""}`} role="dialog" aria-modal="true"><header className="maintenance-dialog-header"><div><span className="section-kicker">NIPO ITAMS</span><h2>{title}</h2></div><button type="button" className="maintenance-icon-button" onClick={onClose} aria-label="Close"><X size={16}/></button></header>{children}</section></div>;
}

function Summary({items}) {
  return <section className="maintenance-metrics">{items.map(({label,value,icon:Icon,tone})=><article className={`maintenance-metric top-${tone}`} key={label}><div className="maintenance-metric-head"><span>{label}</span><Icon size={16}/></div><strong className="maintenance-metric-value">{value}</strong></article>)}</section>;
}

function Field({label,name,error,full=false,children}) {
  return <div className={`maintenance-field${full?" full":""}`}><label htmlFor={name}>{label}</label>{children}{error&&<span className="maintenance-field-error">{error}</span>}</div>;
}

function Details({items}) {
  return <div className="maintenance-details-grid">{items.map(([label,value,full])=><div className={`maintenance-detail${full?" full":""}`} key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>;
}

function Footer({onClose,submit}) {
  return <div className="maintenance-dialog-footer"><button type="button" className="maintenance-secondary-button" onClick={onClose}>Cancel</button>{submit&&<button type="submit" className="maintenance-action-button">{submit}</button>}</div>;
}

function DeleteDialog({title,description,onCancel,onConfirm}) {
  return <Modal title={title} onClose={onCancel} confirm><div className="maintenance-dialog-body"><div className="maintenance-warning" role="alert">{description}</div></div><div className="maintenance-dialog-footer"><button type="button" className="maintenance-secondary-button" onClick={onCancel}>Cancel</button><button type="button" className="maintenance-danger-button" onClick={onConfirm}><Trash2 size={15}/>Delete</button></div></Modal>;
}

function Empty({label}) {
  return <div className="maintenance-empty"><Search size={22}/><strong>No records found</strong><p>{label}</p></div>;
}

export default function MaintenanceModule({initialTab="maintenance"}) {
  const router=useRouter();
  const [tab,setTab]=useState(initialTab);
  const [maintenance,setMaintenance]=useState(initialMaintenance);
  const [upgrades,setUpgrades]=useState(initialUpgrades);
  const [warranties,setWarranties]=useState(initialWarranties);
  const [ips,setIps]=useState(initialIps);
  const [conflicts,setConflicts]=useState(0);
  const [loading,setLoading]=useState(true);
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState("All");
  const [ascending,setAscending]=useState(false);
  const [modal,setModal]=useState(null);
  const [details,setDetails]=useState(null);
  const [errors,setErrors]=useState({});
  const [toast,setToast]=useState(null);

  useEffect(()=>{const timer=setTimeout(()=>setLoading(false),220);return()=>clearTimeout(timer)},[]);
  useEffect(()=>{setSearch("");setFilter("All");setErrors({})},[tab]);

  const notify=(message,type="success")=>{
    setToast({message,type});
    window.setTimeout(()=>setToast(null),3500);
  };

  const changeTab=(next)=>{
    setTab(next);
    const routes={maintenance:"/maintenance",upgrades:"/maintenance/upgrades",warranty:"/maintenance/warranty",ip:"/maintenance/static-ip"};
    router.push(routes[next],{scroll:false});
  };

  const visibleMaintenance=useMemo(()=>{
    const q=search.trim().toLowerCase();
    return maintenance.filter(i=>(!q||i.assetCode.toLowerCase().includes(q)||i.deviceName.toLowerCase().includes(q))&&(filter==="All"||i.deviceType===filter||i.status===filter)).sort((a,b)=>ascending?a.serviceDate.localeCompare(b.serviceDate):b.serviceDate.localeCompare(a.serviceDate));
  },[maintenance,search,filter,ascending]);

  const visibleUpgrades=useMemo(()=>{
    const q=search.trim().toLowerCase();
    return upgrades.filter(i=>(!q||i.assetCode.toLowerCase().includes(q)||i.deviceName.toLowerCase().includes(q))&&(filter==="All"||i.upgradeType===filter)).sort((a,b)=>ascending?a.upgradeDate.localeCompare(b.upgradeDate):b.upgradeDate.localeCompare(a.upgradeDate));
  },[upgrades,search,filter,ascending]);

  const visibleWarranties=useMemo(()=>{
    const q=search.trim().toLowerCase();
    return warranties.filter(i=>(!q||i.assetCode.toLowerCase().includes(q)||i.deviceName.toLowerCase().includes(q))&&(filter==="All"||warrantyStatus(i)===filter)).sort((a,b)=>{
      const av=validDate(a.endDate)?a.endDate:"9999-12-31",bv=validDate(b.endDate)?b.endDate:"9999-12-31";
      return ascending?av.localeCompare(bv):bv.localeCompare(av);
    });
  },[warranties,search,filter,ascending]);

  const visibleIps=useMemo(()=>{
    const q=search.trim().toLowerCase();
    return ips.filter(i=>(!q||i.ip.includes(q)||i.deviceName.toLowerCase().includes(q)||i.assetCode.toLowerCase().includes(q))&&(filter==="All"||i.status===filter||i.department===filter));
  },[ips,search,filter]);

  const submitMaintenance=(event)=>{
    event.preventDefault();
    const r=Object.fromEntries(new FormData(event.currentTarget).entries()),next={};
    if(!r.assetCode) next.assetCode="Select a device.";
    if(!r.issue?.trim()) next.issue="Enter the issue or maintenance description.";
    if(!validDate(r.serviceDate)) next.serviceDate="Select a valid service date.";
    if(!r.actionsTaken?.trim()) next.actionsTaken="Enter the actions taken.";
    if(!r.outcome?.trim()) next.outcome="Enter the service outcome.";
    setErrors(next); if(Object.keys(next).length)return;
    const d=devices.find(v=>v.code===r.assetCode);
    setMaintenance(v=>[{id:Date.now(),assetCode:d.code,deviceName:d.name,deviceType:d.type,serialNumber:d.serial,issue:r.issue,actionsTaken:r.actionsTaken,outcome:r.outcome,serviceDate:r.serviceDate,technician:r.technician,reference:r.reference,cost:r.cost,status:"Scheduled",notes:r.notes},...v]);
    event.currentTarget.reset();setModal(null);notify("Maintenance record added locally.");
  };

  const submitUpgrade=(event)=>{
    event.preventDefault();
    const r=Object.fromEntries(new FormData(event.currentTarget).entries()),next={};
    if(!r.assetCode) next.assetCode="Select a device.";
    if(!r.upgradeType) next.upgradeType="Select an upgrade type.";
    if(!r.previous?.trim()) next.previous="Enter the previous configuration.";
    if(!r.next?.trim()) next.next="Enter the new configuration.";
    if(!validDate(r.upgradeDate)) next.upgradeDate="Select a valid upgrade date.";
    setErrors(next); if(Object.keys(next).length)return;
    const d=devices.find(v=>v.code===r.assetCode);
    setUpgrades(v=>[{id:Date.now(),assetCode:d.code,deviceName:d.name,deviceType:d.type,upgradeType:r.upgradeType,previous:r.previous,next:r.next,upgradeDate:r.upgradeDate,performedBy:r.performedBy,remarks:r.remarks},...v]);
    event.currentTarget.reset();setModal(null);notify("Hardware upgrade record added locally.");
  };

  const submitIp=(event)=>{
    event.preventDefault();
    const r=Object.fromEntries(new FormData(event.currentTarget).entries()),next={};
    if(!validIpv4(r.ip||"")) next.ip="Enter a valid IPv4 address, for example 192.168.1.106.";
    if(!r.assetCode) next.assetCode="Select a device.";
    if(!r.department) next.department="Select a department.";
    if(!validDate(r.assignmentDate)) next.assignmentDate="Select a valid assignment date.";
    const existing=ips.find(i=>i.ip===r.ip);
    if(existing?.status==="Assigned"){setConflicts(v=>v+1);next.ip=`This IP address is already assigned to ${existing.assetCode}. Please select an available IP address.`}
    setErrors(next); if(Object.keys(next).length)return;
    const d=devices.find(v=>v.code===r.assetCode);
    setIps(v=>{
      const ix=v.findIndex(i=>i.ip===r.ip);
      const record={id:ix>=0?v[ix].id:Date.now(),ip:r.ip,deviceName:d.name,assetCode:d.code,department:r.department,status:"Assigned",assignmentDate:r.assignmentDate,notes:r.notes};
      return ix>=0?v.map((i,n)=>n===ix?record:i):[...v,record];
    });
    event.currentTarget.reset();setModal(null);notify("Static IP address allocated locally.");
  };

  const releaseIp=()=>{
    if(!details||details.status!==("Assigned"))return;
    setIps(v=>v.map(i=>i.id===details.id?{...i,deviceName:"Available",assetCode:"-",department:"-",status:"Available",assignmentDate:"",notes:""}:i));
    setModal(null);setDetails(null);notify("Static IP address released locally.");
  };

  const deleteRecord=()=>{
    if(!details)return;
    if(modal==="delete-maintenance")setMaintenance(v=>v.filter(i=>i.id!==details.id));
    if(modal==="delete-upgrade")setUpgrades(v=>v.filter(i=>i.id!==details.id));
    if(modal==="delete-warranty")setWarranties(v=>v.filter(i=>i.id!==details.id));
    if(modal==="delete-ip")setIps(v=>v.filter(i=>i.id!==details.id));
    notify(modal==="delete-maintenance"?"Maintenance record deleted locally.":modal==="delete-upgrade"?"Hardware upgrade record deleted locally.":modal==="delete-warranty"?"Warranty record deleted locally.":"Static IP record deleted locally.");
    setModal(null);setDetails(null);
  };

  const tabs=[{id:"maintenance",label:"Maintenance",icon:Wrench},{id:"upgrades",label:"Hardware Upgrades",icon:Cpu},{id:"warranty",label:"Warranty",icon:ShieldCheck},{id:"ip",label:"Static IP",icon:Globe2}];
  const maintenanceMetrics=[{label:"Total records",value:maintenance.length,icon:Wrench,tone:"navy"},{label:"Scheduled",value:maintenance.filter(i=>i.status==="Scheduled").length,icon:CalendarClock,tone:"blue"},{label:"In progress",value:maintenance.filter(i=>i.status==="In Progress").length,icon:Clock3,tone:"gold"},{label:"Completed",value:maintenance.filter(i=>i.status==="Completed").length,icon:CheckCircle2,tone:"green"}];
  const upgradeMetrics=[{label:"Total upgrades",value:upgrades.length,icon:Cpu,tone:"navy"},{label:"RAM upgrades",value:upgrades.filter(i=>i.upgradeType==="RAM").length,icon:RefreshCw,tone:"blue"},{label:"Storage upgrades",value:upgrades.filter(i=>i.upgradeType==="Storage").length,icon:HardDrive,tone:"gold"},{label:"Other upgrades",value:upgrades.filter(i=>i.upgradeType!=="RAM"&&i.upgradeType!=="Storage").length,icon:Cpu,tone:"red"}];
  const warrantyMetrics=[{label:"Total warranties",value:warranties.length,icon:ShieldCheck,tone:"navy"},{label:"Active",value:warranties.filter(i=>warrantyStatus(i)==="Active").length,icon:CheckCircle2,tone:"green"},{label:"Expiring soon",value:warranties.filter(i=>warrantyStatus(i)==="Expiring Soon").length,icon:Clock3,tone:"gold"},{label:"Expired",value:warranties.filter(i=>warrantyStatus(i)==="Expired").length,icon:CircleAlert,tone:"red"}];
  const ipMetrics=[{label:"Total IP addresses",value:ips.length,icon:Globe2,tone:"navy"},{label:"Assigned",value:ips.filter(i=>i.status==="Assigned").length,icon:Laptop,tone:"blue"},{label:"Available",value:ips.filter(i=>i.status==="Available").length,icon:CheckCircle2,tone:"green"},{label:"Conflicts",value:conflicts,icon:CircleAlert,tone:"red"}];
  const title=tab==="maintenance"?"Maintenance Management":tab==="upgrades"?"Hardware Upgrade Records":tab==="warranty"?"Warranty Management":"Static IP Management";

  return <div className="maintenance-page">
    <div className="maintenance-breadcrumb"><Link href="/">Dashboard</Link><span>/</span><span>Maintenance</span></div>
    <header className="maintenance-header"><div><span className="section-kicker">NIPO ITAMS MODULE</span><h1>{title}</h1><p>{tab==="maintenance"?"Monitor servicing activities and repair history.":tab==="upgrades"?"Track RAM, storage and other equipment changes.":tab==="warranty"?"Monitor warranty periods and approaching expiries.":"View and manage static IP assignments."}</p></div>{tab==="maintenance"&&<button type="button" className="maintenance-action-button" onClick={()=>{setErrors({});setModal("maintenance-form")}}><Plus size={15}/>Add maintenance record</button>}{tab==="upgrades"&&<button type="button" className="maintenance-action-button" onClick={()=>{setErrors({});setModal("upgrade-form")}}><Plus size={15}/>Add upgrade record</button>}{tab==="ip"&&<button type="button" className="maintenance-action-button" onClick={()=>{setErrors({});setModal("ip-form")}}><Plus size={15}/>Allocate static IP</button>}</header>
    <nav className="maintenance-tabs">{tabs.map(t=>{const Icon=t.icon;return <button type="button" className={`maintenance-tab${tab===t.id?" is-active":""}`} key={t.id} onClick={()=>changeTab(t.id)}><Icon size={15}/>{t.label}</button>})}</nav>
    {tab==="maintenance"&&<Summary items={maintenanceMetrics}/>}
    {tab==="upgrades"&&<Summary items={upgradeMetrics}/>}
    {tab==="warranty"&&<Summary items={warrantyMetrics}/>}
    {tab==="ip"&&<Summary items={ipMetrics}/>}

    <div className="maintenance-toolbar">
      <div className="maintenance-search-wrap"><Search size={15}/><input className="maintenance-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={tab==="ip"?"Search IP, device or asset code":"Search device or asset code"}/></div>
      {tab==="maintenance"&&<select className="maintenance-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Desktop Computer</option><option>Laptop Computer</option><option>Printer</option><option>Network Switch</option><option>Router</option><option>UPS</option><option>Server</option><option>Scheduled</option><option>In Progress</option><option>Completed</option><option>Cancelled</option></select>}
      {tab==="upgrades"&&<select className="maintenance-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{[...new Set(upgrades.map(i=>i.upgradeType))].map(v=><option key={v}>{v}</option>)}</select>}
      {tab==="warranty"&&<select className="maintenance-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{["Active","Expiring Soon","Expired","Not Available"].map(v=><option key={v}>{v}</option>)}</select>}
      {tab==="ip"&&<select className="maintenance-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Assigned</option><option>Available</option><option>IT Department</option><option>Administration</option><option>Finance</option><option>Legal</option></select>}
      {tab!=="ip"&&<button type="button" className="maintenance-secondary-button" onClick={()=>setAscending(v=>!v)}>Sort date: {ascending?"Oldest":"Newest"}</button>}
    </div>

    {loading?<div className="maintenance-table-panel maintenance-loading" role="status"><p>Loading module records...</p></div>:<section className="maintenance-table-panel">
      {tab==="maintenance"&&(visibleMaintenance.length?<div className="maintenance-table-scroll"><table className="maintenance-table"><thead><tr><th>Asset code</th><th>Device</th><th>Issue</th><th>Service date</th><th>Technician</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visibleMaintenance.map(i=><tr key={i.id}><td><strong>{i.assetCode}</strong><small>{i.serialNumber}</small></td><td><strong>{i.deviceName}</strong><small>{i.deviceType}</small></td><td>{i.issue}</td><td>{formatDate(i.serviceDate)}</td><td>{i.technician||"Not recorded"}</td><td><Status value={i.status}/></td><td><div className="maintenance-row-actions"><button type="button" className="maintenance-icon-button" aria-label="View details" onClick={()=>{setDetails(i);setModal("maintenance-details")}}><Eye size={15}/></button><button type="button" className="maintenance-icon-button" aria-label="Delete record" onClick={()=>{setDetails(i);setModal("delete-maintenance")}}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>:<Empty label="No maintenance records match your search or filters."/>)}

      {tab==="upgrades"&&(visibleUpgrades.length?<div className="maintenance-table-scroll"><table className="maintenance-table"><thead><tr><th>Asset code</th><th>Device</th><th>Upgrade type</th><th>Previous</th><th>New</th><th>Upgrade date</th><th>Performed by</th><th>Actions</th></tr></thead><tbody>{visibleUpgrades.map(i=><tr key={i.id}><td><strong>{i.assetCode}</strong></td><td><strong>{i.deviceName}</strong><small>{i.deviceType}</small></td><td>{i.upgradeType}</td><td>{i.previous}</td><td>{i.next}</td><td>{formatDate(i.upgradeDate)}</td><td>{i.performedBy||"Not recorded"}</td><td><div className="maintenance-row-actions"><button type="button" className="maintenance-icon-button" aria-label="View details" onClick={()=>{setDetails(i);setModal("upgrade-details")}}><Eye size={15}/></button><button type="button" className="maintenance-icon-button" aria-label="Delete record" onClick={()=>{setDetails(i);setModal("delete-upgrade")}}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>:<Empty label="No hardware upgrade records match your search or filters."/>)}

      {tab==="warranty"&&(visibleWarranties.length?<div className="maintenance-table-scroll"><table className="maintenance-table"><thead><tr><th>Asset code</th><th>Device</th><th>Provider</th><th>Start date</th><th>End date</th><th>Remaining</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visibleWarranties.map(i=>{const status=warrantyStatus(i),days=remainingDays(i);return <tr key={i.id}><td><strong>{i.assetCode}</strong><small>{i.serialNumber}</small></td><td><strong>{i.deviceName}</strong><small>{i.deviceType}</small></td><td>{i.provider||"Not available"}</td><td>{formatDate(i.startDate)}</td><td>{formatDate(i.endDate)}</td><td>{typeof days==="number"?`${days} day${days===1?"":"s"}`:days}</td><td><Status value={status}/></td><td><div className="maintenance-row-actions"><button type="button" className="maintenance-icon-button" aria-label="View details" onClick={()=>{setDetails(i);setModal("warranty-details")}}><Eye size={15}/></button><button type="button" className="maintenance-icon-button" aria-label="Delete record" onClick={()=>{setDetails(i);setModal("delete-warranty")}}><Trash2 size={15}/></button></div></td></tr>})}</tbody></table></div>:<Empty label="No warranty records match your search or filters."/>)}

      {tab==="ip"&&(visibleIps.length?<div className="maintenance-table-scroll"><table className="maintenance-table"><thead><tr><th>Static IP address</th><th>Assigned device</th><th>Asset code</th><th>Department</th><th>Status</th><th>Assignment date</th><th>Actions</th></tr></thead><tbody>{visibleIps.map(i=><tr key={i.id}><td><strong>{i.ip}</strong></td><td>{i.deviceName}</td><td>{i.assetCode}</td><td>{i.department}</td><td><Status value={i.status}/></td><td>{i.assignmentDate?formatDate(i.assignmentDate):"—"}</td><td>{i.status==="Assigned"?<button type="button" className="maintenance-secondary-button" onClick={()=>{setDetails(i);setModal("release-ip")}}>Release</button>:<button type="button" className="maintenance-icon-button" aria-label="Delete record" onClick={()=>{setDetails(i);setModal("delete-ip")}}><Trash2 size={15}/></button>}</td></tr>)}</tbody></table></div>:<Empty label="No static IP records match your search or filters."/>)}
    </section>}

    {modal==="maintenance-form"&&<Modal title="Add Maintenance Record" onClose={()=>setModal(null)}><form onSubmit={submitMaintenance}><div className="maintenance-dialog-body"><div className="maintenance-form-grid"><Field label="Select device" name="assetCode" error={errors.assetCode}><select className="maintenance-input" name="assetCode" defaultValue=""><option value="">Select a device</option>{devices.map(d=><option value={d.code} key={d.code}>{d.code} — {d.name}</option>)}</select></Field><Field label="Service date" name="serviceDate" error={errors.serviceDate}><input className="maintenance-input" type="date" name="serviceDate"/></Field><Field label="Issue / problem description" name="issue" error={errors.issue} full><textarea className="maintenance-input" name="issue" placeholder="Describe the issue"/></Field><Field label="Actions taken" name="actionsTaken" error={errors.actionsTaken} full><textarea className="maintenance-input" name="actionsTaken" placeholder="Record the work performed"/></Field><Field label="Service outcome" name="outcome" error={errors.outcome} full><textarea className="maintenance-input" name="outcome" placeholder="Describe the outcome"/></Field><Field label="Technician / service provider" name="technician"><input className="maintenance-input" name="technician"/></Field><Field label="Service reference number" name="reference"><input className="maintenance-input" name="reference"/></Field><Field label="Maintenance cost (LKR)" name="cost"><input className="maintenance-input" type="number" min="0" name="cost"/></Field><Field label="Notes" name="notes" full><textarea className="maintenance-input" name="notes"/></Field></div></div><Footer onClose={()=>setModal(null)} submit="Submit record"/></form></Modal>}

    {modal==="upgrade-form"&&<Modal title="Add Hardware Upgrade Record" onClose={()=>setModal(null)}><form onSubmit={submitUpgrade}><div className="maintenance-dialog-body"><div className="maintenance-form-grid"><Field label="Select device" name="assetCode" error={errors.assetCode}><select className="maintenance-input" name="assetCode" defaultValue=""><option value="">Select a device</option>{devices.map(d=><option value={d.code} key={d.code}>{d.code} — {d.name}</option>)}</select></Field><Field label="Upgrade type" name="upgradeType" error={errors.upgradeType}><select className="maintenance-input" name="upgradeType" defaultValue=""><option value="">Select type</option><option>RAM</option><option>Storage</option><option>GPU</option><option>Motherboard</option><option>Network Card</option><option>Other</option></select></Field><Field label="Previous configuration" name="previous" error={errors.previous}><input className="maintenance-input" name="previous"/></Field><Field label="New configuration" name="next" error={errors.next}><input className="maintenance-input" name="next"/></Field><Field label="Upgrade date" name="upgradeDate" error={errors.upgradeDate}><input className="maintenance-input" type="date" name="upgradeDate"/></Field><Field label="Performed by" name="performedBy"><input className="maintenance-input" name="performedBy"/></Field><Field label="Remarks" name="remarks" full><textarea className="maintenance-input" name="remarks"/></Field></div></div><Footer onClose={()=>setModal(null)} submit="Add upgrade"/></form></Modal>}

    {modal==="ip-form"&&<Modal title="Allocate Static IP" onClose={()=>setModal(null)}><form onSubmit={submitIp}><div className="maintenance-dialog-body">{errors.ip&&<div className="maintenance-warning" role="alert">{errors.ip}</div>}<div className="maintenance-form-grid"><Field label="Static IP address" name="ip" error={errors.ip&&!errors.ip.includes("already")?errors.ip:null}><input className="maintenance-input" name="ip" placeholder="192.168.1.106"/></Field><Field label="Select device" name="assetCode" error={errors.assetCode}><select className="maintenance-input" name="assetCode" defaultValue=""><option value="">Select a device</option>{devices.map(d=><option value={d.code} key={d.code}>{d.code} — {d.name}</option>)}</select></Field><Field label="Department" name="department" error={errors.department}><select className="maintenance-input" name="department" defaultValue=""><option value="">Select department</option><option>IT Department</option><option>Administration</option><option>Finance</option><option>Legal</option></select></Field><Field label="Assignment date" name="assignmentDate" error={errors.assignmentDate}><input className="maintenance-input" type="date" name="assignmentDate"/></Field><Field label="Notes" name="notes" full><textarea className="maintenance-input" name="notes"/></Field></div></div><Footer onClose={()=>setModal(null)} submit="Allocate IP"/></form></Modal>}

    {modal==="maintenance-details"&&details&&<Modal title="Maintenance Record Details" onClose={()=>setModal(null)}><div className="maintenance-dialog-body"><Details items={[["Device name",details.deviceName],["Asset code",details.assetCode],["Device type",details.deviceType],["Serial number",details.serialNumber],["Service date",formatDate(details.serviceDate)],["Technician",details.technician||"Not recorded"],["Reference",details.reference||"Not recorded"],["Status",details.status],["Issue",details.issue,true],["Actions taken",details.actionsTaken||"Not recorded",true],["Service outcome",details.outcome||"Not recorded",true],["Notes",details.notes||"None",true]]}/></div><Footer onClose={()=>setModal(null)} submit={null}/></Modal>}
    {modal==="upgrade-details"&&details&&<Modal title="Hardware Upgrade Details" onClose={()=>setModal(null)}><div className="maintenance-dialog-body"><Details items={[["Device name",details.deviceName],["Asset code",details.assetCode],["Device type",details.deviceType],["Upgrade type",details.upgradeType],["Previous",details.previous],["New",details.next],["Upgrade date",formatDate(details.upgradeDate)],["Performed by",details.performedBy||"Not recorded"],["Remarks",details.remarks||"None",true]]}/></div><Footer onClose={()=>setModal(null)} submit={null}/></Modal>}
    {modal==="warranty-details"&&details&&<Modal title="Warranty Details" onClose={()=>setModal(null)}><div className="maintenance-dialog-body"><Details items={[["Device name",details.deviceName],["Asset code",details.assetCode],["Serial number",details.serialNumber],["Provider",details.provider||"Not available"],["Start date",formatDate(details.startDate)],["End date",formatDate(details.endDate)],["Remaining",typeof remainingDays(details)==="number"?`${remainingDays(details)} days`:remainingDays(details)],["Status",warrantyStatus(details)]]}/></div><Footer onClose={()=>setModal(null)} submit={null}/></Modal>}
    {modal==="delete-maintenance"&&details&&<DeleteDialog title="Delete Maintenance Record" description={`Delete the maintenance record for ${details.assetCode}? This removes it from the local demo state.`} onCancel={()=>setModal(null)} onConfirm={deleteRecord}/>}
    {modal==="delete-upgrade"&&details&&<DeleteDialog title="Delete Hardware Upgrade" description={`Delete the ${details.upgradeType} upgrade record for ${details.assetCode}?`} onCancel={()=>setModal(null)} onConfirm={deleteRecord}/>}
    {modal==="delete-warranty"&&details&&<DeleteDialog title="Delete Warranty Record" description={`Delete the warranty record for ${details.assetCode}?`} onCancel={()=>setModal(null)} onConfirm={deleteRecord}/>}
    {modal==="delete-ip"&&details&&<DeleteDialog title="Delete Static IP Record" description={`Delete static IP ${details.ip} from the local IP list?`} onCancel={()=>setModal(null)} onConfirm={deleteRecord}/>}
    {modal==="release-ip"&&details&&<Modal title="Release Static IP" onClose={()=>setModal(null)} confirm><div className="maintenance-dialog-body"><p>Confirm release of this static IP assignment.</p><Details items={[["IP address",details.ip],["Assigned device",details.deviceName],["Asset code",details.assetCode],["Department",details.department]]}/></div><div className="maintenance-dialog-footer"><button type="button" className="maintenance-secondary-button" onClick={()=>setModal(null)}>Cancel</button><button type="button" className="maintenance-danger-button" onClick={releaseIp}>Confirm release</button></div></Modal>}
    {toast&&<div className={`maintenance-toast${toast.type==="error"?" error":""}`} role="status">{toast.type==="error"?<CircleAlert size={16}/>:<CheckCircle2 size={16}/>}<span>{toast.message}</span></div>}
  </div>;
}
