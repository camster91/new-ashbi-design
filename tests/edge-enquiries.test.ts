import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handleRequest} from '../edge/worker.mjs';

const url='https://www.ashbi.ca/api/enquiries';
const valid={name:'Isolated Visitor',email:'visitor@example.test',service:'branding',description:'A café project 🧪 for a local test.',company:'Example Studio',website:'example.test',timing:'Next quarter',campaign:'shopify-design',project:'chef-tanya',plan:'',fax_number:''};
const noFetch=async()=>{throw Error('the retired server must not be contacted');};
function mailbox(fail=false){const sent:any[]=[];return {sent,env:{EMAIL:{send:async(message:any)=>{if(fail)throw Error('offline');sent.push(message);return {messageId:'test'};}}}};}
const post=(body:unknown,headers:Record<string,string>={})=>new Request(url,{method:'POST',headers:{origin:'https://www.ashbi.ca','content-type':'application/json',...headers},body:typeof body==='string'?body:JSON.stringify(body)});

test('a valid brief is emailed to the studio with the visitor as reply-to',async()=>{
  const {sent,env}=mailbox();
  const response=await handleRequest(post(valid),noFetch,env);
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-type')||'',/application\/json/);
  assert.deepEqual(await response.json(),{accepted:true});
  assert.equal(sent.length,1);
  assert.equal(sent[0].to,'hello@ashbi.ca');
  assert.equal(sent[0].from.email,'leads@billing.ashbi.ca');
  assert.equal(sent[0].replyTo,'visitor@example.test');
  assert.equal(sent[0].subject,'New Ashbi project brief');
  assert.match(sent[0].text,/A café project 🧪 for a local test\./);
  assert.match(sent[0].text,/Campaign: shopify-design/);
});
test('a brief is never reported as received when the email fails or email is not set up',async()=>{
  for(const env of [mailbox(true).env,{}]){
    const response=await handleRequest(post(valid),noFetch,env);
    assert.equal(response.status,503);assert.deepEqual(await response.json(),{accepted:false});
  }
});
test('invalid, oversized, cross-site and non-JSON requests send nothing',async()=>{
  const {sent,env}=mailbox();
  const cases:[Request,number][]=[
    [post({...valid,email:'no'}),400],[post({}),400],[post('nope'),400],[post([]),400],
    [post({...valid,description:'x'.repeat(9000)}),413],
    [post(valid,{origin:'https://elsewhere.test'}),403],[post(valid,{'content-type':'text/plain'}),403],
    [new Request(url),405],
  ];
  for(const [request,status] of cases)assert.equal((await handleRequest(request,noFetch,env)).status,status);
  assert.equal(sent.length,0);
});
test('the hidden bot field is quietly accepted and never emailed',async()=>{
  const {sent,env}=mailbox();
  const response=await handleRequest(post({...valid,fax_number:'spam'}),noFetch,env);
  assert.deepEqual(await response.json(),{accepted:true});assert.equal(sent.length,0);
});
test('repeated submissions from one visitor are limited',async()=>{
  const {sent,env}=mailbox();
  const response=await handleRequest(post(valid,{'cf-connecting-ip':'203.0.113.9'}),noFetch,{...env,ENQUIRY_LIMIT:{limit:async({key}:{key:string})=>({success:key!=='203.0.113.9'})}});
  assert.equal(response.status,429);assert.equal(sent.length,0);
});
