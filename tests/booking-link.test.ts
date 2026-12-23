import test from 'node:test';
import assert from 'node:assert/strict';
import {appendBookingLink} from '../src/scripts/booking-link.ts';

function fixture(t:{after:(fn:()=>void)=>void}){
  const original=Object.getOwnPropertyDescriptor(globalThis,'document');
  const listeners:Array<()=>void>=[];
  const link={href:'',target:'',rel:'',textContent:'',addEventListener:(_:string,fn:()=>void)=>{listeners.push(fn);}};
  Object.defineProperty(globalThis,'document',{value:{createElement:()=>link},configurable:true,writable:true});
  t.after(()=>{if(original)Object.defineProperty(globalThis,'document',original);else Reflect.deleteProperty(globalThis,'document');});
  const parts:unknown[]=[];
  const status={append:(...items:unknown[])=>{parts.push(...items);}} as unknown as HTMLElement;
  return {link,listeners,parts,status};
}

test('a received brief offers the booking page in a new tab and reports the click',t=>{
  const {link,listeners,parts,status}=fixture(t);
  let clicks=0;
  appendBookingLink(status,'https://calendar.example/booking',()=>{clicks++;});
  assert.deepEqual(parts,[' Want to talk sooner? ',link,'.']);
  assert.equal(link.href,'https://calendar.example/booking');
  assert.equal(link.target,'_blank');
  assert.equal(link.rel,'noopener');
  assert.equal(link.textContent,'Book a 30 minute call');
  listeners.forEach(listener=>listener());
  assert.equal(clicks,1);
});

test('no booking page means no dead link',t=>{
  const {parts,status}=fixture(t);
  appendBookingLink(status,undefined,()=>{});
  assert.deepEqual(parts,[]);
});
