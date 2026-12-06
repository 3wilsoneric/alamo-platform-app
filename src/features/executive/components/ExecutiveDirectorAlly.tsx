import { useMsal } from '@azure/msal-react';
import { ArrowRight, ClipboardList, LayoutList, Monitor, RefreshCw, TrendingUp, UsersRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatMonthLabel } from '../../../../shared/period-utils.mjs';
import { isE2EAuthBypassEnabled } from '../../../app/auth/authConfig';
import { getAccountExecutiveDirectorAccess } from '../../../shared/auth/executiveDirectorAccess';
import { OPEN_ALLY_EVENT } from '../../agent/allyLauncher';
import AllyMark from '../../agent/components/AllyMark';
import { useAllyTransition } from '../../agent/components/useAllyTransition';
import { fetchExecutiveDirectorCommunityDashboard, type ExecutiveDirectorCommunityDashboardResponse } from '../data/executiveDirectorApi';
import { formatExecutiveDate, formatExecutiveNumber } from './executiveDashboardFormatters';
import { impendingAdmissionCards, formatImpendingAdmissionDate } from './executiveAdmissions';
import { ExecutiveTrendChart } from './ExecutiveTrendChart';
import '../executiveDirectorAlly.css';

type View = 'brief' | 'census' | 'incidents' | 'admissions';
const views = [{id:'brief', label:'Brief', name:'Community brief', Icon:LayoutList}, {id:'census', label:'Census', name:'Census trend', Icon:TrendingUp}, {id:'incidents', label:'Incidents', name:'Incident activity', Icon:ClipboardList}, {id:'admissions', label:'New clients', name:'New clients', Icon:UsersRound}] as const;

/** First director slice: source-backed quick views and navigation, without model calls or new grants. */
export default function ExecutiveDirectorAlly() {
  const {accounts, instance} = useMsal();
  const access = getAccountExecutiveDirectorAccess(instance.getActiveAccount() ?? accounts[0], isE2EAuthBypassEnabled);
  const facilityId = access.primaryFacilityId ?? '337';
  const [open,setOpen] = useState(false), [view,setView] = useState<View>('brief');
  const [response,setResponse] = useState<ExecutiveDirectorCommunityDashboardResponse | null>(null);
  const [error,setError] = useState<string | null>(null), [loading,setLoading] = useState(false), [refresh,setRefresh] = useState(0);
  const dialog=useRef<HTMLDialogElement>(null), body=useRef<HTMLDivElement>(null);
  const changeOpen=useAllyTransition(open,setOpen,dialog);
  const navigate=useNavigate();
  const wasOpen=useRef(false);
  useEffect(()=>{
    const toggle=()=>changeOpen(!open);
    window.addEventListener(OPEN_ALLY_EVENT,toggle);
    return ()=>window.removeEventListener(OPEN_ALLY_EVENT,toggle);
  },[changeOpen,open]);
  useEffect(()=>{
    const el=dialog.current;if(!el)return;
    let modal: boolean | null = null;
    const show=()=>{
      const nextModal=matchMedia('(max-width:700px)').matches;
      if(open && el.open && modal===nextModal)return;
      if(el.open)el.close();
      if(open){if(nextModal)el.showModal();else el.show();modal=nextModal;}
    };
    show();window.addEventListener('resize',show);
    if(!open && wasOpen.current)document.querySelector<HTMLButtonElement>('[data-director-ally-launcher]')?.focus({preventScroll:true});
    wasOpen.current=open;
    return ()=>window.removeEventListener('resize',show);
  },[open]);
  useEffect(()=>{
    setResponse(null);setError(null);
    if(!open)return;
    const controller=new AbortController();let inFlight=false;
    const read=async()=>{
      if(inFlight || controller.signal.aborted || document.visibilityState==='hidden')return;
      inFlight=true;setLoading(true);
      try {
        const next=await fetchExecutiveDirectorCommunityDashboard(facilityId,controller.signal);
        if(!controller.signal.aborted){setResponse(next);setError(null);}
      } catch(reason) {
        // Never retain resident content after a failed authorization/read check.
        if(!controller.signal.aborted){setResponse(null);setError(reason instanceof Error?reason.message:'Community data is unavailable.');}
      } finally {inFlight=false;if(!controller.signal.aborted)setLoading(false);}
    };
    void read();const timer=window.setInterval(()=>void read(),60_000);
    const visible=()=>void read();document.addEventListener('visibilitychange',visible);window.addEventListener('online',visible);
    return ()=>{controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',visible);window.removeEventListener('online',visible);};
  },[open,facilityId,refresh]);
  useEffect(()=>{body.current?.scrollTo({top:0});},[view]);
  function canNavigate(path:string){return window.dispatchEvent(new CustomEvent('platform:director-navigation',{cancelable:true,detail:{path}}));}
  function go(path:string){if(canNavigate(path)){changeOpen(false);navigate(path);}}
  const data=response?.dashboard;
  const census=data?.census.at(-1), prior=data?.census.at(-2);
  const incident=data?.incidentTrend.at(-1);
  const clients=impendingAdmissionCards(data?.admissions.cards ?? []);
  const month=(value:string | undefined | null)=>value?formatMonthLabel(value,{month:'short'}):'Period unavailable';
  const ready=data?.status==='ready';
  return <div className="executive-ally director-ally">
    <dialog ref={dialog} aria-label="Community Ally" className="director-ally-panel" onCancel={event=>{event.preventDefault();changeOpen(false);}} onKeyDown={event=>{if(event.key==='Escape'){event.preventDefault();changeOpen(false);}}}>
      <header className="director-ally-header"><AllyMark className="ally-panel-mark"/><strong>Ally</strong><span>{response?.facility.shortName ?? 'Community'}</span><button type="button" title="Refresh community data" aria-label="Refresh community data" disabled={loading} onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={18}/></button><button type="button" aria-label="Close Ally" onClick={()=>changeOpen(false)}><X size={22}/></button></header>
      <nav className="director-ally-views" aria-label="Ally quick views">{views.map(({id,label,name,Icon})=><button key={id} type="button" aria-label={name} aria-pressed={view===id} onClick={()=>setView(id)}><Icon size={18}/><span>{label}</span></button>)}</nav>
      <div className="director-ally-body" ref={body}>
        {loading && !response ? <p role="status">Loading community data…</p> : null}
        {error ? <div role="alert" className="director-ally-error"><p>{error}</p><button type="button" onClick={()=>setRefresh(n=>n+1)}>Try again</button></div> : null}
        {data ? <section data-director-ally-report={view}>
          <header className="director-ally-report-heading"><h2>{view==='brief'?'Community brief':view==='census'?'Census':view==='incidents'?'Incident activity':'Awaiting admission'}</h2><p>{view==='admissions' ? 'Pipeline' : 'Community dashboard'}{(view==='admissions'?data.admissions.generatedAt:data.generatedAt) ? ` · Updated ${formatExecutiveDate((view==='admissions'?data.admissions.generatedAt:data.generatedAt)!,true)}` : ' · Update time unavailable'}</p></header>
          {!ready && view!=='admissions' ? <p role="status">Community measures are unavailable.</p> : null}
          {view==='brief' ? <div className="director-ally-brief">
            {ready ? <>
              <BriefRow label="Residents" value={formatExecutiveNumber(census?.census)} detail={`${month(census?.month)}${census && prior ? ` · ${census.census-prior.census>0?'+':''}${census.census-prior.census} since ${month(prior.month)}`:''}`} onOpen={()=>go('/executive/dashboard?detail=census')}/>
              <BriefRow label="Recorded incidents" value={formatExecutiveNumber(incident?.count)} detail={month(incident?.month)} onOpen={()=>go('/executive/dashboard?view=incidents')}/>
              <BriefRow label="Administrations given" value={formatExecutiveNumber(data.medication?.given)} detail={month(data.medication?.month)} onOpen={()=>go('/executive/dashboard?view=mars')}/>
            </> : null}
            <BriefRow label="Awaiting admission" value={data.admissions.status==='connected'?String(clients.length):'—'} detail={data.admissions.status==='connected'?`Pipeline · ${data.admissions.generatedAt?formatExecutiveDate(data.admissions.generatedAt,true):'Update time unavailable'}`:'Pipeline unavailable'} onOpen={()=>setView('admissions')}/>
          </div> : null}
          {view==='census' && ready ? <><p className="director-ally-measure"><strong>{formatExecutiveNumber(census?.census)}</strong> residents <span>{month(census?.month)}</span></p><ExecutiveTrendChart points={data.census.slice(-12).map(p=>({id:p.month,label:month(p.month),value:p.census}))} accent="#0a7075" height={200} compact ariaLabel="Community census from Ally"/><button className="director-ally-open" type="button" onClick={()=>go('/executive/dashboard?detail=census')}>Census history <ArrowRight size={18}/></button></> : null}
          {view==='incidents' && ready ? <><p className="director-ally-measure"><strong>{formatExecutiveNumber(incident?.count)}</strong> recorded incidents <span>{month(incident?.month)}</span></p><ExecutiveTrendChart points={data.incidentTrend.slice(-6).map(p=>({id:p.month,label:month(p.month),value:p.count}))} accent="#923621" height={200} compact ariaLabel="Community incident totals from Ally" unit="records"/><button className="director-ally-open" type="button" onClick={()=>go('/executive/dashboard?view=incidents')}>Open client records <ArrowRight size={18}/></button></> : null}
          {view==='admissions' ? data.admissions.status==='connected' ? clients.length ? <ul className="director-ally-clients">{clients.map(client=><li key={client.referralId}><button type="button" onClick={()=>go(`/executive/dashboard?detail=admissions&admission=${client.referralId}`)}><span><strong>{client.clientName}</strong><small>{client.plannedAdmissionDate?formatImpendingAdmissionDate(client.plannedAdmissionDate,false):'Date pending'}</small></span><ArrowRight size={18}/></button></li>)}</ul>:<p>No clients awaiting admission.</p>:<p role="status">Admissions feed unavailable.</p> : null}
        </section> : null}
      </div>
      <footer className="director-ally-destinations"><button type="button" onClick={()=>go('/executive/licensing')}><ClipboardList size={18}/>Licensing<ArrowRight size={16}/></button><a href="/fleet?workspace=executive" onClick={event=>{if(!canNavigate('/fleet?workspace=executive'))event.preventDefault();}}><Monitor size={18}/>Fleet<ArrowRight size={16}/></a></footer>
    </dialog>
  </div>;
}
function BriefRow({label,value,detail,onOpen}:{label:string;value:string;detail:string;onOpen:()=>void}){
 return <button type="button" className="director-ally-brief-row" onClick={onOpen}><span><strong>{label}</strong><small>{detail}</small></span><b>{value}</b><ArrowRight size={18}/></button>;
}
