#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../scripts/ctx.mjs');
const filter=process.argv[2] || '';
let count=0;
const failures=[];
function call(root,args,input,explicitCli) {
  const copied=path.join(root,'context/ctx.mjs');
  const cli=explicitCli || (['init','setup','install'].includes(args[0]) || !fs.existsSync(copied) ? src : copied);
  try {return {code:0,out:execFileSync(process.execPath,[cli,...args,'--root',root],{cwd:root,encoding:'utf8',input,timeout:15000})};}
  catch(e){return {code:e.status || 1,out:String(e.stdout || '')+String(e.stderr || '')};}
}
function test(name,fn){
  if(filter && !name.includes(filter))return;
  const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'ctx-draft-check-')));
  try{fn(root);count++;console.log('ok '+name);}
  catch(e){failures.push({name,message:e.stack || String(e)});console.error('FAIL '+name+'\n'+(e.stack || String(e)));}
  finally{assert(path.resolve(root).startsWith(fs.realpathSync(os.tmpdir())+path.sep+'ctx-draft-check-'));fs.rmSync(root,{recursive:true,force:true});}
}
function init(root,tier='--standard'){const r=call(root,['init',tier,'--portable-pointers']);assert.equal(r.code,0,r.out);}
function json(root,args,explicitCli){const r=call(root,[...args,'--json'],undefined,explicitCli);return {...r,data:JSON.parse(r.out)};}
function page(root,name,body='Contract for authentication.',covers='src/**'){const p=path.join(root,'context',name+'.md');fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,'---\ntitle: '+name+'\ntype: module\nstatus: active\nsummary: '+body+'\nupdated: 2026-10-21\ncovers: ['+covers+']\n---\n\n# '+name+'\n\n## TL;DR\n\n- '+body+'\n');}
test('22 lite populated and blank queue',root=>{init(root,'--lite');const md=fs.readFileSync(path.join(root,'context/index.md'),'utf8');assert(!md.includes('{{'));assert(!fs.existsSync(path.join(root,'context/build-plan.md')));assert(!fs.readFileSync(path.join(root,'context/progress-tracker.md'),'utf8').includes('Feature'));assert(fs.readFileSync(path.join(root,'context/architecture.md'),'utf8').includes('No application architecture'));});
test('22 standard default full explicit safe upgrade',root=>{const r=call(root,['init','--portable-pointers']);assert.equal(r.code,0,r.out);assert.equal(JSON.parse(fs.readFileSync(path.join(root,'context/.ctx.json'))).scaffoldTier,'standard');assert(!fs.existsSync(path.join(root,'context/runbook.md')));const p=path.join(root,'context/architecture.md');fs.writeFileSync(p,'user owned');init(root,'--full');assert.equal(fs.readFileSync(p,'utf8'),'user owned');init(root,'--lite');assert.equal(fs.readFileSync(p,'utf8'),'user owned');});
test('22 conflicting selectors no writes',root=>{assert.notEqual(call(root,['init','--lite','--standard']).code,0);assert(!fs.existsSync(path.join(root,'context')));});
test('23 local skill discovery and no global requirement',root=>{init(root,'--lite');const p=path.join(root,'.agents/skills/project-context/SKILL.md');assert(fs.readFileSync(p,'utf8').includes('node context/ctx.mjs brief'));const r=json(root,['adapters','--check']);assert.equal(r.code,0,r.out);assert(r.data.resources.some(x=>x.kind==='skill' && x.name==='project-context'));assert(fs.readFileSync(path.join(root,'.claude/skills/project-context/SKILL.md'),'utf8').includes('canonical skill'));});
test('23 user skill preserved on rerun',root=>{init(root);const p=path.join(root,'.agents/skills/project-context/SKILL.md');fs.writeFileSync(p,fs.readFileSync(p,'utf8')+'\nUser-owned local policy.\n');init(root);assert(fs.readFileSync(p,'utf8').includes('User-owned local policy'));});
test('24 declared matrix and explicit destinations',root=>{const r=json(root,['hosts']);assert.equal(r.code,0,r.out);assert.equal(r.data.installDefault,'~/.agents/skills');assert(r.data.capabilities.every(h=>h.verification.includes('not live verified')));assert.equal(r.data.aliasesPruned,false);const dst=path.join(root,'install');const i=call(root,['install','--dest',dst,'--dry-run']);assert.equal(i.code,0,i.out);assert(!fs.existsSync(dst));});
test('24 explicit qoder adapter and unknown host fail closed',root=>{assert.notEqual(call(root,['init','--host','guessed-host']).code,0);assert(!fs.existsSync(path.join(root,'context')));assert.equal(call(root,['init','--standard','--portable-pointers','--host','qoder']).code,0);assert(fs.existsSync(path.join(root,'.qoder/skills/project-context/SKILL.md')));assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'context/.ctx.json'))).hosts,['qoder']);});
test('25 check one JSON host neutral and read only',root=>{init(root,'--lite');page(root,'coverage','Source inventory owned.','**');const before=fs.readFileSync(path.join(root,'context/index.md'),'utf8');const r=json(root,['check','--gates','stale,coverage']);assert.equal(r.data.command,'check');assert.equal(r.data.summary.total,2);assert.equal(r.code,0,r.out);assert.equal(fs.readFileSync(path.join(root,'context/index.md'),'utf8'),before);});
test('25 check reports failures and rejects repair flags',root=>{init(root);page(root,'bad');fs.writeFileSync(path.join(root,'context/bad.md'),'bad metadata');const r=json(root,['check','--gates','lint']);assert.notEqual(r.code,0);assert.equal(r.data.summary.failed,1);assert.equal(r.data.errors[0].gate,'lint');assert.notEqual(call(root,['check','--fix']).code,0);assert.notEqual(call(root,['check','--gates','shell']).code,0);});
test('26 ctags import expands brief without source parser',root=>{fs.writeFileSync(path.join(root,'package.json'),JSON.stringify({name:'fixture'}));init(root);fs.mkdirSync(path.join(root,'src'));fs.writeFileSync(path.join(root,'src/auth.ts'),'function unrelatedSource() {}');page(root,'authentication','Session contract.','src/auth.ts');fs.writeFileSync(path.join(root,'tags.jsonl'),JSON.stringify({_type:'tag',name:'LoginHandler',path:'src/auth.ts',line:3,kind:'function'})+'\n');let r=json(root,['symbols','import','--from','tags.jsonl','--format','ctags','--project-files']);assert.equal(r.code,0,r.out);r=json(root,['brief','LoginHandler','--symbols']);assert.equal(r.data.symbols[0].file,'src/auth.ts');assert(r.data.pages.some(p=>p.page==='context/authentication.md'));});
test('26 graphify import and unsafe paths refused',root=>{init(root);fs.writeFileSync(path.join(root,'graph.json'),JSON.stringify({nodes:[{label:'Charge',source_file:'src/charge.ts',line:7,type:'function'}]}));assert.equal(json(root,['symbols','import','--from','graph.json','--format','graphify']).data.imported,1);assert.equal(json(root,['symbols','search','Charge']).data.symbols[0].line,7);const before=fs.readFileSync(path.join(root,'context/.symbols.json'),'utf8');fs.writeFileSync(path.join(root,'graph.json'),JSON.stringify({nodes:[{label:'bad',source_file:'../outside.ts'}]}));assert.notEqual(call(root,['symbols','import','--from','graph.json','--format','graphify']).code,0);assert.equal(fs.readFileSync(path.join(root,'context/.symbols.json'),'utf8'),before);assert.notEqual(call(root,['symbols','import','--from','.env','--format','ctags']).code,0);});
test('26 explicit delegated search ranks exact hits and reports cap without changing shared routing',root=>{
  init(root,'--lite');
  const empty=()=>({indexState:'present',matchCount:0,limit:20,truncated:false});
  const lookup=(name)=>json(root,['symbols','search',name]).data;
  const missing=lookup('FetchResult');
  assert.deepEqual(missing.lookup,{...empty(),indexState:'missing'});
  assert.deepEqual(missing.symbols,[]);
  assert(call(root,['symbols','search','FetchResult']).out.includes('no imported index'));
  fs.mkdirSync(path.join(root,'src'));
  fs.writeFileSync(path.join(root,'src/canonical.js'),'function FetchResult() {}');
  fs.writeFileSync(path.join(root,'src/alternate.js'),'// fictional alternate declarations');
  page(root,'canonical-owner','Owns canonical response body.','src/canonical.js');
  page(root,'alternate-owner','Owns auxiliary response body.','src/alternate.js');
  const record=(name,file,line,kind='function')=>({_type:'tag',name,path:file,line,kind});
  const source=path.join(root,'tags.jsonl'), cache=path.join(root,'context/.symbols.json');
  const importRows=(rows)=>{
    fs.writeFileSync(source,rows.map(row=>JSON.stringify(row)).join('\n')+(rows.length?'\n':''));
    const result=json(root,['symbols','import','--format','ctags','--from','tags.jsonl']);
    assert.equal(result.code,0,result.out);
    return result.data.imported;
  };
  const exact=record('FetchResult','src/canonical.js',1);
  const alternate=Array.from({length:20},(_,i)=>record('A'+String(i).padStart(2,'0')+'FetchResult','src/alternate.js',i+1));
  assert.equal(importRows([...alternate,exact]),21);
  const search=lookup('FETCHRESULT');
  assert.deepEqual(search.lookup,{indexState:'present',matchCount:21,limit:20,truncated:true});
  assert.equal(search.symbols.length,20);
  assert.deepEqual(search.symbols[0],{name:'FetchResult',file:'src/canonical.js',line:1,kind:'function'});
  assert.equal(search.symbols.at(-1).name,'A18FetchResult');
  assert(call(root,['symbols','search','FetchResult']).out.includes('truncated at 20'));
  const before=fs.readFileSync(cache,'utf8'), stamp=fs.statSync(cache).mtimeMs;
  // Search ranking must not change the existing route, versioned packet,
  // or MCP brief payload contracts. The old match cap intentionally remains
  // here until a separate owner-ranking review changes routing.
  const brief=json(root,['brief','FetchResult','--symbols','--limit','1']).data;
  assert.equal(brief.symbols.length,20);
  assert.equal(brief.symbols[0].name,'A00FetchResult');
  assert(!brief.symbols.some(row=>row.name==='FetchResult'));
  assert(!('symbolLookup' in brief));
  assert.deepEqual(brief.pages.map(row=>row.page),['context/alternate-owner.md']);
  const compact=json(root,['brief','FetchResult','--symbols','--profile','compact','--limit','1']).data;
  assert.deepEqual(compact.symbols,brief.symbols);assert(!('symbolLookup' in compact));
  assert(!compact.handoff.text.includes('Delegated symbol lookup:'));
  const direct=json(root,['brief','src/canonical.js','--limit','1']).data;
  assert.deepEqual(direct.pages.map(r=>r.page),['context/canonical-owner.md']);
  assert(!('symbolLookup' in direct));
  const packet=json(root,['packet','FetchResult','--packet-version','1','--profile','compact','--symbols','--limit','1']).data;
  assert.equal(packet.schemaVersion,1);
  assert.deepEqual(packet.owners.map(row=>row.path),['context/alternate-owner.md']);
  assert(!('symbolLookup' in packet)&&!('symbolLookup' in packet.route));
  const standard=json(root,['brief','FetchResult','--symbols','--profile','standard','--limit','1','--budget','6000']).data;
  delete standard.profile;
  const requests=[
    {jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'test',version:'1'}}},
    {jsonrpc:'2.0',method:'notifications/initialized'},
    {jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'brief',arguments:{query:'FetchResult',symbols:true,limit:1}}},
    {jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'packet',arguments:{query:'FetchResult',symbols:true,profile:'compact',version:1,limit:1}}},
  ];
  const exchange=call(root,['mcp','--packets'],requests.map(r=>JSON.stringify(r)).join('\n')+'\n');
  assert.equal(exchange.code,0,exchange.out);
  const replies=exchange.out.trim().split('\n').map(JSON.parse);
  const result=id=>{
    const reply=replies.find(row=>row.id===id);
    assert.equal(reply.result.isError,false);
    return JSON.parse(reply.result.content[0].text);
  };
  assert.deepEqual(result(2),standard);
  assert.deepEqual(result(3),packet);
  assert.equal(fs.readFileSync(cache,'utf8'),before);assert.equal(fs.statSync(cache).mtimeMs,stamp);
  // The separately imported source does not become a freshness check or a
  // source of automatic updates simply because a query matches a row.
  fs.writeFileSync(source,'');
  assert.deepEqual(lookup('FETCHRESULT'),search);
  assert.equal(fs.readFileSync(cache,'utf8'),before);
  assert.deepEqual(lookup('Unmatched').lookup,empty());
  // Preserve the pre-existing legacy combined federation caller hit set.
  federationRepo(path.join(root,'member'),'Fictional member evidence.');
  federationMembers(root,[['member','member']]);
  const legacy=json(root,['brief','FetchResult','--federate','--symbols','--limit','1']);
  assert.equal(legacy.code,0,legacy.out);
  assert.equal(legacy.data.symbols.length,20);
  assert.equal(legacy.data.symbols[0].name,'A00FetchResult');
  assert(!legacy.data.symbols.some(row=>row.name==='FetchResult'));
  assert(!('symbolLookup' in legacy.data));
  const tied=[
    record('FetchResult','src/canonical.js',2,'function'),
    record('FetchResult','src/canonical.js',2,'class'),
    record('FetchResult','src/alternate.js',1),
    record('fetchresult','src/canonical.js',1),
    record('FetchResultTail','src/alternate.js',2),
    record('EarlierFetchResult','src/alternate.js',3),
  ];
  assert.equal(importRows(tied),tied.length);
  const ranked=lookup('fetchresult');
  assert.deepEqual(ranked.symbols.map(r=>[r.name,r.file,r.line,r.kind]),[
    ['FetchResult','src/alternate.js',1,'function'],
    ['FetchResult','src/canonical.js',2,'class'],
    ['FetchResult','src/canonical.js',2,'function'],
    ['fetchresult','src/canonical.js',1,'function'],
    ['FetchResultTail','src/alternate.js',2,'function'],
    ['EarlierFetchResult','src/alternate.js',3,'function'],
  ]);
  assert.deepEqual(ranked.lookup,{indexState:'present',matchCount:6,limit:20,truncated:false});
  assert.equal(importRows(tied.slice().reverse()),tied.length);
  assert.deepEqual(lookup('fetchresult'),ranked,'input order changed deterministic tied results');
  // Keep the established locale-dependent lowercasing rather than
  // promising full Unicode case folding or cross-locale equivalence.
  const localeRows=['I','İ','i','ı'].map((name,i)=>record(name,'src/alternate.js',i+1));
  assert.equal(importRows(localeRows),4);
  const folded='I'.toLocaleLowerCase(), matches=localeRows.filter(row=>row.name.toLocaleLowerCase().includes(folded));
  const local=lookup('I');
  assert.deepEqual(local.symbols.map(row=>row.name).sort(),matches.map(row=>row.name).sort());
  assert.equal(local.lookup.matchCount,matches.length);
  const firstExact=local.symbols.findIndex(row=>row.name.toLocaleLowerCase()===folded);
  assert.equal(firstExact,0);
  assert.equal(importRows([]),0);
  assert.deepEqual(lookup('FetchResult').lookup,empty());
  assert.deepEqual(lookup('FetchResult').symbols,[]);
});
test('26 opt-in routing explanation distinguishes hidden exact ambiguity without selecting owners',root=>{
  init(root,'--lite');
  function snap(dir=root){
    return fs.readdirSync(dir).sort().flatMap(name=>{
      const file=path.join(dir,name), info=fs.lstatSync(file), row=[path.relative(root,file),info.mode,info.mtimeMs];
      return info.isDirectory()?[row,...snap(file)]:[[...row,info.isSymbolicLink()?fs.readlinkSync(file):fs.readFileSync(file).toString('base64')]];
    });
  }
  const explain=(query)=>{
    const before=snap(), ordinary=json(root,['symbols','search',query]), opt=json(root,['symbols','search',query,'--explain-routing']);
    assert.equal(ordinary.code,0);assert.equal(opt.code,0,opt.out);
    const {routingExplanation,...rest}=opt.data;
    assert.deepEqual(rest,ordinary.data,'default search result changed');
    assert.equal(routingExplanation.ownerResolution,'not-assessed');assert.equal(routingExplanation.sourceFreshness,'not-assessed');
    assert.deepEqual(snap(),before,'explicit search explanation changed project');
    return opt;
  };
  assert.equal(explain('FetchResult').data.routingExplanation.state,'index-missing');
  fs.mkdirSync(path.join(root,'src'));
  fs.writeFileSync(path.join(root,'src/a.js'),'// Fictional declaration');
  fs.writeFileSync(path.join(root,'src/z-hidden.js'),'// Fictional competing declaration');
  page(root,'candidate-a','First candidate.','src/a.js');page(root,'candidate-z','Different candidate.','src/z-hidden.js');
  const source=path.join(root,'tags.jsonl');
  const rows=Array.from({length:20},(_,i)=>({_type:'tag',name:'FetchResult',path:'src/a.js',line:i+1,kind:'function'}));
  function load(records){
    fs.writeFileSync(source,records.map(row=>JSON.stringify(row)).join('\n')+'\n');
    const r=json(root,['symbols','import','--from','tags.jsonl','--format','ctags']);assert.equal(r.code,0,r.out);
  }
  load([...rows,{...rows[0],path:'src/z-hidden.js'}]);
  const before=explain('FETCHRESULT'), ambiguous=before.data.routingExplanation;
  assert.equal(ambiguous.state,'multiple-imported-candidate-paths');
  assert.equal(ambiguous.exactRows,21);assert.equal(ambiguous.exactCandidatePaths,2);assert.equal(ambiguous.omittedExactRows,1);
  assert(before.data.symbols.every(row=>row.file==='src/a.js'));
  assert(!before.out.includes('z-hidden'),'explanation disclosed an omitted location');
  const human=call(root,['symbols','search','FetchResult','--explain-routing']);
  assert.equal(human.code,0);assert(human.out.includes('2 imported candidate path(s)')&&human.out.includes('owner and source freshness not assessed'));
  assert(!human.out.includes('z-hidden'));
  assert.equal(explain('FetchResult Other').data.routingExplanation.state,'single-term-required');
  assert.equal(explain('Fetch').data.routingExplanation.state,'no-exact-match');
  assert.equal(explain('Other').data.routingExplanation.exactRows,0);
  const selected=json(root,['brief','src/z-hidden.js','--limit','1']).data;
  assert.deepEqual(selected.pages.map(p=>p.page),['context/candidate-z.md'],'user-confirmed explicit path cannot route to owner');
  assert(selected.pages[0].verificationRequired,'owner verification was silently upgraded');
  load(rows);
  const unique=explain('FetchResult').data.routingExplanation;
  assert.equal(unique.state,'one-imported-candidate-path');assert.equal(unique.exactRows,20);assert.equal(unique.exactCandidatePaths,1);assert.equal(unique.omittedExactRows,0);
  assert(unique.action.includes('Confirm the candidate file')&&unique.action.includes('ctx brief'));
  // A changed import input alone cannot update the evidence. Only an
  // explicit future import can do so; no hidden writes or runtime discovery.
  fs.writeFileSync(source,'');
  assert.deepEqual(explain('FetchResult').data.routingExplanation,unique);
  const unchanged=snap();
  for(const args of [
    ['symbols','search','FetchResult','--explain-routing=1'],['symbols','search','FetchResult','--explain-routing','--write'],
    ['brief','FetchResult','--symbols','--explain-routing'],
    ['symbols','import','--from','tags.jsonl','--format','ctags','--explain-routing']
  ]) assert.equal(json(root,args).code,1,args.join(' '));
  assert.deepEqual(snap(),unchanged,'invalid opt-in touched project');
});
test('27 deterministic explicit rebuild and readonly stale fallback',root=>{init(root);page(root,'auth','Authentication sessions.');let r=json(root,['search','rebuild']);assert.equal(r.code,0,r.out);const f=path.join(root,'context/.search-index.json');const bytes=fs.readFileSync(f,'utf8');const before=fs.statSync(f).mtimeMs;assert.equal(json(root,['search','Authentication']).data.source,'derived');assert.equal(fs.statSync(f).mtimeMs,before);assert.equal(json(root,['search','rebuild']).data.fingerprint,r.data.fingerprint);assert.equal(fs.readFileSync(f,'utf8'),bytes);page(root,'auth','Authentication changed.');r=json(root,['search','changed']);assert(r.data.source.includes('stale'));assert.equal(fs.readFileSync(f,'utf8'),bytes);});
test('27 incomplete or damaged search cache never hides canonical knowledge', root => {
  init(root, '--lite');
  page(root, 'orchard', 'Receipts use orchard beacons.');
  assert.equal(json(root, ['search', 'rebuild']).code, 0);
  const file = path.join(root, 'context/.search-index.json');
  const original = fs.readFileSync(file, 'utf8');
  const rows = JSON.parse(original);
  const dropped = { ...rows, records: rows.records.filter(r => r.page !== 'context/orchard.md') };
  const mixed = { ...rows, records: rows.records.map(r => r.page === 'context/orchard.md'
    ? { ...r, summary: 'Unrelated cache summary.' } : r) };
  for (const value of [JSON.stringify(dropped), JSON.stringify(mixed), '{"schema":1,', 'null']) {
    fs.writeFileSync(file, value);
    const before = fs.statSync(file).mtimeMs;
    const result = json(root, ['search', 'beacons']);
    assert.equal(result.code, 0, result.out);
    assert.match(result.data.source, /^canonical .*invalid/);
    assert.equal(result.data.results.find(r => r.page === 'context/orchard.md')?.summary, 'Receipts use orchard beacons.');
    assert.equal(fs.readFileSync(file, 'utf8'), value);
    assert.equal(fs.statSync(file).mtimeMs, before);
  }
  // Neither reads nor an explicit rebuild can overwrite an unrecognized cache.
  assert.notEqual(call(root, ['search', 'rebuild']).code, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), 'null');
  fs.writeFileSync(file, original);
  assert.equal(json(root, ['search', 'beacons']).data.source, 'derived');
});
test('28 MCP search stays read-only when a derived cache is truncated', root => {
  init(root, '--lite');
  page(root, 'orchard', 'Receipts use orchard beacons.');
  const file = path.join(root, 'context/.search-index.json');
  fs.writeFileSync(file, '{"schema":1,');
  const before = fs.statSync(file).mtimeMs;
  const requests = [
    {jsonrpc:'2.0', id:1, method:'initialize', params:{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'test',version:'1'}}},
    {jsonrpc:'2.0', method:'notifications/initialized'},
    {jsonrpc:'2.0', id:2, method:'tools/call', params:{name:'search',arguments:{query:'beacons'}}},
  ];
  const response = call(root, ['mcp'], requests.map(r => JSON.stringify(r)).join('\n') + '\n');
  assert.equal(response.code, 0, response.out);
  const reply = response.out.trim().split('\n').map(s => JSON.parse(s)).find(r => r.id === 2);
  assert.equal(reply.result.isError, false);
  const result = JSON.parse(reply.result.content[0].text);
  assert(result.results.some(r => r.page === 'context/orchard.md'));
  assert.match(result.source, /^canonical .*invalid/);
  assert.equal(fs.readFileSync(file, 'utf8'), '{"schema":1,');
  assert.equal(fs.statSync(file).mtimeMs, before);
});
test('27 hierarchy only write commands and manual routes preserved',root=>{init(root,'--lite');for(let n=0;n<151;n++)page(root,'module-'+n,'Owned module '+n+'.');const idx=path.join(root,'context/index.md');fs.appendFileSync(idx,'\nManual routing stays here.\n');assert.equal(json(root,['search','Owned']).code,0);assert(!fs.existsSync(path.join(root,'context/.search-index.json')));const p=path.join(root,'context/module-0.md');const bytes=fs.readFileSync(p,'utf8');const pageCount=json(root,['facts']).data.facts.pages.value;assert.equal(call(root,['index']).code,0);assert.equal(json(root,['facts']).data.facts.pages.value,pageCount,'derived catalogs must not increase canonical page count');const lint=json(root,['lint']);assert(!lint.data.errors.some(e=>e.includes('context/.indexes/')),lint.out);assert(fs.readFileSync(idx,'utf8').includes('Manual routing stays here'));assert(fs.readFileSync(idx,'utf8').includes('hierarchical'));assert.equal(fs.readFileSync(p,'utf8'),bytes);assert(fs.existsSync(path.join(root,'context/.indexes/module.md')));});
test('28 MCP initialize list call and strict stdout',root=>{init(root);page(root,'auth','Authentication.');const requests=[{jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'test',version:'1'}}},{jsonrpc:'2.0',method:'notifications/initialized'},{jsonrpc:'2.0',id:2,method:'tools/list'},{jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'search',arguments:{query:'Authentication'}}}];const r=call(root,['mcp'],requests.map(x=>JSON.stringify(x)).join('\n')+'\n');assert.equal(r.code,0,r.out);const lines=r.out.trim().split('\n').map(JSON.parse);assert.equal(lines.length,3);assert(lines[1].result.tools.every(t=>t.annotations.readOnlyHint));assert.equal(lines[2].result.isError,false);assert(JSON.parse(lines[2].result.content[0].text).results.some(p=>p.page==='context/auth.md'));assert(!fs.existsSync(path.join(root,'context/.search-index.json')));});
test('28 MCP rejects arbitrary tools args and malformed input',root=>{init(root);const req=[{jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-03-26'}},{jsonrpc:'2.0',method:'notifications/initialized'},{jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'shell',arguments:{command:'echo unsafe'}}},{jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'facts',arguments:{write:true}}}];const r=call(root,['mcp'],req.map(x=>JSON.stringify(x)).join('\n')+'\nnot json\n');const lines=r.out.trim().split('\n').map(JSON.parse);assert.equal(lines[1].result.isError,true);assert.equal(lines[2].result.isError,true);assert.equal(lines[3].error.code,-32700);assert(!fs.existsSync(path.join(root,'context/facts.md')));});
function teamFixture(root){const data={schema:1,agents:{alice:{cursor:'context/agents/alice/MEMORY.md'},bob:{cursor:'context/agents/bob/MEMORY.md'}},ownership:[{glob:'src/**',owner:'alice'}]};fs.writeFileSync(path.join(root,'context/team.json'),JSON.stringify(data));return data;}
test('29 agent cursors independent default unchanged and ownership ambiguity',root=>{init(root);let data=teamFixture(root);const shared=fs.readFileSync(path.join(root,'memory.md'),'utf8');assert.equal(call(root,['cursor','--agent','alice','--write','-m','Alice next step']).code,0);assert.equal(call(root,['cursor','--agent','bob','--write','-m','Bob next step']).code,0);assert.equal(fs.readFileSync(path.join(root,'memory.md'),'utf8'),shared);assert.equal(json(root,['status','--agent','alice']).data.resumeCursor.path,'context/agents/alice/MEMORY.md');assert.equal(json(root,['status']).data.resumeCursor.path,'memory.md');assert.equal(json(root,['team','src/a.ts']).data.routes[0].owner,'alice');data.ownership.push({glob:'src/**',owner:'bob'});fs.writeFileSync(path.join(root,'context/team.json'),JSON.stringify(data));assert.notEqual(json(root,['team','src/a.ts']).code,0);assert.notEqual(call(root,['cursor','--agent','../bad','--write','-m','bad']).code,0);assert.notEqual(call(root,['task','start','1','--agent','alice']).code,0);assert.notEqual(call(root,['facts','--agent','alice','--write']).code,0,'scoped facts must not write shared facts');assert(!fs.existsSync(path.join(root,'context/facts.md')));assert.notEqual(call(root,['search','rebuild','--agent','alice']).code,0,'scoped search must not rebuild shared indexes');assert(!fs.existsSync(path.join(root,'context/.search-index.json')));});
test('29 explicit federation allowlist readonly and no arbitrary roots',root=>{init(root);const other=path.join(root,'sibling');fs.mkdirSync(other);init(other);page(other,'external','Federated architecture contract.');let data=teamFixture(root);assert.notEqual(call(root,['search','Federated','--federate']).code,0);data.federation={enabled:true,roots:[{id:'sibling',path:'sibling'}]};fs.writeFileSync(path.join(root,'context/team.json'),JSON.stringify(data));const r=json(root,['search','Federated','--federate']);assert.equal(r.code,0,r.out);assert.equal(r.data.federation[0].repository,'sibling');assert(r.data.federation[0].result.results.some(x=>x.page==='context/external.md'));assert(!fs.existsSync(path.join(other,'context/.search-index.json')));assert.notEqual(call(root,['search','rebuild','--federate']).code,0);});
function federationMembers(root, declarations) {
  const data = teamFixture(root);
  data.federation = {enabled:true, roots:declarations.map(([id,local])=>({id,path:local}))};
  fs.writeFileSync(path.join(root,'context/team.json'), JSON.stringify(data));
}
function federationRepo(root, marker) {
  fs.mkdirSync(root,{recursive:true}); init(root,'--lite');
  page(root,'shared-contract',marker);
  for (const args of [['init','-q'],['config','user.email','fixture@example.invalid'],['config','user.name','Federation Fixture'],['add','--all'],['commit','-qm','Synthetic wiki']]) execFileSync('git',args,{cwd:root,stdio:'ignore'});
}
function assertNoFederationWrites(root) {
  assert(!fs.existsSync(path.join(root,'context/.search-index.json')));
  assert(!fs.existsSync(path.join(root,'context/.indexes')));
  assert.equal(execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}),'');
}
test('29 federation status: portable siblings, monorepo members, deterministic snapshot and no writes', root=>{
  const caller = path.join(root,'work','app'), child=path.join(caller,'packages','ui'), sibling=path.join(root,'shared');
  fs.mkdirSync(caller,{recursive:true});init(caller,'--lite');
  federationRepo(child,'FederationMarker UI contract.');federationRepo(sibling,'FederationMarker API contract.');
  federationMembers(caller,[['ui','packages/ui'],['api','../../shared']]);
  const a=json(caller,['federation','status']);assert.equal(a.code,0,a.out);assert.equal(a.data.ok,true);
  assert.deepEqual(a.data.members.map(x=>[x.repository,x.declaredPath,x.state,x.freshness]),[['ui','packages/ui','ready','unknown'],['api','../../shared','ready','unknown']]);
  for (const m of a.data.members) { assert.match(m.revision,/^sha256:[a-f0-9]{64}$/);assert(m.canonicalPages>0&&m.snapshotBytes>0); }
  assert(!a.out.includes('FederationMarker'));assert(!a.out.includes(root));
  assert.deepEqual(json(caller,['federation','status']).data,a.data);
  const result=json(caller,['search','FederationMarker','--federate']);assert.equal(result.code,0,result.out);
  assert.deepEqual(result.data.federation.map(r=>r.result.results.find(p=>p.page==='context/shared-contract.md')?.page),['context/shared-contract.md','context/shared-contract.md']);
  const human=call(caller,['search','FederationMarker','--federate']);assert.match(human.out,/ui:context\/shared-contract\.md/);assert.match(human.out,/api:context\/shared-contract\.md/);
  assertNoFederationWrites(child);assertNoFederationWrites(sibling);
  fs.writeFileSync(path.join(child,'source.ts'),'export const changed = true;\n');
  fs.writeFileSync(path.join(child,'memory.md'),'Foreign cursor edit.\n');
  const sourceOnly=json(caller,['federation','status']);assert.equal(sourceOnly.data.members[0].revision,a.data.members[0].revision);assert.equal(sourceOnly.data.members[0].freshness,'unknown');
  page(child,'shared-contract','FederationMarker revised UI contract.');
  const changed=json(caller,['federation','status']);assert.notEqual(changed.data.members[0].revision,a.data.members[0].revision);assert.equal(changed.data.members[1].revision,a.data.members[1].revision);
  assert.notEqual(call(caller,['federation','status','--write']).code,0);
});
test('29 federation status: unavailable members, duplicates, overlap, and ambiguous portable paths', root=>{
  init(root,'--lite');const good=path.join(root,'member');federationRepo(good,'ReadyMarker contract.');
  federationMembers(root,[['good','member'],['missing','missing-member']]);
  let r=json(root,['federation','status']);assert.notEqual(r.code,0);assert.deepEqual(r.data.members.map(x=>x.state),['ready','unavailable']);
  const partial=json(root,['search','ReadyMarker','--federate']);assert.equal(partial.code,0);assert.equal(partial.data.ok,false);assert.equal(partial.data.federation[0].result.results[0].page,'context/shared-contract.md');assert.equal(partial.data.federation[1].state,'unavailable');
  federationMembers(root,[['a','member'],['b','member']]);r=json(root,['federation','status']);assert.deepEqual(r.data.members.map(x=>x.state),['duplicate','duplicate']);
  federationMembers(root,[['a','member'],['a','elsewhere']]);r=json(root,['federation','status']);assert.deepEqual(r.data.members.map(x=>x.state),['duplicate','duplicate']);
  federationMembers(root,[['parent','member'],['child','member/sub']]);r=json(root,['federation','status']);assert.deepEqual(r.data.members.map(x=>x.state),['overlap','overlap']);
  const unsafe=['.','..','./member','member/../escape','member//child','C:/private','//server/share','member\\child','.env','NUL'];
  federationMembers(root,unsafe.map((local,i)=>['test'+i,local]));r=json(root,['federation','status']);assert.notEqual(r.code,0);assert(r.data.members.every(x=>x.state==='unsafe'&&x.declaredPath===null));
  federationMembers(root,[['good','member'],['ancestor','../'+path.basename(root)]]);r=json(root,['federation','status']);assert(r.data.members.every(x=>x.state==='overlap'||x.state==='duplicate'));
  assertNoFederationWrites(good);
});
test('29 federation status: symlink/junction, hardlink, raw and arbitrary orientation fail closed', root=>{
  init(root,'--lite');const member=path.join(root,'member'), outside=path.join(root,'elsewhere');federationRepo(member,'SafeMarker.');federationRepo(outside,'OutsideMarker.');
  federationMembers(root,[['m','member']]);
  const cfg=path.join(member,'context/.ctx.json'), orig=JSON.parse(fs.readFileSync(cfg,'utf8'));
  const hidden=path.join(outside,'context/shared-contract.md'), unsafe=path.join(member,'context/linked.md');
  const checkUnsafe=()=>{const r=json(root,['federation','status']);assert.notEqual(r.code,0);assert.equal(r.data.members[0].state,'unsafe',r.out);assert(!r.out.includes('OutsideMarker'));const q=json(root,['search','OutsideMarker','--federate']);assert(!q.out.includes('OutsideMarker'));assert.equal(q.data.federation[0].ok,false);};
  const alias=path.join(root,'aliased-member');
  fs.symlinkSync(member,alias,process.platform==='win32'?'junction':'dir');
  federationMembers(root,[['m','aliased-member']]);checkUnsafe();fs.rmSync(alias,{force:true});
  federationMembers(root,[['m','member']]);
  let madeLink=false;
  try {fs.symlinkSync(hidden,unsafe,'file');madeLink=true;}catch(e){if(process.platform!=='win32'||!['EPERM','EACCES'].includes(e.code))throw e;console.log('  Windows file symlink privilege unavailable; junction and hardlink still exercised');}
  if(madeLink){checkUnsafe();fs.unlinkSync(unsafe);}
  fs.linkSync(hidden,unsafe);checkUnsafe();fs.unlinkSync(unsafe);
  fs.writeFileSync(path.join(member,'raw-source.txt'),'OutsideMarker');
  fs.writeFileSync(cfg,JSON.stringify({...orig,alwaysRead:['context/index.md','raw-source.txt']}));checkUnsafe();
  fs.mkdirSync(path.join(member,'context/agents/other'),{recursive:true});fs.writeFileSync(path.join(member,'context/agents/other/MEMORY.md'),'OutsideMarker');
  fs.writeFileSync(cfg,JSON.stringify({...orig,alwaysRead:['context/index.md','context/agents/other/MEMORY.md']}));checkUnsafe();
  fs.rmSync(path.join(member,'context/agents/other'),{recursive:true,force:true});
  fs.mkdirSync(path.join(member,'context/raw'),{recursive:true});page(member,'raw/private','OutsideMarker');
  fs.writeFileSync(cfg,JSON.stringify({...orig,pageExcludes:[]}));checkUnsafe();
  fs.writeFileSync(cfg,JSON.stringify(orig));
  fs.mkdirSync(path.join(member,'context/quarantine'),{recursive:true});
  page(member,'quarantine/private','OutsideMarker');checkUnsafe();
  fs.rmSync(path.join(member,'context/quarantine'),{recursive:true,force:true});
  const safe=json(root,['federation','status']);assert.equal(safe.code,0,safe.out);assert(!safe.out.includes('OutsideMarker'));
  const hit=json(root,['search','OutsideMarker','--federate']);assert.equal(hit.data.federation[0].result.results.length,0);
  // A foreign member's own manifest is not recursively followed.
  federationMembers(member,[['foreign','../elsewhere']]);
  const nested=json(root,['search','OutsideMarker','--federate']);assert.equal(nested.data.federation.length,1);assert.equal(nested.data.federation[0].result.results.length,0);assert(!nested.data.federation[0].result.federation);
});
test('29 federation member queries are projected wiki evidence, never foreign raw cursor index or source history', root=>{
  init(root,'--lite');const member=path.join(root,'member');federationRepo(member,'MemberEvidence receipt contract.');federationMembers(root,[['m','member']]);
  const raw=path.join(member,'context','raw','synthetic.txt');fs.mkdirSync(path.dirname(raw),{recursive:true});fs.writeFileSync(raw,'Synthetic raw sentinel: do not import this material.\n');
  const wiki=path.join(member,'context/shared-contract.md');fs.writeFileSync(wiki,fs.readFileSync(wiki,'utf8').replace('status: active','status: stale\nraw: context/raw/synthetic.txt').replace(/^title: .+$/m,'title: MemberEvidence '+ 'T'.repeat(250)).replace(/^summary: .+$/m,'summary: MemberEvidence '+ 'S'.repeat(550)).replace('## TL;DR','## TL;DR\n\nForeignBodySentinel'));
  fs.writeFileSync(path.join(member,'memory.md'),'ForeignCursorSentinel\n');
  fs.writeFileSync(path.join(member,'context/.search-index.json'),'ForeignCacheSentinel');
  fs.writeFileSync(path.join(member,'private-source.ts'),'ForeignSourceSentinel');
  fs.writeFileSync(path.join(member,'context/ctx.mjs'),"throw new Error('ForeignExecutableSentinel');\n");
  const cfg=path.join(member,'context/.ctx.json'), original=JSON.parse(fs.readFileSync(cfg,'utf8'));
  fs.writeFileSync(cfg,JSON.stringify({...original,briefProfile:'guided',maxDerivedBytes:'untrusted setting'}));
  // Instrument this disposable fixture only: fail and record attempts to read
  // raw/cursor/cache/source or run Git in the member. Both the source CLI and
  // its trusted child inherit the test-only Node import; no product hook.
  const instrumentation=path.join(root,'no-member-private-read.mjs'), signal=path.join(root,'forbidden-read.txt');
  fs.writeFileSync(instrumentation,`import fs from 'node:fs';import cp from 'node:child_process';import path from 'node:path';import {syncBuiltinESMExports} from 'node:module';
const member=${JSON.stringify(fs.realpathSync(member))}, signal=${JSON.stringify(signal)};const append=fs.appendFileSync.bind(fs);
const matches=(p)=>{if(typeof p!=='string')return false;const r=path.relative(member,path.resolve(p)).split(path.sep).join('/');return r==='memory.md'||r==='context/.search-index.json'||r==='private-source.ts'||r.startsWith('context/raw/')||r==='context/.ctx.json'&&fs.statSync(p).nlink>1;};
for(const key of ['readFileSync','openSync']){const original=fs[key];fs[key]=function(p,...args){if(matches(p)){append(signal,key+'\\n');throw new Error('synthetic private-read denied');}return original.call(this,p,...args);};}
const old=cp.execFileSync;cp.execFileSync=function(bin,args,opts){if(bin==='git'&&opts?.cwd&&path.relative(member,path.resolve(opts.cwd))===''){append(signal,'git\\n');throw new Error('synthetic member-Git denied');}return old.call(this,bin,args,opts);};syncBuiltinESMExports();\n`);
  const old=process.env.NODE_OPTIONS;process.env.NODE_OPTIONS=[old,`--import=${pathToFileURL(instrumentation).href}`].filter(Boolean).join(' ');
  try {
    const stat=json(root,['federation','status']);assert.equal(stat.code,0,stat.out);
    const brief=json(root,['brief','MemberEvidence','--federate']);assert.equal(brief.code,0,brief.out);
    assert.equal(brief.data.federation[0].state,'ready',brief.out);assert.equal(brief.data.federation[0].freshness,'declared-stale');assert.equal(brief.data.federation[0].result.authority,'untrusted-member-wiki');
    const row=brief.data.federation[0].result.pages.find(p=>p.page==='context/shared-contract.md');assert(row);assert(row.verificationRequired&&row.declaredStale);assert(row.truncated&&row.title.length===240&&row.summary.length===512);assert(!('tldr'in row)&&!('changedSources'in row)&&!('provenance'in row));assert(!('resumeCursor'in brief.data.federation[0].result)&&!('alwaysRead'in brief.data.federation[0].result)&&!('profile'in brief.data.federation[0].result)&&!('handoff'in brief.data.federation[0].result));
    const search=json(root,['search','MemberEvidence','--federate']);assert.equal(search.code,0,search.out);assert.equal(search.data.federation[0].result.authority,'untrusted-member-wiki');assert(search.data.federation[0].result.results.some(p=>p.page==='context/shared-contract.md'&&p.verificationRequired));
    const shared=json(root,['federation','brief','MemberEvidence','--budget','100000']);assert.equal(shared.code,0,shared.out);assert(shared.data.selection.rows.some(p=>p.scope==='m'&&p.selected&&p.evidence.verificationRequired));
    for(const output of [stat.out,brief.out,search.out,shared.out])for(const sentinel of ['ForeignBodySentinel','ForeignCursorSentinel','ForeignCacheSentinel','ForeignSourceSentinel','ForeignExecutableSentinel','context/raw/synthetic.txt'])assert(!output.includes(sentinel),sentinel);
    const direct=json(member,['brief','MemberEvidence','--federation-member','--limit','5'],src);
    assert.equal(direct.code,0,direct.out);assert(!('profile' in direct.data)&&!('handoff' in direct.data));
    fs.unlinkSync(cfg);fs.linkSync(raw,cfg);
    const denied=json(member,['search','MemberEvidence','--federation-member','--limit','5'],src);
    assert.notEqual(denied.code,0,denied.out);assert(!denied.out.includes('Synthetic raw sentinel'));
    fs.unlinkSync(cfg);fs.writeFileSync(cfg,JSON.stringify(original));
    assert(!fs.existsSync(signal),'foreign raw/cursor/cache/source/Git or aliased config access occurred');
    assert.notEqual(call(root,['brief','MemberEvidence','--federation-member','--federate','--json','--limit','5']).code,0);
    assert.notEqual(call(root,['search','rebuild','--federation-member','--json','--limit','5']).code,0);
  }finally{if(old===undefined)delete process.env.NODE_OPTIONS;else process.env.NODE_OPTIONS=old;}
});
test('29 federation status: bounded wiki file/pages and metadata-only response', root=>{
  init(root,'--lite');const member=path.join(root,'member');federationRepo(member,'BoundMarker.');federationMembers(root,[['m','member']]);
  const huge=path.join(member,'context/huge.md');fs.writeFileSync(huge,Buffer.alloc(512*1024+1,65));
  let r=json(root,['federation','status']);assert.notEqual(r.code,0);assert.equal(r.data.members[0].state,'limit');assert(r.out.length<4000);
  fs.unlinkSync(huge);
  for(let i=0;i<513;i++)page(member,'bounded-'+i,'BoundMarker.');
  r=json(root,['federation','status']);assert.notEqual(r.code,0);assert.equal(r.data.members[0].state,'limit');assert(r.out.length<4000);
  const q=json(root,['search','BoundMarker','--federate']);assert.equal(q.data.federation[0].state,'limit');assert(!q.data.federation[0].result);assert(!fs.existsSync(path.join(member,'context/.search-index.json')));
});
test('27 large readonly variants never rebuild derived indexes',root=>{
  init(root);
  for(let n=0;n<151;n++)page(root,'readonly-module-'+n,'Owned readonly module '+n+'.');
  for(const args of [['init','-q'],['config','user.email','test@example.invalid'],['config','user.name','Context Test'],['add','--all'],['commit','-qm','Readonly fixture']])execFileSync('git',args,{cwd:root,stdio:'ignore'});
  const before=fs.readFileSync(path.join(root,'context/index.md'),'utf8');
  for(const args of [['capture','digest'],['archive','--dry-run'],['log','--tail','3'],['task','list']]){
    const r=call(root,args);
    assert.equal(r.code,0,args.join(' ')+': '+r.out);
    assert(!fs.existsSync(path.join(root,'context/.search-index.json')),args.join(' ')+' must not write derived search');
    assert(!fs.existsSync(path.join(root,'context/.indexes')),args.join(' ')+' must not write hierarchical catalogs');
    assert.equal(fs.readFileSync(path.join(root,'context/index.md'),'utf8'),before,args.join(' ')+' must not refresh routing');
  }
});
test('storage exact per-category logical bytes; opt-in delegated, no writes or content', root => {
  init(root, '--lite');
  const baseline = json(root, ['storage']);
  assert.equal(baseline.code, 0, baseline.out);
  assert.equal(baseline.data.categories.runtime.bytes, fs.statSync(path.join(root, 'context/ctx.mjs')).size);
  const additions = [
    ['context/storage-page.md', 'canonical', 'owned é'],
    ['context/raw/source.txt', 'raw', 'raw snapshot'],
    ['context/archive/old.txt', 'archive', 'old record'],
    ['context/inbox/digest.json', 'captures', 'capture'],
    ['context/quarantine/ack.json', 'captures', 'ack'],
    ['context/screenshots/fixture.bin', 'artifacts', 'image bytes'],
    ['context/.indexes/user-owned.bin', 'derived', 'retained'],
    ['.agents/rules/storage-rule.md', 'canonical', 'local rule'],
    ['graphify-out/fixture.csv', 'delegated', 'node,edge\n'],
    ['src/not-managed.ts', null, 'arbitrary repository source'],
  ];
  const expected = structuredClone(baseline.data.categories);
  for (const [file, category, content] of additions) {
    const abs = path.join(root, file);
    fs.mkdirSync(path.dirname(abs), {recursive: true});
    fs.writeFileSync(abs, content);
    if (category && category !== 'delegated') {
      expected[category].bytes += Buffer.byteLength(content);
      expected[category].files++;
    }
  }
  const snapshot = additions.map(([file]) => {
    const abs = path.join(root, file);
    return [file, fs.readFileSync(abs, 'utf8'), fs.statSync(abs).mtimeMs];
  });
  const result = json(root, ['storage']);
  assert.equal(result.code, 0, result.out);
  assert.deepEqual(result.data.categories, expected);
  assert.equal(result.data.total.bytes, Object.values(expected).reduce((n, row) => n + row.bytes, 0));
  assert.equal(result.data.total.files, Object.values(expected).reduce((n, row) => n + row.files, 0));
  assert.equal(result.data.scope.delegatedGraphify, false);
  assert.equal(result.data.scope.repositorySource, false);
  assert.equal(result.data.derived.freshness, 'notChecked');
  assert(!result.out.includes('raw snapshot') && !result.out.includes('fixture.csv'));
  const delegated = json(root, ['storage', '--include-delegated']);
  assert.equal(delegated.code, 0, delegated.out);
  assert.deepEqual(delegated.data.categories.delegated, {files: 1, bytes: Buffer.byteLength('node,edge\n')});
  assert.equal(delegated.data.total.bytes, result.data.total.bytes + Buffer.byteLength('node,edge\n'));
  assert.deepEqual(additions.map(([file]) => {
    const abs = path.join(root, file);
    return [file, fs.readFileSync(abs, 'utf8'), fs.statSync(abs).mtimeMs];
  }), snapshot);
  assert.equal(call(root, ['storage', '--write']).code, 1);
  assert(!fs.existsSync(path.join(root, 'context/.search-index.json')));
});
test('storage refuses aliases, secret paths, wrong artifact types and depth without revealing names', root => {
  init(root, '--lite');
  const raw = path.join(root, 'context/raw');
  fs.mkdirSync(raw, {recursive: true});
  fs.writeFileSync(path.join(root, 'outside-fixture.txt'), 'not in managed storage');
  fs.mkdirSync(path.join(root,'outside-fixture-dir'));
  fs.symlinkSync(path.join(root,'outside-fixture-dir'),path.join(raw,'alias-fixture'),process.platform==='win32'?'junction':'dir');
  fs.writeFileSync(path.join(raw, '.env.fixture'), 'do not inspect this');
  fs.mkdirSync(path.join(root, 'context/.search-index.json'));
  let deep = raw;
  for (let i = 0; i < 34; i++) { deep = path.join(deep, 'd'); fs.mkdirSync(deep); }
  fs.writeFileSync(path.join(deep, 'leaf.txt'), 'not examined');
  const report = json(root, ['storage']);
  assert.notEqual(report.code, 0);
  assert.equal(report.data.complete, false);
  assert.equal(report.data.lowerBound, true);
  assert.equal(report.data.derived.status, 'unknown');
  for (const reason of ['symlink', 'unsafePath', 'depthLimit', 'nonRegular']) assert(report.data.issues[reason] > 0, report.out);
  assert(!report.out.includes('outside-fixture') && !report.out.includes('.env.fixture') && !report.out.includes('not examined'));
  assert(fs.lstatSync(path.join(raw, 'alias-fixture')).isSymbolicLink());
  const unreadable = path.join(raw, 'unreadable-fixture');
  fs.writeFileSync(unreadable, 'permission-bound fixture', {mode: 0o000});
  try {
    let denied = false;
    try { fs.accessSync(unreadable, fs.constants.R_OK); } catch { denied = true; }
    if (denied) {
      const partial = json(root, ['storage']);
      assert.equal(partial.data.complete, false);
      assert(partial.data.issues.unreadable > 0, partial.out);
    }
  } finally { fs.chmodSync(unreadable, 0o600); }
  const alias = path.join(root, 'aliased-root');
  fs.symlinkSync(root, alias, process.platform==='win32'?'junction':'dir');
  const aliased = json(alias, ['storage']);
  assert.notEqual(aliased.code, 0);
  assert.match(aliased.data.error, /unsafeRoot/);
});
test('storage bounded directory traversal reports an explicit lower bound', root => {
  fs.mkdirSync(path.join(root, 'context/raw'), {recursive: true});
  const raw = path.join(root, 'context/raw');
  for (let i = 0; i < 20001; i++) fs.writeFileSync(path.join(raw, 'entry-' + i), '');
  const result = json(root, ['storage']);
  assert.notEqual(result.code, 0);
  assert.equal(result.data.complete, false);
  assert.equal(result.data.lowerBound, true);
  assert.equal(result.data.entriesExamined, result.data.limits.directoryEntries);
  assert(result.data.issues.entryLimit > 0);
  assert.equal(result.data.categories.raw.files, 0, 'do not report a nondeterministic prefix of an overflowing directory');
});
test('storage compact schema2 drops source bodies, legacy schema1 reads intact and scoring matches', root => {
  fs.mkdirSync(path.join(root, 'context'));
  const body = '\n# Alpha\n\nneedle ' + 'reusable-detail '.repeat(580) + '\n';
  const text = '---\ntitle: Alpha\ntype: module\nstatus: active\nsummary: Small summary.\ncovers: [src/**]\n---\n' + body;
  const pageFile = path.join(root, 'context/alpha.md');
  fs.writeFileSync(pageFile, text);
  const sha = (value) => createHash('sha256').update(value).digest('hex');
  const row = {page:'context/alpha.md', title:'Alpha', type:'module', summary:'Small summary.', status:'active', covers:['src/**'], fingerprint:sha(text), text:body.slice(0,12000)};
  const legacy = {schema:1, fingerprint:sha(row.page + ':' + row.fingerprint), records:[row], groups:[]};
  const old = JSON.stringify(legacy, null, 2) + '\n';
  const file = path.join(root, 'context/.search-index.json');
  fs.writeFileSync(file, old);
  const mtime = fs.statSync(file).mtimeMs;
  const before = json(root, ['search', 'needle']);
  assert.equal(before.code, 0, before.out);
  assert.equal(before.data.source, 'derived');
  assert.equal(before.data.scoringSource, 'canonical');
  assert.equal(fs.readFileSync(file, 'utf8'), old);
  assert.equal(fs.statSync(file).mtimeMs, mtime);
  const rebuilt = json(root, ['search', 'rebuild']);
  assert.equal(rebuilt.code, 0, rebuilt.out);
  const compact = fs.readFileSync(file, 'utf8'), cache = JSON.parse(compact);
  assert.equal(cache.schema, 2);
  assert.deepEqual(cache.records, [{page:row.page,fingerprint:row.fingerprint}]);
  assert(!compact.includes('reusable-detail') && !compact.includes('Small summary.'));
  assert(Buffer.byteLength(compact) < Buffer.byteLength(old) / 10);
  assert.deepEqual(json(root, ['search', 'needle']).data.results, before.data.results);
  assert.equal(json(root, ['search', 'needle']).data.source, 'derived');
  assert.equal(fs.readFileSync(pageFile, 'utf8'), text);
  const measured = json(root, ['storage']);
  assert.equal(measured.code, 0, measured.out);
  assert.equal(measured.data.categories.derived.bytes, rebuilt.data.storage.projectedBytes);
  console.log('  legacy cache ' + Buffer.byteLength(old) + ' bytes; compact cache ' + Buffer.byteLength(compact) + ' bytes; fused derived ' + measured.data.categories.derived.bytes + ' bytes');
});
test('storage fused cap rejects all planned writes, preserves retained user files and authored pages', root => {
  init(root, '--lite');
  page(root, 'storage-example', 'Budgeted search.');
  const cfgPath = path.join(root, 'context/.ctx.json');
  const config = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  config.maxDerivedBytes = 1024;
  fs.writeFileSync(cfgPath, JSON.stringify(config));
  fs.mkdirSync(path.join(root, 'context/.indexes'));
  const retained = path.join(root, 'context/.indexes/retained.bin');
  fs.writeFileSync(retained, Buffer.alloc(990, 7));
  const canonical = path.join(root, 'context/storage-example.md');
  const before = fs.readFileSync(canonical, 'utf8');
  const rejected = json(root, ['search', 'rebuild']);
  assert.notEqual(rejected.code, 0, rejected.out);
  assert.match(rejected.data.error, /budget exceeded/);
  assert.equal(fs.existsSync(path.join(root, 'context/.search-index.json')), false);
  assert.deepEqual(fs.readdirSync(path.join(root, 'context/.indexes')), ['retained.bin']);
  fs.writeFileSync(path.join(root, 'tags.jsonl'), JSON.stringify({_type:'tag',name:'Needle',path:'src/example.ts',line:1,kind:'function'})+'\n');
  const symbols = json(root, ['symbols', 'import', '--from', 'tags.jsonl', '--format', 'ctags']);
  assert.notEqual(symbols.code, 0, symbols.out);
  assert.match(symbols.data.error, /budget exceeded/);
  assert.equal(fs.existsSync(path.join(root, 'context/.symbols.json')), false);
  assert.equal(fs.readFileSync(canonical, 'utf8'), before);
  assert.deepEqual(fs.readFileSync(retained), Buffer.alloc(990, 7));
  const storage = json(root, ['storage']);
  assert.equal(storage.data.derived.status, 'within');
  assert.equal(storage.data.categories.derived.bytes, 990);
  assert(json(root, ['search', 'Budgeted']).data.results.some(r => r.page === 'context/storage-example.md'));
});
test('storage over-budget legacy cache is not read or removed; invalid config refuses writes', root => {
  fs.mkdirSync(path.join(root, 'context'));
  page(root, 'large-cache', 'Canonical needle.');
  const file = path.join(root, 'context/.search-index.json');
  fs.writeFileSync(file, 'placeholder');
  fs.truncateSync(file, 4194305);
  const before = fs.statSync(file);
  const storage = json(root, ['storage']);
  assert.notEqual(storage.code, 0);
  assert.equal(storage.data.complete, true);
  assert.equal(storage.data.derived.status, 'exceeded');
  assert.equal(storage.data.derived.oversizedFiles, 1);
  assert.equal(storage.data.categories.derived.bytes, 4194305);
  const search = json(root, ['search', 'needle']);
  assert.equal(search.code, 0, search.out);
  assert.match(search.data.source, /exceeds storage budget/);
  assert(search.data.results.some(r => r.page === 'context/large-cache.md'));
  assert.equal(fs.statSync(file).mtimeMs, before.mtimeMs);
  assert.equal(fs.statSync(file).size, before.size);
  assert.notEqual(call(root, ['search', 'rebuild']).code, 0);
  fs.writeFileSync(path.join(root, 'context/.ctx.json'), '{"maxDerivedBytes":4194305}');
  assert.notEqual(json(root, ['storage']).code, 0);
  assert.notEqual(call(root, ['search', 'rebuild']).code, 0);
  assert.equal(fs.statSync(file).size, before.size);
});
test('storage disabled derived budget keeps automatic writes and bounded catalog usable', root => {
  init(root, '--lite');
  const config = path.join(root, 'context/.ctx.json');
  const data = JSON.parse(fs.readFileSync(config, 'utf8'));
  data.maxDerivedBytes = 0;
  fs.writeFileSync(config, JSON.stringify(data));
  for (let n = 0; n < 151; n++) page(root, 'budget-module-' + n, 'Owned budget module ' + n + '. ' + 'Fictional evidence. '.repeat(10), 'src/budget-module-' + n + '.js');
  const index = path.join(root, 'context/index.md');
  fs.appendFileSync(index, '\nManual storage routing remains.\n');
  const result = call(root, ['index']);
  assert.equal(result.code, 0, result.out);
  const text = fs.readFileSync(index, 'utf8');
  assert(text.includes('Manual storage routing remains.') && text.includes('Full flat catalog omitted'));
  assert(!text.includes('budget-module-150.md') && text.includes('ctx search <query>') && text.includes('ctx brief <task>'));
  const block = text.match(/<!-- ctx:index:start -->[\s\S]*?<!-- ctx:index:end -->/)[0];
  assert(Buffer.byteLength(block) <= 24000);
  const route = json(root, ['brief', 'src/budget-module-150.js', '--profile', 'compact', '--limit', '1', '--budget', '6000']);
  assert.equal(route.data.budgetExceeded, false);
  assert(route.data.pages.some(p => p.page === 'context/budget-module-150.md'));
  assert(!fs.existsSync(path.join(root, 'context/.search-index.json')));
  assert(!fs.existsSync(path.join(root, 'context/.indexes')));
  assert.equal(call(root, ['log', 'fix', 'An authored log with disabled derived storage', '-m', 'synthetic note']).code, 0);
  assert(!fs.existsSync(path.join(root, 'context/.search-index.json')));
  assert(json(root, ['search', 'Owned budget module 150']).data.results.some(r => r.page === 'context/budget-module-150.md'));
  assert.equal(json(root, ['storage']).data.derived.status, 'within');
});

test('storage ordinary small generated catalog keeps exact flat bytes', root => {
  const ctx = path.join(root, 'context'); fs.mkdirSync(ctx);
  const index = path.join(ctx, 'index.md'), start = '<!-- ctx:index:start -->', end = '<!-- ctx:index:end -->';
  const date = new Date(), day = `${String(date.getFullYear()).padStart(4,'0')}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const header = '---\ntitle: Synthetic router\ntype: overview\nstatus: active\nsummary: Fictional router\nupdated: '+day+'\n---\n# Router\nManual before.\n';
  const trailing = '\nManual after.\n';
  fs.writeFileSync(index, header+start+'\n'+end+trailing);
  fs.writeFileSync(path.join(root,'memory.md'),'# Synthetic memory\n');
  fs.writeFileSync(path.join(ctx,'.ctx.json'),JSON.stringify({alwaysRead:['context/index.md','memory.md']}));
  page(root,'fixture-owner','Fictional owner.','src/example.js');
  assert.equal(call(root,['index']).code,0);
  const expected = `${start}\n_Generated by \`ctx index\` on ${day} — 1 pages. Do not hand-edit between the markers._\n\n### module\n- [fixture-owner](fixture-owner.md) — Fictional owner.\n${end}`;
  // Only the routine updated date may cross midnight between caller and CLI.
  const actual = fs.readFileSync(index,'utf8');
  assert.equal(actual.replace(/\d{4}-\d{2}-\d{2}/g,'[date]'),(header+expected+trailing).replace(/\d{4}-\d{2}-\d{2}/g,'[date]'));
  assert(!fs.existsSync(path.join(ctx,'.search-index.json')) && !fs.existsSync(path.join(ctx,'.indexes')));
});
test('storage prospective generated catalog stays bounded before first orientation overflow', root => {
  const ctx = path.join(root, 'context'); fs.mkdirSync(ctx);
  const index = path.join(ctx, 'index.md'), start = '<!-- ctx:index:start -->', end = '<!-- ctx:index:end -->';
  const authored = 'Manual route preserved. ' + 'Fictional authored routing thought. '.repeat(175);
  const trailing = '\nHand-written trailing policy.\n';
  fs.writeFileSync(index, `---\ntitle: Synthetic router\ntype: overview\nstatus: active\nsummary: Fictional router\nupdated: 2026-12-27\n---\n# Router\n${authored}\n${start}\n${end}${trailing}`);
  fs.writeFileSync(path.join(root, 'memory.md'), '# Synthetic memory\n');
  fs.writeFileSync(path.join(ctx, '.ctx.json'), JSON.stringify({alwaysRead:['context/index.md','memory.md'],maxDerivedBytes:1024}));
  const retained = path.join(ctx, '.indexes', 'retained.bin'); fs.mkdirSync(path.dirname(retained)); fs.writeFileSync(retained, Buffer.alloc(900,7));
  for(let n=0;n<90;n++) page(root,'owner-'+n,(n===89?'NeedleLast ':'Fictional owner ')+'Synthetic storage note. '.repeat(8),'src/owner-'+n+'.js');
  const last = path.join(ctx,'owner-89.md'), lastBytes = fs.readFileSync(last);
  assert(Buffer.byteLength(fs.readFileSync(index)) < 24000,'existing orientation starts small');
  const result = call(root,['index']); assert.equal(result.code,0,result.out);
  const text = fs.readFileSync(index,'utf8'), block = text.match(/<!-- ctx:index:start -->[\s\S]*?<!-- ctx:index:end -->/)[0];
  assert(text.includes(authored) && text.endsWith(trailing));
  assert(text.includes('Full flat catalog omitted') && text.includes('ctx search <query>'));
  assert(Buffer.byteLength(block) <= 24000 && !text.includes('owner-89.md'));
  assert.deepEqual(fs.readFileSync(last),lastBytes);
  assert.deepEqual(fs.readFileSync(retained),Buffer.alloc(900,7));
  assert.deepEqual(fs.readdirSync(path.dirname(retained)),['retained.bin']);
  assert(!fs.existsSync(path.join(ctx,'.search-index.json')));
  const storage = json(root,['storage']); assert.equal(storage.data.categories.derived.bytes,900);
  const route = json(root,['brief','src/owner-89.js','--profile','compact','--limit','1','--budget','6000']);
  assert.equal(route.data.budgetExceeded,false); assert(route.data.pages.some(p=>p.page==='context/owner-89.md'));
  assert(json(root,['search','NeedleLast']).data.results.some(p=>p.page==='context/owner-89.md'));
});
test('storage generated target and derived subtree symlink refusal preserves every target', root => {
  init(root, '--lite');
  page(root, 'symlink-budget', 'Canonical independent text.');
  const outsideDir = path.join(root,'unmanaged-dir');fs.mkdirSync(outsideDir);
  const external = path.join(outsideDir,'unmanaged.txt');
  fs.writeFileSync(external, 'untouched unmanaged fixture');
  function makeUnsafeLink(target){
    try{fs.symlinkSync(external,target,'file');}
    catch(e){if(process.platform!=='win32'||!['EPERM','EACCES'].includes(e.code))throw e;fs.symlinkSync(outsideDir,target,'junction');}
  }
  const searchFile = path.join(root, 'context/.search-index.json');
  makeUnsafeLink(searchFile);
  const before = fs.statSync(external).mtimeMs;
  assert.notEqual(call(root, ['search', 'rebuild']).code, 0);
  assert.notEqual(call(root, ['search', 'canonical']).code, 0);
  assert(fs.lstatSync(searchFile).isSymbolicLink());
  assert.equal(fs.statSync(external).mtimeMs, before);
  assert.equal(fs.readFileSync(external, 'utf8'), 'untouched unmanaged fixture');
  // Remove only the test-created link from this throwaway fixture.
  fs.rmSync(searchFile,{force:true});
  fs.mkdirSync(path.join(root, 'context/.indexes'));
  const retained = path.join(root, 'context/.indexes/retained-link');
  makeUnsafeLink(retained);
  assert.notEqual(json(root, ['search', 'rebuild']).code, 0);
  assert(!fs.existsSync(searchFile));
  fs.writeFileSync(path.join(root, 'tags.jsonl'), JSON.stringify({_type:'tag',name:'Needle',path:'src/example.ts',line:1,kind:'function'})+'\n');
  assert.notEqual(json(root, ['symbols', 'import', '--from', 'tags.jsonl', '--format', 'ctags']).code, 0);
  assert(!fs.existsSync(path.join(root, 'context/.symbols.json')));
  assert(fs.lstatSync(retained).isSymbolicLink());
  assert.equal(fs.statSync(external).mtimeMs, before);
});

test('storage explicit inventory strict root, prior search and symbols work via authorized caller alias', root => {
  fs.mkdirSync(path.join(root, 'context'));
  page(root, 'aliased-search', 'Canonical delegated needle.');
  const alias = path.join(root, 'caller-alias');
  fs.symlinkSync(root, alias, process.platform==='win32'?'junction':'dir');
  assert.equal(json(alias, ['search', 'needle']).code, 0);
  assert.equal(json(alias, ['search', 'rebuild']).code, 0);
  assert.equal(json(alias, ['search', 'needle']).data.source, 'derived');
  const file = path.join(root, 'context/.search-index.json');
  assert(fs.lstatSync(file).isFile() && !fs.lstatSync(file).isSymbolicLink());
  fs.writeFileSync(path.join(root, 'tags.jsonl'), JSON.stringify({_type:'tag',name:'Needle',path:'src/example.ts',line:1,kind:'function'})+'\n');
  assert.equal(json(alias, ['symbols', 'import', '--from', 'tags.jsonl', '--format', 'ctags']).code, 0);
  assert.equal(json(alias, ['symbols', 'search', 'Needle']).data.symbols[0].file, 'src/example.ts');
  assert.notEqual(json(alias, ['storage']).code, 0);
  assert.equal(json(root, ['storage']).code, 0);
});

test('29 federation status: total wiki bytes are bounded across members, depth is bounded',root=>{
  init(root,'--lite');const declarations=[];
  for(let i=0;i<5;i++){
    const n='member-'+i, member=path.join(root,n);federationRepo(member,'TotalBound.');declarations.push([n,n]);
    for(let j=0;j<7;j++)fs.writeFileSync(path.join(member,'context','bounded-data-'+j+'.md'),Buffer.alloc(512*1024,65));
  }
  federationMembers(root,declarations);
  const total=json(root,['federation','status']);assert.notEqual(total.code,0);assert.deepEqual(total.data.members.map(m=>m.state),['ready','ready','ready','ready','limit']);
  assert(total.data.members.slice(0,4).reduce((n,m)=>n+m.snapshotBytes,0)<=total.data.limits.totalBytes);
  const member=path.join(root,'member-0');let deep=path.join(member,'context');for(let i=0;i<17;i++){deep=path.join(deep,'nested');fs.mkdirSync(deep);}
  federationMembers(root,[['deep','member-0']]);const depth=json(root,['federation','status']);assert.notEqual(depth.code,0);assert.equal(depth.data.members[0].state,'limit');assert(!depth.out.includes(deep));
});
test('29 federation shared-budget: caller policy, round-robin root evidence, exact costs and explicit omissions',root=>{
  const consumer=path.join(root,'consumer'), api=path.join(root,'api'), sdk=path.join(root,'sdk'), unrelated=path.join(root,'private');
  federationRepo(consumer,'SharedNeedle SharedNeedle SharedNeedle consumer uses API v2.');federationRepo(api,'SharedNeedle SharedNeedle SharedNeedle API owns v1.');federationRepo(sdk,'SharedNeedle SharedNeedle SharedNeedle SDK depends on API.');federationRepo(unrelated,'SharedNeedle UnlistedPrivateSentinel.');
  const marker='SharedNeedle '+ '界'.repeat(220);
  for(const member of [consumer,api,sdk]){
    const file=path.join(member,'context/shared-contract.md');
    fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/^summary: (.+)$/m,'summary: $1 '+marker));
  }
  for(let i=0;i<7;i++)page(api,'z-api-related-'+i,'SharedNeedle extra API fact.');
  page(consumer,'z-consumer-related','SharedNeedle secondary consumer fact.');page(sdk,'z-sdk-related','SharedNeedle secondary SDK fact.');
  const sdkWiki=path.join(sdk,'context/shared-contract.md');fs.writeFileSync(sdkWiki,fs.readFileSync(sdkWiki,'utf8').replace('status: active','status: stale'));
  fs.writeFileSync(path.join(api,'private-source.ts'),'ForeignDirtySentinel');
  federationMembers(consumer,[['api','../api'],['sdk','../sdk']]);
  const packet=(opts=[])=>json(consumer,['federation','brief','SharedNeedle',...opts]);
  const full=packet(['--budget','100000','--limit','6']);assert.equal(full.code,0,full.out);const d=full.data;
  assert.equal(d.ok,true);assert.equal(d.operation,'brief');assert.equal(d.packetVersion,1);assert.equal(d.output.usedBytes,Buffer.byteLength(full.out,'utf8'));assert(d.output.usedBytes<=d.output.maxBytes);
  assert.deepEqual(d.scopes.map(s=>s.repository),['@caller','api','sdk']);assert(d.scopes.every(s=>/^sha256:[a-f0-9]{64}$/.test(s.revision)));assert(d.scopes[1].candidateOmissions>=3);assert.equal(d.scopes[2].freshness,'declared-stale');
  assert.deepEqual(d.mandatory.map(p=>p.page),['AGENTS.md','context/index.md','memory.md']);
  const expectedTokens=p=>Math.ceil(fs.readFileSync(p,'utf8').length/4);
  assert.equal(d.readBudget.mandatoryTokens,d.mandatory.reduce((n,p)=>n+expectedTokens(path.join(consumer,p.page)),0));
  const chosen=d.selection.rows.filter(p=>p.selected);assert.deepEqual(chosen.slice(0,3).map(p=>p.scope),['@caller','api','sdk']);assert.equal(chosen.length,6);assert.equal(d.selection.selected,6);
  const roots={'@caller':consumer,api,sdk};for(const row of d.selection.rows)assert.equal(row.estimatedPageTokens,expectedTokens(path.join(roots[row.scope],row.page)));
  assert.equal(d.readBudget.totalEstimatedTokens,d.readBudget.mandatoryTokens+chosen.reduce((n,p)=>n+p.estimatedPageTokens,0));
  const collisions=chosen.filter(p=>p.page==='context/shared-contract.md');assert.equal(collisions.length,3);assert(collisions.every(p=>p.sameRelativePath&&p.evidence.verificationRequired));assert(collisions.some(p=>p.scope==='api'&&p.evidence.summary.includes('API owns v1')));assert(collisions.some(p=>p.scope==='@caller'&&p.evidence.summary.includes('consumer uses API v2')));
  assert(!full.out.includes('UnlistedPrivateSentinel')&&!full.out.includes('ForeignDirtySentinel'));assert(!full.out.includes(root));
  assert.deepEqual(packet(['--budget','100000','--limit','6']).data,d);
  const minCost=Math.min(...d.selection.rows.map(p=>p.estimatedPageTokens));
  const read=packet(['--budget',String(d.readBudget.mandatoryTokens+minCost),'--limit','55']);assert.equal(read.code,0,read.out);assert(read.data.readBudget.totalEstimatedTokens<=read.data.readBudget.limitTokens);assert(read.data.selection.rows.some(p=>p.reason==='read-budget'));assert(read.data.selection.rows.some(p=>p.selected));
  const count=packet(['--budget','100000','--limit','1']);assert.equal(count.data.selection.selected,1);assert(count.data.selection.rows.some(p=>p.reason==='result-limit'));
  const empty=packet(['--budget',String(d.readBudget.mandatoryTokens),'--limit','55']);assert.equal(empty.data.selection.selected,0);
  const byteCap=empty.data.output.usedBytes+450;
  const small=packet(['--budget','100000','--limit','55','--max-bytes',String(byteCap)]);assert.equal(small.code,0,small.out);assert.equal(small.data.output.usedBytes,Buffer.byteLength(small.out,'utf8'));assert(small.data.output.usedBytes<=byteCap);assert(small.data.selection.rows.some(p=>p.reason==='output-budget'));assert.equal(small.data.selection.rows.length,d.selection.rows.length);
  const tooSmall=packet(['--budget','100000','--max-bytes','1024']);assert.notEqual(tooSmall.code,0);assert(tooSmall.data.error.includes('metadata'));assert(!tooSmall.data.selection);assert.equal(tooSmall.data.output.usedBytes,Buffer.byteLength(tooSmall.out,'utf8'));assert(tooSmall.data.output.usedBytes<=1024);
  const legacy=json(consumer,['brief','SharedNeedle','--federate']);assert.equal(legacy.code,0,legacy.out);assert(legacy.data.federation[0].result.pages.every(p=>!('estimatedPageTokens'in p)));assert(!('candidateOmissions'in legacy.data.federation[0].result));
  for(const member of [api,sdk,consumer,unrelated]){assert(!fs.existsSync(path.join(member,'context/.search-index.json')));assert(!fs.existsSync(path.join(member,'context/.indexes')));}
});
test('29 federation shared-budget: missing/unverified/overflow caller mandatory STOP and partial unavailable roots',root=>{
  const caller=path.join(root,'caller'), api=path.join(root,'api');federationRepo(caller,'SharedStop caller fact.');federationRepo(api,'SharedStop API fact.');federationMembers(caller,[['api','../api'],['missing','../missing']]);
  const run=(budget='100000')=>json(caller,['federation','brief','SharedStop','--budget',budget]);
  const partial=run();assert.equal(partial.code,0,partial.out);assert.equal(partial.data.ok,false);assert.equal(partial.data.scopes[2].state,'unavailable');assert(partial.data.selection.rows.some(p=>p.scope==='api'&&p.selected));
  const cfg=path.join(caller,'context/.ctx.json'), orig=JSON.parse(fs.readFileSync(cfg,'utf8'));
  fs.writeFileSync(cfg,JSON.stringify({...orig,alwaysRead:[...orig.alwaysRead,'missing.md']}));let r=run();assert(r.data.stop.includes('missing-caller-mandatory'));assert(r.data.mandatory.some(p=>p.page==='missing.md'&&p.missing));assert.equal(r.data.selection.selected,0);assert(r.data.scopes.every(s=>s.queryState==='not-run-caller-stop'));
  fs.writeFileSync(cfg,JSON.stringify({...orig,alwaysRead:[...orig.alwaysRead,'context/shared-contract.md']}));r=run();assert(r.data.stop.includes('caller-mandatory-needs-verification'));assert(r.data.mandatory.some(p=>p.page==='context/shared-contract.md'&&p.verificationRequired));assert.equal(r.data.selection.selected,0);
  fs.writeFileSync(cfg,JSON.stringify({...orig,alwaysRead:[...orig.alwaysRead,'context/shared-contract.md'],pageExcludes:[...(orig.pageExcludes||['context/raw/','context/designs/','context/screenshots/','context/archive/','context/agents/','context/index.md','context/log.md','context/current-issues.md','context/issues.local.md','context/README.md']),'context/shared-contract.md']}));r=run();assert(r.data.stop.includes('caller-mandatory-needs-verification'));assert.equal(r.data.selection.selected,0);
  fs.writeFileSync(cfg,JSON.stringify(orig));r=run('1');assert(r.data.stop.includes('caller-mandatory-over-budget'));assert(r.data.mandatory.some(p=>p.role==='caller-policy'));assert.equal(r.data.selection.selected,0);
  fs.writeFileSync(path.join(caller,'custom.md'),'A caller-authored knowledge claim.');fs.writeFileSync(cfg,JSON.stringify({...orig,alwaysRead:[...orig.alwaysRead,'custom.md']}));r=run();assert(r.data.stop.includes('caller-mandatory-needs-verification'));assert(r.data.mandatory.some(p=>p.page==='custom.md'&&p.verificationRequired));
  fs.writeFileSync(cfg,JSON.stringify(orig));fs.unlinkSync(path.join(caller,'context/index.md'));r=run();assert.equal(r.code,0,r.out);assert(r.data.stop.includes('missing-caller-mandatory'));assert(r.data.mandatory.some(p=>p.page==='context/index.md'&&p.missing));assert.equal(r.data.selection.selected,0);assert(r.data.scopes.some(s=>s.repository==='api'&&s.state==='ready'));
  for(const bad of [['federation','brief','SharedStop'],['federation','brief','SharedStop','--budget','-1'],['federation','brief','SharedStop','--budget','100','--max-bytes','100'],['federation','brief','SharedStop','--budget','100','--profile','guided']])assert.notEqual(json(caller,bad).code,0);
});
test('29 federation shared-budget snapshot revision race refuses changed member and keeps stable scope',root=>{
  const caller=path.join(root,'caller'), changed=path.join(root,'changed'), stable=path.join(root,'stable');
  federationRepo(caller,'RaceNeedle caller contract.');
  federationRepo(changed,'RaceNeedle OldMemberOnly contract.');
  federationRepo(stable,'RaceNeedle StableMemberEvidence contract.');
  federationMembers(caller,[['changed','../changed'],['stable','../stable']]);
  const wiki=path.join(changed,'context/shared-contract.md');
  const replacement=fs.readFileSync(wiki,'utf8').replaceAll('OldMemberOnly','MutatedMemberOnly');
  assert(replacement.includes('MutatedMemberOnly'));
  // Synthetic private files must never be opened by the shared member query.
  const sentinels=['ForeignCursorSentinel','ForeignRawRaceSentinel','ForeignCacheRaceSentinel','ForeignSourceRaceSentinel'];
  for(const member of [changed,stable]) {
    fs.writeFileSync(path.join(member,'memory.md'),sentinels[0]);
    fs.mkdirSync(path.join(member,'context/raw'),{recursive:true});
    fs.writeFileSync(path.join(member,'context/raw/private.md'),sentinels[1]);
    fs.writeFileSync(path.join(member,'context/.search-index.json'),sentinels[2]);
    fs.writeFileSync(path.join(member,'private-source.ts'),sentinels[3]);
    fs.writeFileSync(path.join(member,'context/ctx.mjs'),"throw new Error('ForeignExecutableRaceSentinel');\n");
  }
  const alias=path.join(root,'caller-alias');
  let invocation=caller;
  try {fs.symlinkSync(caller,alias,process.platform==='win32'?'junction':'dir');invocation=alias;}
  catch(e){if(process.platform!=='win32'||!['EPERM','EACCES'].includes(e.code))throw e;console.log('  Windows directory alias unavailable; direct caller exercised');}
  const hook=path.join(root,'snapshot-race-hook.mjs'), mutation=path.join(root,'mutation-observation.json'), forbidden=path.join(root,'forbidden-read.txt');
  // A test-only import observes the exact parent spawn after its preflight.
  // Mutate only the disposable targeted member immediately before the trusted
  // costed subprocess starts. Observe the actual child revision to establish
  // that the parent rejected a successful but changed canonical snapshot.
  fs.writeFileSync(hook,`import fs from 'node:fs';import cp from 'node:child_process';import path from 'node:path';import {fileURLToPath} from 'node:url';import {syncBuiltinESMExports} from 'node:module';
const changed=${JSON.stringify(fs.realpathSync(changed))}, stable=${JSON.stringify(fs.realpathSync(stable))}, wiki=${JSON.stringify(wiki)}, replacement=${JSON.stringify(replacement)}, mutation=${JSON.stringify(mutation)}, forbidden=${JSON.stringify(forbidden)};
const append=fs.appendFileSync.bind(fs), oldExec=cp.execFileSync;
const localPath=(p)=>p instanceof URL&&p.protocol==='file:'?fileURLToPath(p):Buffer.isBuffer(p)?p.toString():typeof p==='string'?p:null;
const isMember=(p)=>typeof p==='string'&&[changed,stable].some(m=>path.relative(m,path.resolve(p))==='');
const matches=(input)=>{const p=localPath(input);if(!p)return false;return [changed,stable].some(m=>{const r=path.relative(m,path.resolve(p)).split(path.sep).join('/');return r==='memory.md'||r==='context/.search-index.json'||r==='private-source.ts'||r.startsWith('context/raw/');});};
for(const key of ['readFileSync','openSync']){const original=fs[key];fs[key]=function(p,...args){if(matches(p)){append(forbidden,key+'\\n');throw new Error('synthetic foreign-read denied');}return original.call(this,p,...args);};}
cp.execFileSync=function(bin,args,opts){
  if(bin==='git'&&isMember(opts?.cwd)){append(forbidden,'git\\n');throw new Error('synthetic member Git denied');}
  const costedChild=bin===process.execPath&&Array.isArray(args)&&args.includes('--federation-member')&&args.includes('--federation-candidates')&&typeof opts?.cwd==='string'&&path.relative(changed,path.resolve(opts.cwd))==='';
  if(costedChild&&!fs.existsSync(mutation)){
    fs.writeFileSync(wiki,replacement);fs.writeFileSync(mutation,JSON.stringify({started:true}));
    const out=oldExec.call(this,bin,args,opts), child=JSON.parse(String(out));
    fs.writeFileSync(mutation,JSON.stringify({started:true,revision:child.revision,authority:child.authority,newEvidence:child.pages?.some(p=>p.summary.includes('MutatedMemberOnly')&&p.verificationRequired)}));
    return out;
  }
  return oldExec.call(this,bin,args,opts);
};syncBuiltinESMExports();\n`);
  const old=process.env.NODE_OPTIONS;process.env.NODE_OPTIONS=[old,`--import=${pathToFileURL(hook).href}`].filter(Boolean).join(' ');
  try {
    const before=json(caller,['federation','status']);assert.equal(before.code,0,before.out);
    assert(before.data.members.every(m=>m.state==='ready'));assert(!fs.existsSync(mutation));
    const original=before.data.members.find(m=>m.repository==='changed'), healthy=before.data.members.find(m=>m.repository==='stable');
    const r=json(invocation,['federation','brief','RaceNeedle','--budget','100000','--limit','8']);assert.equal(r.code,0,r.out);
    const observation=JSON.parse(fs.readFileSync(mutation,'utf8'));assert(observation.started&&observation.newEvidence);assert.equal(observation.authority,'untrusted-member-wiki');
    assert.match(observation.revision,/^sha256:[a-f0-9]{64}$/);assert.notEqual(observation.revision,original.revision);
    const changedScope=r.data.scopes.find(s=>s.repository==='changed'), stableScope=r.data.scopes.find(s=>s.repository==='stable');
    assert.equal(changedScope.state,'unavailable',r.out);assert.equal(changedScope.revision,original.revision);assert.equal(changedScope.queryState,'unavailable');assert.equal(changedScope.candidatesReported,0);assert.equal(changedScope.candidateOmissions,null);
    assert.equal(stableScope.state,'ready');assert.equal(stableScope.revision,healthy.revision);assert(r.data.selection.rows.some(p=>p.scope==='stable'&&p.selected&&p.evidence.summary.includes('StableMemberEvidence')));
    assert(!r.data.selection.rows.some(p=>p.scope==='changed'));assert.equal(r.data.ok,false);assert.equal(r.data.output.usedBytes,Buffer.byteLength(r.out,'utf8'));
    const after=json(caller,['federation','status']);assert.equal(after.code,0,after.out);assert.equal(after.data.members.find(m=>m.repository==='changed').revision,observation.revision);assert.equal(after.data.members.find(m=>m.repository==='stable').revision,healthy.revision);
    for(const out of [before.out,r.out,after.out])for(const sentinel of [...sentinels,'ForeignExecutableRaceSentinel','OldMemberOnly','MutatedMemberOnly',JSON.stringify(root).slice(1,-1)])assert(!out.includes(sentinel),sentinel);
    for(const s of r.data.scopes)assert(s.declaredPath&&!path.isAbsolute(s.declaredPath));
    assert(r.data.selection.rows.every(p=>p.page.startsWith('context/')&&!path.isAbsolute(p.page)));
    assert(!fs.existsSync(forbidden),'foreign source/cursor/cache/raw/Git access occurred');
    for(const member of [changed,stable]){assert.equal(fs.readFileSync(path.join(member,'context/.search-index.json'),'utf8'),sentinels[2]);assert.equal(fs.readFileSync(path.join(member,'memory.md'),'utf8'),sentinels[0]);assert(!fs.existsSync(path.join(member,'context/.indexes')));}
  }finally{if(old===undefined)delete process.env.NODE_OPTIONS;else process.env.NODE_OPTIONS=old;}
});
test('29 federation shared scope refuses context-contained member before any wiki-body read',root=>{
  const caller=path.join(root,'caller'), nested=path.join(caller,'context/nested');
  fs.mkdirSync(caller,{recursive:true});init(caller,'--lite');page(caller,'caller-owner','BoundaryNeedle caller evidence');
  fs.mkdirSync(nested,{recursive:true});init(nested,'--lite');page(nested,'foreign-owner','BoundaryNeedle foreign evidence');
  page(nested,'raw/private','BoundaryNeedle SyntheticPrivateNestedMarker');
  const denied=path.join(root,'forbidden-body-read.txt'), hook=path.join(root,'nested-read-guard.mjs');
  // Guard all file-body reads below the member, not directory metadata. This
  // catches the parent primary scan even when no child CLI ever executes.
  fs.writeFileSync(hook,`
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const nested=${JSON.stringify(nested)}, denied=${JSON.stringify(denied)};
const append=fs.appendFileSync.bind(fs);
function inside(value) { const local=value instanceof URL&&value.protocol==='file:'?fileURLToPath(value):typeof value==='string'?value:null; if(!local)return false; const rel=path.relative(nested,path.resolve(local));return !path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep); }
for(const name of ['readFileSync','openSync']) {const original=fs[name];fs[name]=function(value,...args){if(inside(value)){append(denied,'body-read\\n');throw new Error('synthetic nested body read denied');}return original.call(this,value,...args);};}
`);
  const old=process.env.NODE_OPTIONS;
  try {
    process.env.NODE_OPTIONS=(old?old+' ':'')+'--import='+pathToFileURL(hook).href;
    function refuse(declared) {
      federationMembers(caller,declared);
      const r=json(caller,['federation','brief','BoundaryNeedle','--budget','60000']);
      assert.notEqual(r.code,0,r.out);
      assert.match(r.data.error,/shared federation member overlaps caller context directory/);
      assert(!r.out.includes('SyntheticPrivateNestedMarker'));
      assert(!fs.existsSync(denied),'nested member body read occurred before refusal');
    }
    refuse([['nested','context/nested']]);
    refuse([['nested','./context/nested']]); // invalid lexical alias also refuses pre-scan
    const alias=path.join(caller,'packages','alias');fs.mkdirSync(path.dirname(alias),{recursive:true});
    let linked=false;
    try {fs.symlinkSync(nested,alias,process.platform==='win32'?'junction':'dir');linked=true;}
    catch(e){if(!['EPERM','EACCES','ENOSYS','ENOTSUP'].includes(e.code))throw e;}
    if(linked){refuse([['alias','packages/alias']]);refuse([['alias','./packages/alias']]);fs.unlinkSync(alias);}
    // Move the actual project outside the canonical wiki tree. A legitimate
    // monorepo child remains supported, not merely an unavailable scope.
    const sdk=path.join(caller,'packages','sdk');fs.renameSync(nested,sdk);
    federationMembers(caller,[['sdk','packages/sdk']]);
    const good=json(caller,['federation','brief','BoundaryNeedle','--budget','60000']);
    assert.equal(good.code,0,good.out);assert.equal(good.data.ok,true);
    assert(good.data.scopes.some(s=>s.repository==='sdk'&&s.state==='ready'));
    assert(good.data.selection.rows.some(r=>r.scope==='sdk'&&r.selected));
    assert(!good.out.includes('SyntheticPrivateNestedMarker'));
    assert(!fs.existsSync(denied));
  } finally {if(old===undefined)delete process.env.NODE_OPTIONS;else process.env.NODE_OPTIONS=old;}
});
test('29 federation shared mandatory cannot import declared child private or cursor bytes',root=>{
  const caller=path.join(root,'caller'), sdk=path.join(caller,'packages/sdk');
  fs.mkdirSync(caller,{recursive:true});init(caller,'--lite');page(caller,'owner','MandatoryBoundaryNeedle caller evidence');
  fs.mkdirSync(sdk,{recursive:true});init(sdk,'--lite');page(sdk,'owner','MandatoryBoundaryNeedle member evidence');
  page(sdk,'raw/private','SyntheticMandatoryForeignRawMarker');
  fs.writeFileSync(path.join(sdk,'memory.md'),'SyntheticMandatoryForeignCursorMarker');
  const cfg=path.join(caller,'context/.ctx.json'), original=JSON.parse(fs.readFileSync(cfg,'utf8'));
  const denied=path.join(root,'mandatory-denied.txt'), hook=path.join(root,'mandatory-guard.mjs');
  fs.writeFileSync(hook,`
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const sdk=${JSON.stringify(sdk)}, denied=${JSON.stringify(denied)};
const append=fs.appendFileSync.bind(fs);
function inside(value) {const local=value instanceof URL&&value.protocol==='file:'?fileURLToPath(value):typeof value==='string'?value:null;if(!local)return false;const rel=path.relative(sdk,path.resolve(local));return !path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep);}
for(const name of ['readFileSync','openSync']){const original=fs[name];fs[name]=function(value,...args){if(inside(value)){append(denied,'body-read\\n');throw new Error('synthetic child body read denied');}return original.call(this,value,...args);};}
`);
  const old=process.env.NODE_OPTIONS;
  function assertRefusal(declarations, file) {
    federationMembers(caller,declarations);
    fs.writeFileSync(cfg,JSON.stringify({...original,alwaysRead:[...original.alwaysRead,file]}));
    const r=json(caller,['federation','brief','MandatoryBoundaryNeedle','--budget','60000']);
    assert.notEqual(r.code,0,r.out);assert.match(r.data.error,/caller mandatory orientation overlaps a declared child member root/);
    assert(!r.out.includes('SyntheticMandatoryForeignRawMarker')&&!r.out.includes('SyntheticMandatoryForeignCursorMarker'));
    assert(!fs.existsSync(denied),'declared child body read occurred before mandatory refusal');
  }
  try {
    process.env.NODE_OPTIONS=(old?old+' ':'')+'--import='+pathToFileURL(hook).href;
    assertRefusal([['sdk','packages/sdk']],'packages/sdk/memory.md');
    assertRefusal([['sdk','packages/sdk']],'packages/sdk/context/raw/private.md');
    assertRefusal([['sdk','./packages/sdk']],'packages/sdk/memory.md');
    assertRefusal([['sdk','packages/sdk'],['sdk2','packages/sdk']],'packages/sdk/memory.md');
    const alias=path.join(caller,'packages/alias');let linked=false;
    try {fs.symlinkSync(sdk,alias,process.platform==='win32'?'junction':'dir');linked=true;}
    catch(e){if(!['EPERM','EACCES','ENOSYS','ENOTSUP'].includes(e.code))throw e;}
    if(linked){assertRefusal([['alias','./packages/alias']],'packages/sdk/context/raw/private.md');fs.unlinkSync(alias);}
  } finally {if(old===undefined)delete process.env.NODE_OPTIONS;else process.env.NODE_OPTIONS=old;fs.writeFileSync(cfg,JSON.stringify(original));}
  federationMembers(caller,[['sdk','packages/sdk']]);
  const good=json(caller,['federation','brief','MandatoryBoundaryNeedle','--budget','60000']);assert.equal(good.code,0,good.out);
  assert(good.data.ok&&good.data.selection.rows.some(p=>p.scope==='sdk'&&p.selected));
  assert(!good.out.includes('SyntheticMandatoryForeignRawMarker')&&!good.out.includes('SyntheticMandatoryForeignCursorMarker'));
});
test('29 federation shared scope refuses physical context overlap between declared members',root=>{
  const caller=path.join(root,'caller'), lib=path.join(root,'lib'), nested=path.join(lib,'context','nested');
  for(const project of [caller,lib,nested]){fs.mkdirSync(project,{recursive:true});init(project,'--lite');page(project,'owner','MemberAliasNeedle current evidence');}
  page(nested,'raw/private','SyntheticInterMemberPrivateMarker');
  const denied=path.join(root,'overlap-denied.txt'), hook=path.join(root,'overlap-guard.mjs');
  fs.writeFileSync(hook,`
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const nested=${JSON.stringify(nested)}, denied=${JSON.stringify(denied)};
const append=fs.appendFileSync.bind(fs);
function inside(value) {const local=value instanceof URL&&value.protocol==='file:'?fileURLToPath(value):typeof value==='string'?value:null;if(!local)return false;const rel=path.relative(nested,path.resolve(local));return !path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep);}
for(const name of ['readFileSync','openSync']){const original=fs[name];fs[name]=function(value,...args){if(inside(value)){append(denied,'body-read\\n');throw new Error('synthetic nested body read denied');}return original.call(this,value,...args);};}
`);
  const old=process.env.NODE_OPTIONS;
  const alias=path.join(caller,'packages/alias');fs.mkdirSync(path.dirname(alias),{recursive:true});
  let linked=false;
  try {fs.symlinkSync(nested,alias,process.platform==='win32'?'junction':'dir');linked=true;}
  catch(e){if(!['EPERM','EACCES','ENOSYS','ENOTSUP'].includes(e.code))throw e;}
  try {
    process.env.NODE_OPTIONS=(old?old+' ':'')+'--import='+pathToFileURL(hook).href;
    function refuse(declarations,expected) {
      federationMembers(caller,declarations);
      const r=json(caller,['federation','brief','MemberAliasNeedle','--budget','60000']);
      assert.notEqual(r.code,0,r.out);assert.match(r.data.error,expected);
      assert(!r.out.includes('SyntheticInterMemberPrivateMarker'));
      assert(!fs.existsSync(denied),'nested member wiki body was read before scope preflight');
    }
    refuse([['lib','../lib'],['nested','../lib/context/nested']],/another declared scope context directory/);
    if(linked){
      refuse([['lib','../lib'],['alias','packages/alias']],/another declared scope context directory/);
      refuse([['alias','./packages//alias'],['lib','../lib']],/another declared scope context directory/);
    }
    // Never normalize/resolve an unbounded or secret/absolute/malformed member
    // declaration whose independence cannot be established safely.
    refuse([['lib','../lib'],['oversize','./'.repeat(520)+'packages/alias']],/cannot establish disjoint canonical scopes/);
    refuse([['lib','../lib'],['invalid','packages/.env/../alias']],/cannot establish disjoint canonical scopes/);
    refuse([['lib','../lib'],['invalid','packages/alias/../nested']],/cannot establish disjoint canonical scopes/);
    if(linked)fs.unlinkSync(alias);
    // The nested project is now an independent ordinary sibling. A normally
    // missing declared root remains partial, while valid member ranks survive.
    const moved=path.join(root,'moved');fs.renameSync(nested,moved);
    federationMembers(caller,[['lib','../lib'],['moved','../moved'],['missing','../not-here']]);
    const partial=json(caller,['federation','brief','MemberAliasNeedle','--budget','60000']);
    assert.equal(partial.code,0,partial.out);assert.equal(partial.data.ok,false);
    assert(partial.data.scopes.some(s=>s.repository==='missing'&&s.state==='unavailable'));
    assert(partial.data.scopes.some(s=>s.repository==='lib'&&s.state==='ready'));
    assert(partial.data.scopes.some(s=>s.repository==='moved'&&s.state==='ready'));
    assert(partial.data.selection.rows.some(r=>r.scope==='lib'&&r.selected));
    assert(partial.data.selection.rows.some(r=>r.scope==='moved'&&r.selected));
    assert(!partial.out.includes('SyntheticInterMemberPrivateMarker'));assert(!fs.existsSync(denied));
  } finally {if(old===undefined)delete process.env.NODE_OPTIONS;else process.env.NODE_OPTIONS=old;}
});
// Additional feature checks inserted here.
console.log(count+' passed / '+failures.length+' failed / '+(count+failures.length)+' total functional checks');
if(failures.length){
  console.error('Failure summary:\n'+failures.map(f=>'- '+f.name+': '+f.message.split('\n')[0]).join('\n'));
  process.exitCode=1;
}
