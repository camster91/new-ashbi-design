import {readBrief,validateBrief} from '../src/lib/enquiry.ts';
import {projectBriefMessage} from '../server/brief-message.mjs';

// The project brief form, handled entirely on Cloudflare. The server that used
// to own /api/enquiries is retired. Briefs are emailed to the studio inbox with
// Cloudflare Email Sending. Nothing is stored here, so the form may only say
// "received" once the email has been accepted.
export const ENQUIRY_PATH='/api/enquiries';
const FROM={email:'leads@billing.ashbi.ca',name:'Ashbi website'};
const MAX_BODY_BYTES=8192;

function reply(status,payload,headers={}){
  return new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
}

// Written by src/lib/lead-origin.ts; one short plain line or nothing.
function originLine(value){return typeof value==='string'?value.replace(/[^\w .,:\/-]/g,' ').slice(0,300).trim():'';}

// Stops reading as soon as the limit is passed, even with no Content-Length.
async function readLimited(request){
  const chunks=[];let size=0;
  if(request.body){
    const reader=request.body.getReader();
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>MAX_BODY_BYTES){await reader.cancel();return null;}
      chunks.push(value);
    }
  }
  const body=new Uint8Array(size);let offset=0;
  for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.byteLength;}
  return body;
}

export async function handleEnquiry(request,env={}){
  if(request.method!=='POST')return reply(405,{accepted:false},{Allow:'POST'});
  if(request.headers.get('origin')!==new URL(request.url).origin||!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return reply(403,{accepted:false});
  if(env.ENQUIRY_LIMIT){
    const {success}=await env.ENQUIRY_LIMIT.limit({key:request.headers.get('cf-connecting-ip')||'unknown'});
    if(!success)return reply(429,{accepted:false});
  }
  if(Number(request.headers.get('content-length'))>MAX_BODY_BYTES)return reply(413,{accepted:false});
  const body=await readLimited(request);
  if(!body)return reply(413,{accepted:false});
  let input;
  try{input=JSON.parse(new TextDecoder().decode(body));}catch{return reply(400,{accepted:false});}
  if(!input||typeof input!=='object'||Array.isArray(input))return reply(400,{accepted:false});
  // A hidden field catches simple form bots without collecting more visitor data.
  if(input.fax_number)return reply(200,{accepted:true});
  const brief=readBrief(input);
  if(Object.keys(validateBrief(brief)).length)return reply(400,{accepted:false});
  if(!env.EMAIL)return reply(503,{accepted:false});
  try{
    const {to,subject,replyTo,text}=projectBriefMessage({...brief,origin:originLine(input.origin)});
    await env.EMAIL.send({to,from:FROM,replyTo,subject,text});
  }catch(error){
    // Never log the brief itself.
    console.error('project brief email failed',error?.code||error?.name||'unknown');
    return reply(503,{accepted:false});
  }
  return reply(200,{accepted:true});
}
