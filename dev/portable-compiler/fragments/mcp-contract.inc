/* ---- MCP read-only JSON-RPC newline stdio */
// Initialize-based MCP only, newest implemented revision first.
const MCP_VERSIONS = ['2025-03-26', '2024-11-05'];
const MCP_LIMIT = 256 * 1024;
function negotiateLegacyMcpVersion(params) {
  const offered = params?.protocolVersion;
  if (!params || typeof params !== 'object' || Array.isArray(params) ||
      typeof offered !== 'string' || offered.length !== 10 || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(offered) ||
      offered.startsWith('0000-')) return null;
  // Reject impossible dates rather than letting Date normalize them.
  const date = new Date(offered + 'T00:00:00Z');
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== offered) return null;
  // Legacy MCP offers a revision it actually implements. An unsupported offer
  // never expands capabilities or advertises modern discovery/per-request MCP.
  return MCP_VERSIONS.includes(offered) ? offered : MCP_VERSIONS[0];
}
const MCP_TOOLS = [
  { name:'brief', description:'Route a task through current project context; source pages remain canonical.', inputSchema:{type:'object',properties:{query:{type:'string'},limit:{type:'integer'},symbols:{type:'boolean'}},required:['query'],additionalProperties:false}, annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false} },
  ...['status','facts'].map((name) => ({name,description:'Read current project ' + name + '.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}})),
  {name:'search',description:'Read-only canonical or derived index lookup.',inputSchema:{type:'object',properties:{query:{type:'string'},limit:{type:'integer'}},required:['query'],additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}},
];
const MCP_PACKET_TOOL = {
  name:'packet', description:'Explicit version-1 local context pointer packet; no foreign or executable instructions.',
  inputSchema:{type:'object',properties:{
    query:{type:'string',minLength:1,maxLength:1000},version:{type:'integer',enum:[PACKET_VERSION]},
    profile:{type:'string',enum:PACKET_PROFILES},limit:{type:'integer',minimum:1,maximum:PACKET_MAX_PAGES},
    budget:{type:'integer',minimum:0,maximum:PACKET_MAX_PAGE_BUDGET},maxBytes:{type:'integer',minimum:256,maximum:PACKET_MAX_BYTES},
    symbols:{type:'boolean'}},required:['query','version','profile'],additionalProperties:false},
  annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false},
};
const mcpTools = () => flags.packets ? [...MCP_TOOLS, MCP_PACKET_TOOL] : MCP_TOOLS;
function mcpArguments(name, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('arguments must be an object');
  if (name === 'packet') {
    if (Object.keys(args).some(k=>!['query','version','profile','limit','budget','maxBytes','symbols'].includes(k))) throw new Error('unknown packet tool argument');
    return packetRequest(args.query, args);
  }
  const keys = name === 'brief' ? ['query','limit','symbols'] : name === 'search' ? ['query','limit'] : [];
  if (Object.keys(args).some((k) => !keys.includes(k))) throw new Error('unknown tool argument');
  if (keys.includes('query') && (typeof args.query !== 'string' || !args.query.trim() || args.query.length > 1000 || /[\x00-\x1f]/.test(args.query))) throw new Error('query must be a nonempty bounded string');
  if (args.limit !== undefined && (!Number.isSafeInteger(args.limit) || args.limit < 1 || args.limit > 20)) throw new Error('limit must be 1..20');
  if (args.symbols !== undefined && typeof args.symbols !== 'boolean') throw new Error('symbols must be boolean');
  return args;
}
