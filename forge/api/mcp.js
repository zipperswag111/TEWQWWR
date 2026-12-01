module.exports=function(req,res){
res.setHeader('Cache-Control','no-store');
if(req.method==='GET'){return res.status(405).json({message:'Use MCP streamable HTTP POST.'})}
if(req.method!=='POST')return res.status(405).end();
const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
if(!b||b.jsonrpc!=='2.0')return res.status(400).json({error:'Invalid JSON-RPC request'});
if(b.id===undefined)return res.status(202).end();
const send=result=>res.status(200).json({jsonrpc:'2.0',id:b.id,result});
const error=(code,message)=>res.status(200).json({jsonrpc:'2.0',id:b.id,error:{code,message}});
const uri='ui://forge/studio.html';
const host=process.env.VERCEL_PROJECT_PRODUCTION_URL||process.env.VERCEL_URL;
const site=host&&/^[a-zA-Z0-9.-]+$/.test(host)?'https://'+host:null;
const valid=['skin','fabric','leather','metal','stone'];
switch(b.method){
case 'initialize':return send({protocolVersion:'2025-03-26',capabilities:{tools:{},resources:{}},serverInfo:{name:'Forge PBR Studio',version:'0.1.0'}});
case 'ping':return send({});
case 'tools/list':return send({tools:[{name:'open_texture_studio',description:'Open a local-browser procedural PBR material editor with an optional preset. Does not upload or modify a model on the server.',inputSchema:{type:'object',properties:{preset:{type:'string',enum:valid}},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false},_meta:{'openai/outputTemplate':uri,ui:{resourceUri:uri}}}]});
case 'tools/call':{if(b.params?.name!=='open_texture_studio')return error(-32602,'Unknown tool');const preset=valid.includes(b.params?.arguments?.preset)?b.params.arguments.preset:'skin';return send({structuredContent:{preset,studioUrl:site?site+'/?preset='+preset:null},content:[{type:'text',text:'Open Forge PBR Studio and upload a model in the viewer. Preset: '+preset+'.'}]})}
case 'resources/list':return send({resources:[{uri,name:'Forge PBR Studio',mimeType:'text/html+skybridge'}]});
case 'resources/templates/list':return send({resourceTemplates:[]});
case 'resources/read':{if(b.params?.uri!==uri)return error(-32602,'Unknown resource');if(!site)return error(-32603,'Production URL is unavailable');const html='<!doctype html><html><body style="margin:0"><iframe id="studio" title="Forge PBR Studio" src="'+site+'" style="width:100%;height:680px;border:0" sandbox="allow-scripts allow-same-origin allow-downloads" ></iframe><script>const p=window.openai?.toolOutput?.preset;if(["skin","fabric","leather","metal","stone"].includes(p))document.getElementById("studio").src+="?preset="+p;</script></body></html>';return send({contents:[{uri,mimeType:'text/html+skybridge',text:html,_meta:{'openai/widgetDescription':'Browser-based 3D material editor','openai/widgetCSP':{connect_domains:[site],resource_domains:[site],frame_domains:[site]},ui:{csp:{connectDomains:[site],resourceDomains:[site],frameDomains:[site]}}}}]})}
default:return error(-32601,'Method not found');
}};
