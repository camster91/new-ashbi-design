export function projectBriefMessage(brief){
  return {
    to:'hello@ashbi.ca',
    subject:'New Ashbi project brief',
    replyTo:brief.email,
    text:[
      ['Name',brief.name],['Email',brief.email],['Service',brief.service],
      ['Company',brief.company||'—'],['Website',brief.website||'—'],
      ['Timing',brief.timing||'—'],['Monthly option',/^(20|40|80)-hours$/.test(brief.plan||'')?brief.plan.replace('-hours',' hours per month'):'—'],['Campaign',brief.campaign||'Direct enquiry'],['Project reference',brief.project||'—'],['Project',brief.description],
      ...(brief.origin?[['How they found you',brief.origin]]:[]),
    ].map(([label,value])=>`${label}: ${value}`).join('\n\n'),
  };
}
