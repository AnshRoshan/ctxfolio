#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const source = fileURLToPath(new URL('../scripts/ctx.mjs', import.meta.url));
const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-packet-')));
const home = path.join(root, 'fixture-home');
fs.mkdirSync(home);
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => /^(PATH|PATHEXT|COMSPEC|SYSTEMROOT|WINDIR|TMP|TEMP|TMPDIR|LANG|LC_ALL)$/i.test(key)));
Object.assign(env, { HOME: home, USERPROFILE: home });
const cli = path.join(root, 'context', 'ctx.mjs');
const config = path.join(root, 'context', '.ctx.json');
const fixtureConfig = {alwaysRead:['context/index.md','memory.md'],briefProfile:'guided'};
const ownerBody = 'INVENTED_PRIVATE_BODY_NOT_COPIED_TO_PACKET';
const rawBody = 'INVENTED_RAW_EVIDENCE_NOT_COPIED';
function put(file,text) {
  const abs=path.join(root,file);
  fs.mkdirSync(path.dirname(abs), {recursive:true});
  fs.writeFileSync(abs,text);
}
function run(args,input) {
  const r=spawnSync(process.execPath,[cli,...args,'--root',root],{cwd:root,env,input,encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024,windowsHide:true});
  assert.ifError(r.error);
  return {code:r.status,out:r.stdout,err:r.stderr};
}
function good(args,input) {
  const r=run(args,input);
  assert.equal(r.code,0,r.err||r.out);
  assert.equal(r.err,'');
  return r.out;
}
function reject(args, re) {
  const r=run(args);
  assert.notEqual(r.code,0);
  const data=JSON.parse(r.out);
  assert.match(data.error,re);
  assert(!r.out.includes(rawBody));
}
function snapshot(dir) {
  return fs.readdirSync(dir).sort().map(name=>{
    const f=path.join(dir,name), st=fs.lstatSync(f);
    return st.isDirectory() ? [name,snapshot(f)] : [name,createHash('sha256').update(fs.readFileSync(f)).digest('hex'),st.mtimeMs];
  });
}
const query='src/auth/session.ts';
const packetArgs=(profile='compact')=>['packet',query,'--packet-version','1','--profile',profile];
const rpc=(id,method,params)=>({jsonrpc:'2.0',id,method,...(params===undefined?{}:{params})});
const initialize=rpc(1,'initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'synthetic',version:'1'}});
const acknowledged={jsonrpc:'2.0',method:'notifications/initialized'};
const tool=(id,name,args)=>rpc(id,'tools/call',{name,arguments:args});
function exchange(args, frames) {
  return good(['mcp',...args],frames.map(f=>JSON.stringify(f)).join('\n')+'\n').trimEnd().split('\n').map(line=>{
    assert(Buffer.byteLength(line)<=256*1024);
    return JSON.parse(line);
  });
}
let passed=0;
function test(name,fn) { fn(); passed++; console.log('ok '+name); }
try {
  put('AGENTS.md','# Synthetic policy\n');
  put('memory.md','# Synthetic cursor\n');
  put('context/.ctx.json',JSON.stringify(fixtureConfig));
  put('context/index.md','# Synthetic index\n');
  put('context/owner.md', '---\ntitle: Auth owner\ntype: module\nstatus: active\nsummary: Synthetic authentication owner\nupdated: 2026-12-27\ncovers: [src/auth/**]\nconfidence: inferred\n---\n\n# Auth owner\n\n## TL;DR\n\n- '+ownerBody+'\n');
  put('context/raw/private.md',rawBody);
  put('src/auth/session.ts','export const session = true;\n');
  fs.copyFileSync(source,cli);
  const before=snapshot(root);
  let compact;
  test('native Markdown and JSON serialize the same versioned canonical evidence within exact byte caps',()=>{
    let prior;
    for(const profile of ['compact','guided']){
      const json=good([...packetArgs(profile),'--json']);
      const data=JSON.parse(json), markdown=good(packetArgs(profile));
      assert.equal(data.command,'packet');
      assert.equal(data.schemaVersion,1);
      assert.equal(data.kind,'ctxfolio-context-packet');
      assert.equal(data.authority,'evidence-pointers-only');
      assert.equal(data.request.profile,profile);
      assert.equal(data.request.version,1);
      assert.equal(data.request.maxBytes,16384);
      assert.equal(data.sizes.jsonBytes,Buffer.byteLength(json));
      assert.equal(data.sizes.markdownBytes,Buffer.byteLength(markdown));
      assert.equal(JSON.stringify(data)+'\n',json);
      assert.equal(data.policy.path,'AGENTS.md');
      assert.equal(data.policy.nativeLoader,'not verified');
      assert.deepEqual(data.orientation.map(x=>x.path),['context/index.md','memory.md']);
      assert(data.owners.some(x=>x.path==='context/owner.md'&&x.verificationRequired));
      for(const row of [...data.orientation,...data.owners]) assert(markdown.includes(JSON.stringify(row.path)));
      for(const text of [json,markdown]) {
        assert(!text.includes(ownerBody)&&!text.includes(rawBody));
        assert(!text.includes(root));
      }
      assert.equal(markdown.includes('1. Read the canonical policy'),profile==='guided');
      assert(markdown.includes('ctx rules'));
      assert(markdown.includes('not model tokenization'));
      if(prior){
        assert.deepEqual(prior.orientation,data.orientation);
        assert.deepEqual(prior.owners,data.owners);
        assert.deepEqual(prior.route,data.route);
      }
      if(profile==='compact')compact=data;
      prior=data;
    }
    const syntax='check [inert](https://example.invalid) `quoted`';
    const rendered=good(['packet',syntax,'--packet-version','1','--profile','compact']);
    assert(rendered.includes('Task selector (quoted data): `` '+JSON.stringify(syntax)+' ``'), 'task selector was not rendered as inert Markdown code data');
  });
  test('packet failures identify version, profile, size, scope and unsafe pointer requests',()=>{
    reject(['packet',query,'--profile','compact','--json'],/version/);
    reject(['packet',query,'--packet-version','2','--profile','compact','--json'],/version/);
    reject(['packet',query,'--packet-version','1','--json'],/profile/);
    reject([...packetArgs('standard'),'--json'],/profile/);
    reject([...packetArgs(),'--packet-bytes','256','--json'],/byte cap exceeded/);
    reject([...packetArgs(),'--packet-bytes','65537','--json'],/packet-bytes/);
    reject([...packetArgs(),'--limit','21','--json'],/limit/);
    reject([...packetArgs(),'--budget','20001','--json'],/budget/);
    reject([...packetArgs(),'--write','--json'],/usage/);
    reject([...packetArgs(),'--federate','--json'],/federate/);
    reject(['brief',query,'--packet-version','1','--json'],/packet options/);
    reject(['brief',query,'--packets','--json'],/packets/);
    reject([...packetArgs(),'--max-bytes','1024','--json'],/max-bytes requires ctx federation brief/);
    reject(['brief',query,'--max-bytes','1024','--json'],/max-bytes requires ctx federation brief/);
    reject(['search',query,'--federate','--max-bytes','1024','--json'],/max-bytes requires ctx federation brief/);
    reject(['federation','brief',query,'--budget','1000','--packet-bytes','1024','--json'],/packet options/);
    reject(['federation','brief',query,'--budget','1000','--packet-version','1','--json'],/packet options/);
    const tiny=JSON.parse(good([...packetArgs(),'--budget','0','--json']));
    assert(tiny.route.budgetExceeded&&!tiny.route.ready&&tiny.owners.length===0&&tiny.orientation.length===2);
    assert(good([...packetArgs(),'--budget','0']).includes('STOP:'));
  });
  test('default MCP four-tool schema unchanged, packet opt-in exact JSON roundtrip',()=>{
    const defaultReplies=exchange([], [initialize,acknowledged,rpc(2,'tools/list'),tool(3,'packet',{query,version:1,profile:'compact'})]);
    assert.deepEqual(defaultReplies[1].result.tools.map(t=>t.name).sort(),['brief','facts','search','status']);
    assert.equal(defaultReplies[2].result.isError,true);
    const opts=exchange(['--packets'],[initialize,acknowledged,rpc(2,'tools/list'),tool(3,'packet',{query,version:1,profile:'compact'}),tool(4,'brief',{query})]);
    assert.deepEqual(opts[1].result.tools.filter(t=>t.name!=='packet'),defaultReplies[1].result.tools);
    const declared=opts[1].result.tools.find(t=>t.name==='packet');
    assert.equal(declared.inputSchema.additionalProperties,false);
    assert.deepEqual(declared.inputSchema.required,['query','version','profile']);
    assert.deepEqual(declared.annotations,{readOnlyHint:true,destructiveHint:false,openWorldHint:false});
    assert.equal(opts[2].result.isError,false);
    const output=opts[2].result.content[0].text;
    const decoded=JSON.parse(output);
    assert.deepEqual(decoded,compact);
    // A valid transport response can still require verification before action.
    assert.equal(decoded.ok,false);
    assert.equal(decoded.route.ready,false);
    assert.equal(Buffer.byteLength(output+'\n'),compact.sizes.jsonBytes);
    assert.equal(opts[3].result.isError,false);
    const brief=JSON.parse(opts[3].result.content[0].text);
    assert(!('profile' in brief)&&!('handoff' in brief),'legacy MCP profile contract changed');
  });
  test('opt-in MCP refuses unknown, unsupported, over-limit and scope-changing inputs',()=>{
    const cases=[
      {query,version:2,profile:'guided'}, {query,version:1,profile:'standard'},
      {query,version:1,profile:'guided',maxBytes:256}, {query,version:1,profile:'guided',maxBytes:65537},
      {query,version:1,profile:'guided',root:'../other'}, {query,version:1,profile:'guided',federate:true},
      {query,version:1,profile:'guided','max-bytes':1024},
      {query,version:1,profile:'guided',budget:'100'}, {query:'--federate',version:1,profile:'guided'},
      {query,profile:'guided'}, {query,version:1,profile:'guided',limit:21},
    ];
    const replies=exchange(['--packets'],[initialize,acknowledged,...cases.map((x,i)=>tool(i+2,'packet',x))]);
    for(const reply of replies.slice(1)) assert.equal(reply.result.isError,true,JSON.stringify(reply));
  });
  assert.deepEqual(snapshot(root),before,'packet or MCP altered fixture files');
  test('explicit scoped agent packet preserves its own cursor without copying cursor bodies',()=>{
    put('context/agents/reviewer/MEMORY.md','# Synthetic scoped cursor body');
    put('context/team.json',JSON.stringify({schema:1,agents:{reviewer:{cursor:'context/agents/reviewer/MEMORY.md',briefProfile:'guided'}},ownership:[]}));
    const agentBefore=snapshot(root);
    const local=JSON.parse(good([...packetArgs(),'--agent','reviewer','--json']));
    assert.deepEqual(local.orientation.map(row=>row.path),['context/index.md','context/agents/reviewer/MEMORY.md']);
    assert.equal(local.request.profile,'compact');
    assert(!JSON.stringify(local).includes('Synthetic scoped cursor body'));
    const replies=exchange(['--packets','--agent','reviewer'],[initialize,acknowledged,tool(2,'packet',{query,version:1,profile:'compact'})]);
    assert.equal(replies[1].result.isError,false);
    assert.deepEqual(JSON.parse(replies[1].result.content[0].text),local);
    assert.deepEqual(snapshot(root),agentBefore);
  });
  test('packet uses explicitly imported delegated symbol evidence without executing a tool',()=>{
    put('tags.jsonl',JSON.stringify({_type:'tag',name:'SyntheticNeedle',path:'src/auth/session.ts',line:1,kind:'function'})+'\n');
    const imported=JSON.parse(good(['symbols','import','--from','tags.jsonl','--format','ctags','--json']));
    assert.equal(imported.imported,1);
    const symbolsBefore=snapshot(root);
    const local=JSON.parse(good(['packet','SyntheticNeedle','--packet-version','1','--profile','compact','--symbols','--json']));
    assert(local.request.symbols&&local.owners.some(row=>row.path==='context/owner.md'));
    assert.deepEqual(snapshot(root),symbolsBefore,'packet re-imported or modified delegated evidence');
    assert(good(['packet','SyntheticNeedle','--packet-version','1','--profile','compact','--symbols']).includes('existing import only'));
  });
  test('unverified mandatory orientation prompts an explicit packet STOP',()=>{
    fs.writeFileSync(config,JSON.stringify({...fixtureConfig,alwaysRead:['context/index.md','memory.md','context/owner.md']}));
    try {
      const data=JSON.parse(good([...packetArgs(),'--json']));
      assert(!data.ok&&!data.route.ready);
      assert(data.orientation.some(row=>row.path==='context/owner.md'&&row.verificationRequired));
      assert(good(packetArgs()).includes('STOP:'),'mandatory unverified evidence was not an explicit STOP');
    } finally { fs.writeFileSync(config,JSON.stringify(fixtureConfig)); }
  });
  test('packet private orientation and noncanonical custom exclusions fail before exporting pointers',()=>{
    fs.writeFileSync(config,JSON.stringify({...fixtureConfig,alwaysRead:['context/raw/private.md']}));
    reject([...packetArgs(),'--json'],/safe project-relative non-private Markdown/);
    fs.writeFileSync(config,JSON.stringify({...fixtureConfig,alwaysRead:['../outside.md']}));
    reject([...packetArgs(),'--json'],/safe project-relative/);
    fs.writeFileSync(config,JSON.stringify({...fixtureConfig,pageExcludes:[]}));
    reject([...packetArgs(),'--json'],/safe project-relative non-private Markdown/);
    fs.writeFileSync(config,JSON.stringify(fixtureConfig));
    fs.renameSync(path.join(root,'AGENTS.md'),path.join(root,'POLICY-SAVED.md'));
    const missing=JSON.parse(good([...packetArgs(),'--json']));
    assert(missing.policy.missing&&!missing.route.ready);
    assert(good(packetArgs()).includes('STOP:'));
    fs.renameSync(path.join(root,'POLICY-SAVED.md'),path.join(root,'AGENTS.md'));
  });
  test('unconfigured cursor preflight rejects aliases before implicit packet cursor read; absent cursor stays advisory',()=>{
    // Cursor validation is not conditional on its inclusion in alwaysRead.
    // Use an invented regular file and hardlinked default/scoped cursor.
    const outside=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'ctx-packet-cursor-link-')));
    const target=path.join(outside,'fixture.md'), denied=path.join(outside,'denied.txt'), hook=path.join(outside,'guard.mjs');
    fs.writeFileSync(target,'SyntheticUnconfiguredCursorBody');
    const memory=path.join(root,'memory.md'), saved=path.join(root,'MEMORY-SAVED.md'), scoped=path.join(root,'context/agents/reviewer/MEMORY.md');
    fs.mkdirSync(path.dirname(scoped),{recursive:true});
    const previousScoped=fs.existsSync(scoped)?fs.readFileSync(scoped):null;
    const oldOptions=env.NODE_OPTIONS;
    fs.renameSync(memory,saved);
    fs.writeFileSync(config,JSON.stringify({...fixtureConfig,alwaysRead:['context/index.md']}));
    try {
      const missing=JSON.parse(good([...packetArgs(),'--json']));
      assert.deepEqual(missing.orientation.map(p=>p.path),['context/index.md']);
      assert(missing.route.cursorWarnings>0,'missing unconfigured cursor remains an ordinary advisory');
      fs.writeFileSync(hook,`
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const cursors=new Set(${JSON.stringify([memory,scoped])}),denied=${JSON.stringify(denied)};
const append=fs.appendFileSync.bind(fs);
for(const name of ['readFileSync','openSync']){const original=fs[name];fs[name]=function(value,...args){const f=value instanceof URL&&value.protocol==='file:'?fileURLToPath(value):typeof value==='string'?value:null;if(f&&cursors.has(path.resolve(f))){append(denied,'body-read\\n');throw new Error('synthetic cursor body read denied');}return original.call(this,value,...args);};}
`);
      env.NODE_OPTIONS=(oldOptions?oldOptions+' ':'')+'--import='+pathToFileURL(hook).href;
      fs.linkSync(target,memory);
      reject([...packetArgs(),'--json'],/regular single-link file/);
      assert(!fs.existsSync(denied),'default cursor body was read before packet preflight');
      const replies=exchange(['--packets'],[initialize,acknowledged,tool(2,'packet',{query,version:1,profile:'compact'})]);
      assert.equal(replies[1].result.isError,true);
      assert.match(replies[1].result.content[0].text,/single-link file/);
      assert(!fs.existsSync(denied),'MCP cursor body was read before packet preflight');
      fs.unlinkSync(memory);fs.renameSync(saved,memory);
      put('context/team.json',JSON.stringify({schema:1,agents:{reviewer:{cursor:'context/agents/reviewer/MEMORY.md'}},ownership:[]}));
      if(fs.existsSync(scoped))fs.unlinkSync(scoped);
      fs.linkSync(target,scoped);
      reject([...packetArgs(),'--agent','reviewer','--json'],/regular single-link file/);
      assert(!fs.existsSync(denied),'scoped cursor body was read before packet preflight');
      const agentReplies=exchange(['--packets','--agent','reviewer'],[initialize,acknowledged,tool(3,'packet',{query,version:1,profile:'compact'})]);
      assert.equal(agentReplies[1].result.isError,true);
      assert.match(agentReplies[1].result.content[0].text,/single-link file/);
      assert(!fs.existsSync(denied));
    } finally {
      if(oldOptions===undefined)delete env.NODE_OPTIONS;else env.NODE_OPTIONS=oldOptions;
      if(fs.existsSync(saved)){if(fs.existsSync(memory))fs.unlinkSync(memory);fs.renameSync(saved,memory);}
      if(fs.existsSync(scoped))fs.unlinkSync(scoped);
      if(previousScoped!==null)fs.writeFileSync(scoped,previousScoped);
      fs.writeFileSync(config,JSON.stringify(fixtureConfig));
      assert(path.basename(outside).startsWith('ctx-packet-cursor-link-'));fs.rmSync(outside,{recursive:true,force:true});
    }
  });
} finally {
  assert(path.basename(root).startsWith('ctx-packet-'));
  fs.rmSync(root,{recursive:true,force:true});
}
console.log('Context packet: '+passed+' passed, 0 failed');
