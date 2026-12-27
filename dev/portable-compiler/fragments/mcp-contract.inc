/* ---- MCP read-only JSON-RPC newline stdio */
const MCP_VERSIONS = ['2025-03-26', '2024-11-05'];
const MCP_LIMIT = 256 * 1024;
const MCP_TOOLS = [
  { name:'brief', description:'Route a task through current project context; source pages remain canonical.', inputSchema:{type:'object',properties:{query:{type:'string'},limit:{type:'integer'},symbols:{type:'boolean'}},required:['query'],additionalProperties:false}, annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false} },
  ...['status','facts'].map((name) => ({name,description:'Read current project ' + name + '.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}})),
  {name:'search',description:'Read-only canonical or derived index lookup.',inputSchema:{type:'object',properties:{query:{type:'string'},limit:{type:'integer'}},required:['query'],additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false}},
];
function mcpArguments(name, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('arguments must be an object');
  const keys = name === 'brief' ? ['query','limit','symbols'] : name === 'search' ? ['query','limit'] : [];
  if (Object.keys(args).some((k) => !keys.includes(k))) throw new Error('unknown tool argument');
  if (keys.includes('query') && (typeof args.query !== 'string' || !args.query.trim() || args.query.length > 1000 || /[\x00-\x1f]/.test(args.query))) throw new Error('query must be a nonempty bounded string');
  if (args.limit !== undefined && (!Number.isSafeInteger(args.limit) || args.limit < 1 || args.limit > 20)) throw new Error('limit must be 1..20');
  if (args.symbols !== undefined && typeof args.symbols !== 'boolean') throw new Error('symbols must be boolean');
  return args;
}
