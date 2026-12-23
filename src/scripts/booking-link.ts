/** After a brief is received, offer the studio's calendar as an optional next step. */
export function appendBookingLink(status:HTMLElement,url:string|undefined,onClick:()=>void){
  if(!url)return;
  const link=document.createElement('a');
  link.href=url;link.target='_blank';link.rel='noopener';link.textContent='Book a 30 minute call';
  link.addEventListener('click',onClick);
  status.append(' Want to talk sooner? ',link,'.');
}
