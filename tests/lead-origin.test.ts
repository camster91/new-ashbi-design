import test from 'node:test';
import assert from 'node:assert/strict';
import {describeOrigin} from '../src/lib/lead-origin.ts';
import {handleEnquiry} from '../edge/enquiries.mjs';
import {projectBriefMessage} from '../server/brief-message.mjs';

test('describes where a visit started without copying the full address',()=>{
  assert.equal(describeOrigin('https://www.ashbi.ca/work/','https://www.google.com/search?q=private+words'),'Site: google.com, First page: /work/');
  assert.equal(describeOrigin('https://www.ashbi.ca/?utm_source=clutch&email=a@b.ca',''),'Campaign: clutch, First page: /');
  assert.equal(describeOrigin('https://www.ashbi.ca/contact/','https://ashbi.ca/'),'Typed the address or unknown, First page: /contact/');
});
const brief={name:'Isolated Visitor',email:'visitor@example.test',service:'branding',description:'A fabricated project.'};
const post=(body:object)=>new Request('https://www.ashbi.ca/api/enquiries',{method:'POST',headers:{origin:'https://www.ashbi.ca','content-type':'application/json'},body:JSON.stringify(body)});
test('the studio email says how the visitor found the site',async()=>{
  const sent:{text:string}[]=[];const env={EMAIL:{send:async(m:{text:string})=>{sent.push(m);}}};
  assert.equal((await handleEnquiry(post({...brief,origin:'Site: google.com, First page: /work/'}),env)).status,200);
  assert.match(sent[0].text,/How they found you: Site: google\.com, First page: \/work\//);
  assert.equal((await handleEnquiry(post({...brief,origin:'x'.repeat(900)+'\r\nBcc: a@b.test'}),env)).status,200);
  assert.ok(!/Bcc/.test(sent[1].text));
  assert.equal((await handleEnquiry(post({...brief,origin:{a:1}}),env)).status,200);
  assert.ok(!/How they found you/.test(sent[2].text));
});
test('briefs without an origin read as before',()=>assert.ok(!/How they found you/.test(projectBriefMessage(brief).text)));
test('an oversized streamed brief is dropped without reading all of it',async()=>{
  let pulled=0;
  const body=new ReadableStream({pull(c){pulled++;if(pulled>1000)c.close();else c.enqueue(new Uint8Array(4096));}});
  const request=new Request('https://www.ashbi.ca/api/enquiries',{method:'POST',headers:{origin:'https://www.ashbi.ca','content-type':'application/json'},body,duplex:'half'} as RequestInit);
  assert.equal((await handleEnquiry(request,{})).status,413);
  assert.ok(pulled<10);
});
