import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const vite=await createServer({configFile:false,optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const {default:ReportView}=await vite.ssrLoadModule('/src/features/agent/reports/ReportView.tsx');
 const render=(rows,block={})=>renderToStaticMarkup(React.createElement(ReportView,{report:{scope:{from:'2026-11-25',through:'2026-11-29'},selectedVersion:1,
  artifact:{title:'Synthetic census',findings:[],gaps:[],sections:[{id:'source-1',observedAt:'2026-12-01',dataset:{title:'Daily census',shape:'series',columns:[{key:'community',label:'Community',type:'string'},{key:'period',label:'Period',type:'string'},{key:'census',label:'Census',type:'number'}],rows}}]},
  view:{blocks:[{id:'trend',componentId:'trend',datasetId:'source-1',sourceIds:['source-1'],labelKey:'community',sort:{key:'census',direction:'desc'},...block}]}}}));
 const html=render([{community:'Example',period:'2026-11-29',census:80},{community:'Example',period:'2026-11-25',census:70}]);
 assert(html.includes('Census over time'));assert.match(html,/<title>25 Nov 2026: 70<\/title>[\s\S]*<title>29 Nov 2026: 80<\/title>/,'Time, not a metric sort or repeated label, defines the axis');
 const duplicate=render([{community:'Example A',period:'2026-11-25',census:70},{community:'Example B',period:'2026-11-25',census:80}]);
 assert(!duplicate.includes('Census over time'),'Two communities on one date are not one time series');assert(duplicate.includes('<table'));
 const undated=render([{community:'Example',period:'Unknown',census:70}]);assert(!undated.includes('Census over time'));assert(undated.includes('<table'));
 const month=render([{community:'Example',period:'2026-11',census:null},{community:'Example',period:'2026-10',census:70}],{dateKey:'period'});assert(month.includes('October 2026'));assert(month.includes('November 2026'));assert(!month.includes('NaN'));
 console.log('PASS: real report renderer uses chronological dates, handles monthly/null values, and falls back to a table for ambiguous or missing dates.');
}finally{await vite.close();}
