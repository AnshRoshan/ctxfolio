#!/usr/bin/env node
/** Offline local declared-path diagnostic gate; optional exact comparison to a trusted pre-change CLI. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writeEfficiencySource, writeEfficiencyOwners, efficiencyFixture } from './context-efficiency.mjs';

const candidate=fileURLToPath(new URL('../scripts/ctx.mjs',import.meta.url));
const usage='usage: node tests/recall-diagnostics.mjs [/trusted/pre-diagnostic/ctx.mjs | --selection-baseline /trusted/pre-selection/ctx.mjs]';
const arg=process.argv[2], selectionBaseline=arg==='--selection-baseline' && process.argv[3] ? path.resolve(process.argv[3]) : null;
assert(selectionBaseline ? process.argv.length===4 : process.argv.length<=3 && arg!=='--selection-baseline',usage);
const baseline=arg && !selectionBaseline ? path.resolve(arg) : null;
for (const file of [baseline,selectionBaseline].filter(Boolean)) assert(fs.statSync(file).isFile(),usage);
const scratch=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'ctx-recall-diagnostics-')));
const project=path.join(scratch,'project'), home=path.join(scratch,'home');
const config=path.join(project,'context/.ctx.json');
const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(PATH|PATHEXT|COMSPEC|SYSTEMROOT|WINDIR|TMP|TEMP|TMPDIR|LANG|LC_ALL)$/i.test(k)));
Object.assign(env,{HOME:home,USERPROFILE:home,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:path.join(home,'gitconfig'),
  GIT_OPTIONAL_LOCKS:'0',GIT_TERMINAL_PROMPT:'0',GIT_AUTHOR_NAME:'Synthetic fixture',GIT_AUTHOR_EMAIL:'fixture@example.invalid',
  GIT_COMMITTER_NAME:'Synthetic fixture',GIT_COMMITTER_EMAIL:'fixture@example.invalid'});
const sha=v=>createHash('sha256').update(v).digest('hex');
const owner=id=>'context/codebase/modules/'+id+'.md';
const tasks=Object.fromEntries(efficiencyFixture.tasks.map(t=>[t.id,t]));
const pressure=tasks['coverage-pressure'], cross=tasks['cross-boundary'];
function put(f,text){const abs=path.join(project,f);fs.mkdirSync(path.dirname(abs),{recursive:true});fs.writeFileSync(abs,text);}
function exec(cmd,args,input,expect=0){
  const r=spawnSync(cmd,args,{cwd:project,env,input,encoding:'utf8',timeout:60000,maxBuffer:4*1024*1024});
  assert.ifError(r.error);assert.equal(r.status,expect,r.stderr||r.stdout);return r.stdout;
}
const git=(...args)=>exec('git',args).trim();
function commit(msg){git('add','--all');git('commit','-qm',msg);return git('rev-parse','HEAD');}
function snapshot(dirRoot=project){
  const rows={};
  function walk(dir){for(const name of fs.readdirSync(dir).sort()){
    if(name==='.git')continue;
    const abs=path.join(dir,name),st=fs.lstatSync(abs);
    if(st.isDirectory())walk(abs);else if(st.isFile())rows[path.relative(dirRoot,abs)]={hash:sha(fs.readFileSync(abs)),mtime:st.mtimeMs};
  }}
  walk(dirRoot);return rows;
}
// Guard the Node CLI itself against any new app-source stat/read/open from these
// local read-only queries. Existing optional-lock Git metadata subprocesses are
// outside this shim; no source contents are returned by the experiment.
const guardFor=root=>'data:text/javascript,'+encodeURIComponent(`import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';const banned=${JSON.stringify(path.join(root,'src'))};for(const name of ['readFileSync','statSync','lstatSync','realpathSync','accessSync','existsSync','openSync','opendirSync','readdirSync']){const orig=fs[name];const check=(f)=>{if(f instanceof URL)f=fileURLToPath(f);if(typeof f==='string'){const abs=path.resolve(f);if(abs===banned||abs.startsWith(banned+path.sep))throw new Error('unexpected application source filesystem probe: '+name);}};const guarded=function(...args){check(args[0]);return orig.apply(this,args)};if(orig.native)guarded.native=function(...args){check(args[0]);return orig.native.apply(this,args)};fs[name]=guarded;}`);
const guard=guardFor(project);
function raw(args,entry=candidate,expect=0){
  const before=snapshot(), output=exec(process.execPath,['--import',guard,entry,...args,'--root',project],undefined,expect);
  assert.deepEqual(snapshot(),before,'read-only diagnostic altered fixture metadata or bytes');return output;
}
const json=(args,entry=candidate)=>JSON.parse(raw([...args,'--json'],entry));
const brief=(inputs,profile,limit,budget=6000,entry=candidate)=>json(['brief',...inputs,'--profile',profile,'--limit',String(limit),'--budget',String(budget)],entry);
const reserve=(inputs,profile,limit,budget=6000)=>json(['brief',...inputs,'--profile',profile,'--selection','literal-owners','--limit',String(limit),'--budget',String(budget)]);
const packet=(query,{profile='compact',limit=4,budget=6000,maxBytes=16384}={},entry=candidate)=>json(['packet',query,'--packet-version','1','--profile',profile,'--limit',String(limit),'--budget',String(budget),'--packet-bytes',String(maxBytes)],entry);
const find=(data,selector)=>data.routingCoverage.selectors.find(row=>row.selector===selector);
const keys=(record)=>Object.keys(record).sort();
function assertLegacyReady(route){
  assert(route.ok,'otherwise-ready legacy fixture not isolated');
  assert(!('routingCoverage' in route)&&!('handoff' in route)&&!('selectionPolicy' in route));
  assert.deepEqual(route.blindSpots,[]);assert.deepEqual(route.routingErrors,[]);
  assert(!route.budgetExceeded);assert(route.pages.every(p=>!p.verificationRequired));
  assert(route.alwaysRead.every(p=>!p.missing&&!p.verificationRequired));
}
function assertSameSelection(a,b){
  assert.deepEqual(a.pages,b.pages);assert.deepEqual(a.skipped,b.skipped);
  assert.deepEqual(a.alwaysRead,b.alwaysRead);assert.equal(a.estimatedTokens,b.estimatedTokens);
  assert.equal(a.budget,b.budget);assert.equal(a.budgetExceeded,b.budgetExceeded);
}
function assertPacketSelection(result,legacy,{profile='compact',limit,budget=6000,maxBytes=16384}={}){
  assert.deepEqual(result.owners.map(p=>[p.path,p.estimatedPageTokens]),legacy.pages.map(p=>[p.page,p.tokens]));
  assert.deepEqual(result.orientation.map(p=>[p.path,p.estimatedPageTokens]),legacy.alwaysRead.map(p=>[p.page,p.tokens]));
  assert.equal(result.route.estimatedPageTokens,legacy.estimatedTokens);
  assert.equal(result.route.omittedByLimit,legacy.skipped.filter(p=>p.reason==='limit').length);
  assert.equal(result.route.omittedByBudget,legacy.skipped.filter(p=>p.reason==='budget').length);
  assert.equal(result.request.profile,profile);assert.equal(result.request.limit,limit);
  assert.equal(result.request.budget,budget);assert.equal(result.request.maxBytes,maxBytes);
  assert.equal(result.schemaVersion,1);assert.equal(result.authority,'evidence-pointers-only');
  assert(!('selectionPolicy' in result)&&!('selectionPolicy' in result.route),'packet without selection must remain unchanged');
}
function assertMemberShape(result,costed){
  assert.deepEqual(keys(result),['authority','command','ok','pages','revision','verificationRequired',...(costed?['candidateOmissions']:[])].sort());
  assert.equal(result.command,'brief');assert.equal(result.ok,false);assert.equal(result.authority,'untrusted-member-wiki');
  assert.equal(result.verificationRequired,true);assert.equal(typeof result.revision,'string');assert(result.revision.length>0);
  assert(result.pages.length>=1&&result.pages.length<=5);assert.equal(result.pages[0].page,owner('ledger'));
  if (costed) assert(Number.isSafeInteger(result.candidateOmissions)&&result.candidateOmissions>=0);
  for (const [i,row] of result.pages.entries()) {
    assert.deepEqual(keys(row),['page','title','summary','status','rank','score','verificationRequired','declaredStale',...(costed?['estimatedPageTokens']:[])].sort());
    assert.equal(row.rank,i+1);assert.equal(row.verificationRequired,true);assert.equal(row.declaredStale,false);
    assert.equal(typeof row.title,'string');assert.equal(typeof row.summary,'string');assert.equal(row.status,'active');assert(Number.isFinite(row.score));
    if(costed) assert(Number.isSafeInteger(row.estimatedPageTokens)&&row.estimatedPageTokens>0);
  }
}
const verification=(rev)=>`confidence: verified\nverified_at: ${rev}\nverified_by: Synthetic fixture-only verifier\nverified_by_type: human\nvalid_from: 2020-01-01\nreview_by: 2099-12-31`;
function verifyPage(file,rev){
  const text=fs.readFileSync(path.join(project,file),'utf8');
  assert(text.includes('confidence: inferred'));
  put(file,text.replace('confidence: inferred',verification(rev)));
}
function authoredPage(file,type,covers,rev,body='INVENTED_BODY_NEVER_COPY_TO_DIAGNOSTIC',title='Synthetic contract'){
  put(file,`---\ntitle: ${title}\ntype: ${type}\nstatus: active\nsummary: Synthetic local evidence\ncovers: [${covers.join(', ')}]\n${verification(rev)}\n---\n\n# ${title}\n\n## TL;DR\n- ${body}\n`);
}
let passed=0;
function test(name,fn){fn();passed++;console.log('ok '+name);}
try {
  fs.mkdirSync(project);fs.mkdirSync(home);fs.writeFileSync(env.GIT_CONFIG_GLOBAL,'');
  writeEfficiencySource(project,'tiny');writeEfficiencyOwners(project,'tiny');
  put('context/index.md','# Synthetic index\n');
  put('memory.md','# Synthetic cursor\n');
  put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md']}));
  git('init','-q','-b','main');
  const initial=commit('Synthetic fixture base; no real verifier or project');
  for(const id of pressure.owners) verifyPage(owner(id),initial);
  put('memory.md','# Synthetic committed cursor for test-only provenance\n');
  const verified=commit('Declare synthetic fixture metadata solely to isolate route readiness');
  assert(verified);

  test('legacy default/standard output unchanged; equal cap omits exact receipt owner and blocks otherwise ready route',()=>{
    const args=['brief',...pressure.inputs,'--limit','4','--budget','6000','--json'];
    const legacyRaw=raw(args), legacy=JSON.parse(legacyRaw);
    assert(!('profile' in legacy));assertLegacyReady(legacy);
    const standardArgs=['brief',...pressure.inputs,'--profile','standard','--limit','4','--budget','6000','--json'];
    const standardRaw=raw(standardArgs), standard=JSON.parse(standardRaw);
    assertLegacyReady(standard);
    assert.deepEqual(standard.profile,{name:'standard',source:'cli',limit:4,limitSource:'cli',budget:6000,budgetSource:'cli'});
    const {profile:standardProfile,...standardWithoutProfile}=standard;
    assert.deepEqual(standardWithoutProfile,legacy,'explicit standard changed the ordinary legacy result');
    assert.deepEqual(legacy.pages.map(p=>p.page).sort(),pressure.owners.filter(id=>id!=='receipt').map(owner).sort());
    assert.deepEqual(legacy.skipped.map(p=>[p.page,p.reason]),[[owner('receipt'),'limit']]);
    assert.equal(legacy.budget,6000);assert(legacy.estimatedTokens<=legacy.budget);
    const result=brief(pressure.inputs,'compact',4);
    if (baseline) {
      assert.equal(legacyRaw,raw(args,baseline),'legacy JSON bytes changed');
      assert.equal(standardRaw,raw(standardArgs,baseline),'standard JSON bytes changed');
      const old=brief(pressure.inputs,'compact',4,6000,baseline);
      assert(old.ok,'synthetic clean verified fixture did not isolate original false readiness');
      assertSameSelection(result,old);
    }
    assert(!result.ok,'missing otherwise-verifiable unique exact owner was treated as ready');
    assertSameSelection(result,legacy);assert.deepEqual(result.blindSpots,[]);
    const c=result.routingCoverage, row=find(result,'src/receipt.js');
    assert.equal(c.status,'incomplete');assert.equal(c.counts.uniqueSelected,4);assert.equal(c.counts.uniqueOmitted,1);
    assert.equal(row.state,'unique-omitted');assert.equal(row.literalDetails[0].page,owner('receipt'));assert.equal(row.literalDetails[0].reason,'limit');
    assert.deepEqual(c.uniqueLiteralLowerBound.blockers,['limit']);assert(c.semanticCompleteness==='not-assessed');
    const plain=raw(['brief',...pressure.inputs,'--profile','compact','--limit','4','--budget','6000']);
    assert.equal(plain,result.handoff.text);assert(plain.includes('receipt.md')&&plain.includes('unique-omitted'));
    assert(result.profile.limit===4&&result.budget===6000,'hard selection caps changed');
  });
  test('explicit repair fits 5; lower-bound reasons independently expose budget and combined limit plus budget',()=>{
    const complete=brief(pressure.inputs,'compact',5);
    assert.equal(complete.routingCoverage.status,'declared-exact-selected');assert(complete.ok);
    const min=complete.routingCoverage.uniqueLiteralLowerBound.estimatedPageTokensIncludingOrientation;
    const budgetOnly=brief(pressure.inputs,'compact',8,min-1);
    assert(!budgetOnly.ok);assert.deepEqual(budgetOnly.routingCoverage.uniqueLiteralLowerBound.blockers,['budget']);
    const both=brief(pressure.inputs,'guided',4,min-1);
    assert(!both.ok);assert.deepEqual(both.routingCoverage.uniqueLiteralLowerBound.blockers,['limit','budget']);
    const row=both.routingCoverage.selectors.find(x=>x.state==='unique-omitted');
    assert.deepEqual(row.literalDetails[0].additiveBlockers,['limit','budget']);
    assert.equal(both.profile.limit,4);assert.equal(both.budget,min-1);
  });
  test('literal reservation explicit policy keeps infeasible five-owner route and both cap blockers unchanged',()=>{
    const ordinary=brief(pressure.inputs,'compact',4), short=reserve(pressure.inputs,'compact',4);
    assertSameSelection(short,ordinary);assert(!short.ok);assert.equal(short.selectionPolicy.state,'insufficient-owner-capacity');
    assert.deepEqual(short.selectionPolicy.blockers,['limit']);assert.equal(short.selectionPolicy.requiredTaskSlots,5);
    assert.deepEqual(short.selectionPolicy.reservedTaskPages,[]);assert(short.selectionPolicy.reviewRequired);
    const complete=reserve(pressure.inputs,'guided',5);
    assert.equal(complete.selectionPolicy.state,'applied');assert.equal(complete.selectionPolicy.requiredTaskSlots,5);
    assert.equal(complete.routingCoverage.counts.uniqueSelected,5);assert(complete.ok);
    assert.equal(complete.pages.length,5);assert.equal(new Set(complete.selectionPolicy.reservedTaskPages).size,5);
    const min=complete.selectionPolicy.minimumEstimatedReadTokens;
    assert.equal(min,complete.routingCoverage.uniqueLiteralLowerBound.estimatedPageTokensIncludingOrientation);
    assert.equal(complete.estimatedTokens,min);
    for (const [limit,budget,blockers] of [[8,min-1,['budget']],[4,min-1,['limit','budget']]]) {
      const old=brief(pressure.inputs,'compact',limit,budget), r=reserve(pressure.inputs,'compact',limit,budget);
      assertSameSelection(r,old);assert.deepEqual(r.selectionPolicy.blockers,blockers);
      assert(!r.ok&&r.selectionPolicy.reviewRequired);assert(r.estimatedTokens<=budget&&r.pages.length<=limit);
    }
  });
  test('deleting a current required owner leaves the actual source uncovered until that owner returns',()=>{
    const input=['src/ledger.js','src/receipt.js'], missing=owner('receipt'), absolute=path.join(project,missing);
    const original=fs.readFileSync(absolute,'utf8');
    const ready=brief(input,'compact',2);
    assert(ready.ok);assert.deepEqual(ready.pages.map(p=>p.page).sort(),input.map(p=>owner(path.basename(p,'.js'))).sort());
    assert.equal(ready.routingCoverage.status,'declared-exact-selected');
    fs.unlinkSync(absolute); // Only the disposable fixture owner is removed, not the source.
    try {
      assert(fs.existsSync(path.join(project,input[1])));
      const ordinary=json(['brief',...input,'--limit','2','--budget','6000']);
      assert(!ordinary.ok);assert(ordinary.pages.some(p=>p.page===owner('ledger')));
      assert(!ordinary.pages.some(p=>p.page===missing));assert.deepEqual(ordinary.blindSpots,[input[1]]);
      for(const profile of ['compact','guided']){
        const r=brief(input,profile,2), selected=reserve(input,profile,2);
        assertSameSelection(r,ordinary);assertSameSelection(selected,r);
        assert(!r.ok&&r.routingCoverage.requiresReview&&r.routingCoverage.status==='incomplete');
        assert.equal(find(r,input[0]).state,'unique-selected');
        const gap=find(r,input[1]);assert.equal(gap.state,'uncovered');
        assert.equal(gap.literalCandidates,0);assert.deepEqual(gap.literalDetails,[]);
        assert.deepEqual(r.routingCoverage.uniqueLiteralLowerBound.blockers,[]);
        assert.equal(r.routingCoverage.uniqueLiteralLowerBound.pages,1); // Known subset only.
        assert(r.handoff.text.includes('Uncovered source')&&r.handoff.text.includes(input[1]));
        assert(!selected.ok&&selected.selectionPolicy.reviewRequired);
        assert.equal(selected.selectionPolicy.state,'unresolved-selectors');
        assert.deepEqual(selected.selectionPolicy.reservedTaskPages,[]);
        assert.equal(selected.profile.limit,2);assert.equal(selected.budget,6000);
      }
    } finally {put(missing,original);}
    const recovered=brief(input,'compact',2);
    assertSameSelection(recovered,ready);assert(recovered.ok);assert.deepEqual(recovered.blindSpots,[]);
    assert.equal(recovered.routingCoverage.status,'declared-exact-selected');
    assert.equal(reserve(input,'compact',2).selectionPolicy.state,'applied');
  });
  test('short shared Japanese tag stays a hint; two explicit paths expose pressure and can be split without raising the cap',()=>{
    const term='請求', paths=['src/ledger.js','src/dispatch.js'], owners=[owner('ledger'),owner('dispatch')];
    const file=path.join(project,owners[1]), original=fs.readFileSync(file,'utf8');
    assert(original.includes('tags: [queue]'));
    put(owners[1],original.replace('tags: [queue]','tags: [queue, '+term+']'));
    try {
      const legacy=brief([term],'standard',1);
      assert.deepEqual(new Set([...legacy.pages,...legacy.skipped].map(p=>p.page)),new Set(owners));
      for(const profile of ['compact','guided']){
        const hint=reserve([term],profile,1);
        assertSameSelection(hint,legacy);assert.equal(hint.pages.length,1);
        assert.equal(hint.selectionPolicy.state,'not-applicable');assert.deepEqual(hint.selectionPolicy.reservedTaskPages,[]);
        assert.equal(hint.routingCoverage.semanticCompleteness,'not-assessed');
        assert.deepEqual(hint.routingCoverage.selectors,[]);assert.equal(hint.routingCoverage.counts.nonliteralSelectors,1);
        assert(hint.handoff.text.includes('Not literal obligations: 1 nonliteral input(s)'));

        const args=['brief',...paths,'--profile',profile,'--selection','literal-owners','--limit','1','--budget','6000'];
        const joint=json(args), visible=raw(args);
        assert.equal(visible,joint.handoff.text);assert.equal(joint.pages.length,1);
        assert(!joint.ok);assert.equal(joint.selectionPolicy.requiredTaskSlots,2);
        assert.deepEqual(joint.selectionPolicy.blockers,['limit']);
        const gap=joint.routingCoverage.selectors.filter(row=>row.state==='unique-omitted');
        assert.equal(gap.length,1);assert(owners.includes(gap[0].literalDetails[0].page));
        assert(visible.includes(JSON.stringify(gap[0].literalDetails[0].page)+' omitted'));
        assert(visible.includes('Route status: review required')&&/narrow or split the task/i.test(visible));
        for(const [index,selector] of paths.entries()){
          const split=reserve([selector],profile,1);
          assert.equal(split.profile.limit,1);assert.equal(split.budget,6000);
          assert.equal(split.selectionPolicy.state,'applied');assert.deepEqual(split.pages.map(p=>p.page),[owners[index]]);
          assert.equal(split.routingCoverage.status,'declared-exact-selected');
        }
      }
    } finally {put(owners[1],original);}
  });
  test('literal reservation orientation owner is not a task slot and mandatory trust remains separate',()=>{
    put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md',owner('ledger')]}));
    try {
      const r=reserve(cross.inputs,'compact',1);
      assert.equal(r.selectionPolicy.state,'applied');assert.equal(r.selectionPolicy.requiredTaskSlots,1);
      assert.deepEqual(r.selectionPolicy.reservedTaskPages,[owner('dispatch')]);
      assert.deepEqual(r.pages.map(p=>p.page),[owner('dispatch')]);
      assert.equal(find(r,'src/ledger.js').literalDetails[0].placement,'orientation');
      assert.equal(r.estimatedTokens,r.alwaysRead.reduce((n,p)=>n+p.tokens,0)+r.pages[0].tokens);
    } finally {put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md']}));}
  });
  test('mandatory selected exact owner is counted without consuming task slot; historical-only covers are not current',()=>{
    put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md',owner('ledger')]}));
    const r=brief(cross.inputs,'compact',1);
    const row=find(r,'src/ledger.js');
    assert.equal(row.state,'unique-selected');assert.equal(row.literalDetails[0].placement,'orientation');
    assert.equal(r.routingCoverage.uniqueLiteralLowerBound.taskSlots,1);
    put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md']}));
    put('context/history-only.md','---\ntitle: Old source\ntype: module\nstatus: archived\ncovers: [other/retired.js]\nconfidence: inferred\n---\nHistorical fixture\n');
    const h=json(['brief','other/retired.js','--history','--profile','compact','--limit','2','--budget','6000']);
    assert(h.pages.some(p=>p.page==='context/history-only.md'));
    assert.equal(h.routingCoverage.selectors[0].state,'uncovered');
  });
  test('restrictive member and costed member candidate views remain byte-identical',()=>{
    // Remove the test-created tracked-independent history page: member audit
    // requires only canonical member wiki scope, and both commands read it equally.
    fs.unlinkSync(path.join(project,'context/history-only.md'));
    const args=['brief','src/ledger.js','--federation-member','--federation-candidates','--limit','5','--json'];
    const result=raw(args), data=JSON.parse(result);
    assertMemberShape(data,true);
    const regular=['brief','src/ledger.js','--federation-member','--limit','5','--json'];
    const regularRaw=raw(regular), regularData=JSON.parse(regularRaw);
    assertMemberShape(regularData,false);
    const {candidateOmissions,pages,...envelope}=data;
    assert.deepEqual({...envelope,pages:pages.map(({estimatedPageTokens,...row})=>row)},regularData);
    if (baseline) {
      assert.equal(result,raw(args,baseline));assert.equal(regularRaw,raw(regular,baseline));
    }
  });
  // Broad generic declaration deliberately displaces an exact source owner.
  authoredPage('context/a-broad-boundary.md','architecture',['src/**'],initial,'INVENTED_PRIVATE_BODY_NOT_COPIED_TO_DIAGNOSTIC src ledger.js src ledger.js src ledger.js src ledger.js','src ledger.js src dispatch.js overview');
  put('memory.md','# Synthetic cursor after broad context declaration\n');commit('Synthetic broad context distractor');
  test('broad selected cover does not discharge a unique literal omission at identical caps',()=>{
    const legacy=brief(cross.inputs,'standard',2), r=brief(cross.inputs,'compact',2);
    assertLegacyReady(legacy);assertSameSelection(r,legacy);
    if (baseline) assertSameSelection(r,brief(cross.inputs,'compact',2,6000,baseline));
    assert(r.pages.some(p=>p.page==='context/a-broad-boundary.md'));
    assert(r.pages.filter(p=>[owner('ledger'),owner('dispatch')].includes(p.page)).length===1);
    assert.deepEqual(r.blindSpots,[]);
    assert(!r.ok);assert.equal(r.routingCoverage.counts.uniqueOmitted,1);
    const omitted=r.routingCoverage.selectors.find(x=>x.state==='unique-omitted');
    assert(omitted.selectedGlobs>0,'test did not expose selected broad cover');
    assert.deepEqual(r.routingCoverage.uniqueLiteralLowerBound.blockers,[]);
    assert.deepEqual(omitted.literalDetails[0].additiveBlockers,['limit']);
    assert(!JSON.stringify(r.routingCoverage).includes('INVENTED_PRIVATE_BODY'));
  });
  if (selectionBaseline) test('exact pre-selection baseline: ordinary CLI output bytes remain identical',()=>{
    const basic=['brief',...cross.inputs,'--limit','2','--budget','6000'];
    const cases=[basic,[...basic,'--profile','standard'],[...basic,'--profile','compact'],[...basic,'--profile','guided'],
      ['brief','src/ledger.js','--profile','compact','--limit','1'],
      ['brief','請求 reconciliation','--profile','guided','--limit','4'],
      ['packet','src/ledger.js','--packet-version','1','--profile','compact','--limit','1'],
      ['packet','src/ledger.js','--packet-version','1','--profile','guided','--limit','1']];
    for (const args of cases) for(const suffix of [[],['--json']]) {
      const cmd=[...args,...suffix];
      assert.equal(raw(cmd),raw(cmd,selectionBaseline),'ordinary bytes changed for '+cmd.join(' '));
    }
    for(const extra of [[],['--federation-candidates']]) {
      const cmd=['brief','src/ledger.js','--federation-member',...extra,'--limit','5','--json'];
      assert.equal(raw(cmd),raw(cmd,selectionBaseline),'restricted member bytes changed');
    }
  });
  test('literal reservation same-cap broad distractor is displaced using exact existing ranked owners',()=>{
    const current=brief(cross.inputs,'compact',2);
    assert(!('selectionPolicy' in current),'default active profile must not activate reservation');
    assert(current.pages.some(p=>p.page==='context/a-broad-boundary.md')&&!current.ok);
    const oracle=brief(cross.inputs,'compact',8);
    const improved=reserve(cross.inputs,'compact',2);
    assert.equal(improved.selectionPolicy.state,'applied');assert(!improved.selectionPolicy.reviewRequired);
    assert.equal(improved.routingCoverage.status,'declared-exact-selected');assert(improved.ok);
    assert.deepEqual(improved.selectionPolicy.reservedTaskPages,[owner('dispatch'),owner('ledger')]);
    assert.deepEqual(improved.pages,oracle.pages.filter(p=>[owner('dispatch'),owner('ledger')].includes(p.page)));
    assert(improved.skipped.some(p=>p.page==='context/a-broad-boundary.md'&&p.reason==='limit'));
    assert.equal(improved.estimatedTokens,improved.alwaysRead.reduce((n,p)=>n+p.tokens,0)+improved.pages.reduce((n,p)=>n+p.tokens,0));
    assert.equal(improved.profile.limit,2);assert.equal(improved.budget,6000);
    const single=reserve(['src/ledger.js'],'guided',1);
    assert.equal(single.selectionPolicy.state,'applied');assert.deepEqual(single.pages.map(p=>p.page),[owner('ledger')]);
    const output=raw(['brief','src/ledger.js','--profile','guided','--selection','literal-owners','--limit','1','--budget','6000']);
    assert.equal(output,single.handoff.text);assert.equal(Buffer.byteLength(output),single.handoff.bytes);
    assert(output.includes('Explicit literal-owner selection: applied')&&output.includes('Reserved task pointers:'));
    const prose=reserve(['請求 reconciliation'],'compact',4), ordinary=brief(['請求 reconciliation'],'compact',4);
    assert.equal(prose.selectionPolicy.state,'not-applicable');assertSameSelection(prose,ordinary);
    for(const args of [
      ['brief','src/ledger.js','--profile','standard','--selection','literal-owners'],
      ['brief','src/ledger.js','--profile','compact','--selection','unknown'],
      ['brief','src/ledger.js','--selection','literal-owners'],
      ['packet','src/ledger.js','--profile','compact','--packet-version','1','--selection','literal-owners'],
      ['search','ledger','--selection','literal-owners'],
      ['mcp','--selection','literal-owners'],
      ['brief','src/ledger.js','--profile','compact','--federate','--selection','literal-owners'],
      ['brief','src/ledger.js','--federation-member','--limit','5','--selection','literal-owners'],
    ]) assert(raw([...args,'--json'],candidate,1).includes('error'));
  });
  test('literal reservation retains mandatory STOP and never promotes a related edge',()=>{
    put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md','missing.md']}));
    try {
      const ordinary=brief(['src/ledger.js'],'compact',1), r=reserve(['src/ledger.js'],'compact',1);
      assertSameSelection(r,ordinary);assert.equal(r.selectionPolicy.state,'mandatory-blocked');
      assert(!r.ok&&r.selectionPolicy.reviewRequired);assert.deepEqual(r.selectionPolicy.reservedTaskPages,[]);
    } finally {put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md']}));}
    const file=owner('ledger'), original=fs.readFileSync(path.join(project,file),'utf8'), related='context/optional-relation.md';
    authoredPage(related,'module',['other/optional.txt'],initial,'Optional fixture detail','Optional concern');
    put(file,original.replace(/^---\n/,'---\nrelated: [../../optional-relation.md]\n'));
    try {
      const r=reserve(cross.inputs,'compact',2);
      assert.equal(r.selectionPolicy.state,'applied');assert.deepEqual(r.pages.map(p=>p.page).sort(),[owner('dispatch'),owner('ledger')]);
      assert(r.skipped.some(p=>p.page===related&&p.reason==='limit'),'related optional pointer was not accounted for');
      assert(!r.selectionPolicy.reservedTaskPages.includes(related));
    } finally {put(file,original);fs.unlinkSync(path.join(project,related));}
  });
  test('literal reservation stale exact owner keeps VERIFY rather than replacing trust with readiness',()=>{
    const file='context/stale-literal-owner.md';
    authoredPage(file,'module',['other/stale.js'],initial,'Synthetic stale contract requiring review','Synthetic stale contract');
    put(file,fs.readFileSync(path.join(project,file),'utf8').replace('status: active','status: stale'));
    try {
      const old=brief(['other/stale.js'],'standard',2), r=reserve(['other/stale.js'],'guided',1);
      assert.equal(r.selectionPolicy.state,'applied');assert.equal(r.routingCoverage.status,'declared-exact-selected');
      assert.deepEqual(r.pages.map(p=>p.page),[file]);assert(r.pages[0].verificationRequired&&r.pages[0].stale);
      assert.deepEqual(r.pages[0],old.pages.find(p=>p.page===file));assert(!r.ok);
    } finally {fs.unlinkSync(path.join(project,file));}
  });
  test('literal reservation falls back for malformed or unknown owner facets and lifecycle, including mandatory owners',()=>{
    const cases=[
      ['array-type','[module]','active'],['invalid-type','bad+facet','active'],['missing-type',null,'active'],
      ['array-status','module','[active]'],['unknown-status','module','current'],['missing-status','module',null],
    ];
    const fixture=(id,type,status)=>{
      const file='context/owner-'+id+'.md', selector='other/owner-'+id+'.js';
      authoredPage(file,type||'module',[selector],initial,'Synthetic exact declaration','Synthetic '+id);
      let text=fs.readFileSync(path.join(project,file),'utf8');
      if(type===null) text=text.replace(/^type:.*\n/m,'');
      text=status===null?text.replace(/^status:.*\n/m,''):text.replace('status: active','status: '+status);
      put(file,text);
      return {file,selector};
    };
    const bad=cases.map(args=>fixture(...args));
    const good=fixture('custom-current','custom-facet','in-progress');
    put('memory.md','# Synthetic cursor after facet lifecycle declarations\n');commit('Synthetic literal-owner lifecycle fixtures');
    for(const {file,selector} of bad) {
      const old=brief([selector],'compact',1), r=reserve([selector],'compact',1);
      assert(old.ok,'otherwise-ready malformed fixture not isolated: '+selector);
      assert.equal(find(old,selector).state,'unique-selected');
      assertSameSelection(r,old);assert.deepEqual(r.routingCoverage,old.routingCoverage,'ordinary diagnostic changed');
      assert.equal(r.selectionPolicy.state,'owner-metadata-unavailable');assert(r.selectionPolicy.reviewRequired&&!r.ok);
      assert.deepEqual(r.selectionPolicy.reservedTaskPages,[]);assert.equal(r.pages[0].page,file);
    }
    const exact=reserve([good.selector],'compact',1);
    assert.equal(exact.selectionPolicy.state,'applied');assert(exact.ok,'valid custom scalar facet should work');
    assert.deepEqual(exact.selectionPolicy.reservedTaskPages,[good.file]);
    const joint=[good.selector,bad[0].selector], old=brief(joint,'compact',2), r=reserve(joint,'compact',2);
    assertSameSelection(r,old);assert.deepEqual(r.selectionPolicy.reservedTaskPages,[]);
    assert.equal(r.selectionPolicy.state,'owner-metadata-unavailable');assert(!r.ok);
    put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md',bad[3].file]}));
    try {
      const ordinary=brief([bad[3].selector],'compact',1), mandatory=reserve([bad[3].selector],'compact',1);
      assert.equal(find(ordinary,bad[3].selector).literalDetails[0].placement,'orientation');
      assertSameSelection(mandatory,ordinary);assert.equal(mandatory.selectionPolicy.state,'owner-metadata-unavailable');
      assert(mandatory.selectionPolicy.reviewRequired&&!mandatory.ok);assert.deepEqual(mandatory.selectionPolicy.reservedTaskPages,[]);
    } finally {put('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md']}));}
  });
  test('local packet single explicit literal reports omitted exact owner without changing owners or hard caps',()=>{
    const query='src/ledger.js', opt={limit:1};
    const legacy=brief([query],'standard',1), r=packet(query,opt);
    assertLegacyReady(legacy);assertPacketSelection(r,legacy,opt);
    if (baseline) assert.deepEqual(r.owners,packet(query,opt,baseline).owners);
    assert(r.owners.some(p=>p.path==='context/a-broad-boundary.md'),'broad packet distractor did not win');
    assert.equal(r.route.routingCoverage.selectors[0].state,'unique-omitted');
    assert(!r.route.ready);assert.equal(r.request.limit,1);
    const args=['packet',query,'--packet-version','1','--profile','compact','--limit','1'];
    const output=raw([...args,'--json']), markdown=raw(args);
    assert.equal(r.sizes.jsonBytes,Buffer.byteLength(output));assert.equal(r.sizes.markdownBytes,Buffer.byteLength(markdown));
    assert(markdown.includes('unique-omitted')&&markdown.includes(owner('ledger')));
    for(const text of [output,markdown]) assert(!text.includes('INVENTED_PRIVATE_BODY'));
    assert(raw([...args,'--packet-bytes','256','--json'],candidate,1).includes('byte cap exceeded'));
    const prose=packet('review src/ledger.js');
    assert.equal(prose.route.routingCoverage.status,'not-applicable');
  });
  authoredPage('context/facet-api.md','api',['src/ledger.js'],initial);
  put('memory.md','# Synthetic cursor after facet declaration\n');commit('Synthetic multiple literal facets');
  test('multiple literal facets, glob-only, uncovered, keyword and unsafe selectors stay explicit and bounded',()=>{
    const r=brief(['src/ledger.js','src/glob-only.js','other/uncovered.ts'],'compact',2);
    const exact=find(r,'src/ledger.js');
    assert.equal(exact.state,'ambiguous-literal');
    assert.deepEqual(new Set(exact.literalDetails.map(p=>p.type)),new Set(['api','module']));
    assert.equal(find(r,'src/glob-only.js').state,'glob-only');
    assert.equal(find(r,'other/uncovered.ts').state,'uncovered');assert(!r.ok);
    const q=brief(['reconciliation'],'compact',4);
    assert.equal(q.routingCoverage.status,'not-applicable');assert.equal(q.routingCoverage.uniqueLiteralLowerBound,null);
    const unsafe=brief(['../PRIVATE_TEST_MARKER/.env'],'compact',4);
    assert.equal(unsafe.routingCoverage.status,'unknown');assert.equal(unsafe.routingCoverage.counts.unsafeSelectors,1);assert(!unsafe.ok);
    assert(!JSON.stringify(unsafe.routingCoverage).includes('PRIVATE_TEST_MARKER'));
    assert.deepEqual(unsafe.routingCoverage.selectors,[]);
    const over=brief(Array.from({length:17},(_,i)=>'src/request'+i+'.js'),'compact',4);
    assert(over.routingCoverage.truncated);assert.equal(over.routingCoverage.status,'unknown');assert.equal(over.routingCoverage.selectors.length,16);assert.equal(over.routingCoverage.counts.uniqueSelected,null);assert(!over.ok);
    assert(over.routingCoverage.requiresReview);assert.equal(over.routingCoverage.uniqueLiteralLowerBound,null);
    assert(over.routingCoverage.selectors.every(row=>row.state==='unknown'&&row.lowerBound));
  });
  test('ambiguous and glob-only declarations require review independently, even when every candidate is selected',()=>{
    for (const [selector,state,expectedLiterals,expectedGlobs] of [
      ['src/ledger.js','ambiguous-literal',2,1],['src/glob-only.js','glob-only',0,1],
    ]) {
      const legacy=brief([selector],'standard',8);
      assertLegacyReady(legacy);
      for (const profile of ['compact','guided']) {
        const r=brief([selector],profile,8);
        assertSameSelection(r,legacy);
        if (baseline) {
          const old=brief([selector],profile,8,6000,baseline);
          assert(old.ok,'otherwise-ready synthetic fixture not isolated: '+selector+' '+profile);
          assertSameSelection(r,old);
        }
        assert.equal(r.routingCoverage.status,'review-required');assert(r.routingCoverage.requiresReview);assert(!r.ok);
        const row=find(r,selector);
        assert.equal(row.state,state);assert.equal(row.literalCandidates,expectedLiterals);assert.equal(row.selectedLiterals,expectedLiterals);
        assert.equal(row.globCandidates,expectedGlobs);assert.equal(row.selectedGlobs,expectedGlobs);
        assert.equal(r.routingCoverage.semanticCompleteness,'not-assessed');
        const options={profile,limit:8}, after=packet(selector,options);
        assertPacketSelection(after,legacy,options);
        if (baseline) {
          const before=packet(selector,options,baseline);
          assert(before.route.ready,'otherwise-ready synthetic packet fixture not isolated');
          assert.deepEqual(after.owners,before.owners);assert.deepEqual(after.request,before.request);
        }
        assert(!after.route.ready&&!after.ok);assert.equal(after.route.routingCoverage.status,'review-required');
        assert.equal(after.route.routingCoverage.selectors[0].state,state);
      }
    }
  });
  test('literal reservation refuses ambiguous uncovered glob-only unsafe or truncated declarations',()=>{
    for (const inputs of [['src/ledger.js'],['src/glob-only.js'],['other/uncovered.ts'],['../PRIVATE_TEST_MARKER/.env'],Array.from({length:17},(_,i)=>'src/request'+i+'.js')]) {
      const ordinary=brief(inputs,'compact',2), r=reserve(inputs,'compact',2);
      assertSameSelection(r,ordinary);assert(!r.ok&&r.selectionPolicy.reviewRequired);
      assert(['unresolved-selectors','incomplete-scan'].includes(r.selectionPolicy.state));
      assert.deepEqual(r.selectionPolicy.reservedTaskPages,[]);assert(!JSON.stringify(r.selectionPolicy).includes('PRIVATE_TEST_MARKER'));
    }
  });
  test('malformed array facet type is serialized as null, never coerced or copied',()=>{
    const malformed='context/facet-malformed.md';
    authoredPage(malformed,'[module]',['src/ledger.js'],initial);
    put('memory.md','# Synthetic cursor after malformed facet type declaration\n');commit('Synthetic malformed non-string facet type');
    const r=brief(['src/ledger.js'],'compact',8), row=find(r,'src/ledger.js');
    assert.equal(r.routingCoverage.status,'review-required');assert(!r.ok);assert.equal(row.state,'ambiguous-literal');
    assert.equal(row.literalCandidates,3);assert.equal(row.selectedLiterals,3);
    assert.deepEqual(r.pages.find(p=>p.page===malformed).type,['module'],'fixture did not parse a non-string type');
    assert.equal(row.literalDetails.find(p=>p.page===malformed).type,null);
    assert(row.literalDetails.every(p=>p.type===null||typeof p.type==='string'));
    const p=packet('src/ledger.js',{limit:8});
    assert.equal(p.route.routingCoverage.selectors[0].literalDetails.find(p=>p.page===malformed).type,null);
    assert(!p.route.ready);assert.equal(p.route.routingCoverage.status,'review-required');
  });
  test('overlapping unique literal owner counted once, with existing hard budget unchanged',()=>{
    authoredPage('context/single-shared-owner.md','module',['other/a.js','other/b.js'],initial);
    put('memory.md','# Synthetic cursor after shared cover declaration\n');commit('Synthetic shared exact owner');
    const x=brief(['other/a.js','other/b.js'],'compact',1);
    assert.equal(x.routingCoverage.uniqueLiteralLowerBound.pages,1);assert.equal(x.routingCoverage.uniqueLiteralLowerBound.taskSlots,1);
    assert.equal(x.routingCoverage.counts.uniqueSelected,2);assert.equal(x.routingCoverage.status,'declared-exact-selected');
  });
  test('literal reservation medium fictional broad distractor retains both exact owners at unchanged cap',()=>{
    const medium=path.join(scratch,'medium');
    fs.mkdirSync(medium);
    writeEfficiencySource(medium,'medium');writeEfficiencyOwners(medium,'medium');
    function mediumPut(file,text){const abs=path.join(medium,file);fs.mkdirSync(path.dirname(abs),{recursive:true});fs.writeFileSync(abs,text);}
    mediumPut('context/index.md','# Synthetic medium index\n');
    mediumPut('memory.md','# Synthetic medium cursor\n');
    mediumPut('context/.ctx.json',JSON.stringify({alwaysRead:['context/index.md','memory.md']}));
    mediumPut('context/a-broad-boundary.md','---\ntitle: src ledger.js src dispatch.js overview\ntype: architecture\nstatus: active\nsummary: Synthetic local evidence\ncovers: [src/**]\nconfidence: inferred\n---\n\n# Synthetic broad overview\n\n## TL;DR\n- INVENTED_PRIVATE_BODY src ledger.js src ledger.js src ledger.js src ledger.js\n');
    function runMedium(opt=false) {
      const before=snapshot(medium);
      const args=['--import',guardFor(medium),candidate,'brief',...cross.inputs,'--profile','compact',...(opt?['--selection','literal-owners']:[]),'--limit','2','--budget','6000','--root',medium,'--json'];
      const r=spawnSync(process.execPath,args,{cwd:medium,env,encoding:'utf8',timeout:60000,maxBuffer:4*1024*1024});
      assert.ifError(r.error);assert.equal(r.status,0,r.stderr||r.stdout);assert.deepEqual(snapshot(medium),before,'medium read route altered source/wiki bytes');
      return JSON.parse(r.stdout);
    }
    const old=runMedium(), newer=runMedium(true);
    assert(old.pages.some(p=>p.page==='context/a-broad-boundary.md'));
    assert.equal(old.pages.filter(p=>[owner('dispatch'),owner('ledger')].includes(p.page)).length,1);
    assert.equal(newer.selectionPolicy.state,'applied');assert.deepEqual(newer.pages.map(p=>p.page).sort(),[owner('dispatch'),owner('ledger')]);
    assert.equal(newer.profile.limit,2);assert.equal(newer.budget,6000);assert(newer.estimatedTokens<=6000);
    assert(newer.pages.every(p=>p.verificationRequired));assert(!newer.ok,'selection must not promote inferred medium fixture evidence');
  });
  console.log('Recall diagnostics: '+passed+' passed ('+(selectionBaseline?'exact pre-selection baseline comparison':baseline?'exact pre-diagnostic baseline comparison':'standalone fixture')+')');
} finally {
  assert(path.basename(scratch).startsWith('ctx-recall-diagnostics-'));
  fs.rmSync(scratch,{recursive:true,force:true});
}
