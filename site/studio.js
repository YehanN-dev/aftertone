'use strict';
const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
function el(tag, text='', cls=''){
  const node=document.createElement(tag);node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
window.addEventListener('error',()=>$('#error').hidden=false);
const examples=[
  ['Coffee','You remembered my coffee orderrr! 🥹','Thank you for remembering my coffee order. I really appreciate it.'],
  ['Good news','WE DID IT!!! I am so proud of us 💗','I’m pleased to confirm that our proposal was accepted. Thank you for your work.'],
  ['Checking in','Heyyy, are we still on for tomorrow?','Could you please confirm whether tomorrow’s meeting is going ahead?'],
  ['A pause','Okay... I guess we can try again.','Perhaps we could revisit the report tomorrow.']
];
const audiences=['everyday','professional'];
const nameOf=x=>x==='everyday'?'Everyday':'Professional';
let context='everyday', scenario=0, chosen='', samples=[], active, locked=false;
const draft=$('#draft');
const draw=makeRibbon($('#wave'),$('#pause'));
const t=(selector,value)=>$(selector).textContent=value;
const pressed=(button,state)=>button.setAttribute('aria-pressed',String(state));
const cueCard=cue=>{
  const box=el('details'), heading=el('summary',cue.title);
  heading.append(el('b',cue.mark));box.append(heading,el('p',cue.why));return box;
};
const sampleCount=mode=>samples.filter(s=>s.context===mode).length;
function personal(){
  const near=Tone.nearest(active.features,context,samples);
  const count=sampleCount(context);
  let note='Save '+(3-count)+' more '+nameOf(context).toLowerCase()+' example'+(count===2?'':'s')+' to compare your own patterns.';
  if (near) note=near.label ? near.votes+' of your '+near.total+' closest examples were labelled '+near.label.toLowerCase()+'.' :
    near.far?'This pattern is different from your saved examples.':'Your closest examples have no majority label.';
  t('#personal',active.empty?'Write a message to compare it with your voice.':note);
}
function update(){
  locked=false;chosen='';
  active=Tone.analyse(draft.value,context);
  for(const b of all('[data-mode]')) pressed(b,b.dataset.mode===context);
  for(const b of all('#labels button')){pressed(b,false);b.disabled=active.empty;}
  $('#add').disabled=true;$('#clear').disabled=!draft.value;
  t('#hint',active.words+' word'+(active.words===1?'':'s')+'  ·  '+draft.value.length+' / 800');
  t('#reading',active.title);t('#note',active.note);
  t('#saved','Only the cue counts and your label are kept in memory.');
  $('#cues').replaceChildren(...active.cues.map(cueCard));
  if(active.empty) $('#cues').append(el('p','Your writing cues will appear here.'));
  draw(active);personal();
}
function loadExample(i){
  scenario=i;draft.value=examples[i][context==='everyday'?1:2];update();
}
for(const b of all('[data-mode]')) b.onclick=()=>{
  if(b.dataset.mode===context) return;
  const demo=draft.value===examples[scenario][context==='everyday'?1:2];
  context=b.dataset.mode;
  if(demo) loadExample(scenario);else update();
};
examples.forEach(([label],i)=>{
  const b=el('button',label);b.onclick=()=>loadExample(i);$('#examples').append(b);
});
for(const label of Tone.labels){
  const b=el('button',label);
  b.onclick=()=>{
    chosen=label;
    for(const other of all('#labels button'))pressed(other,b===other);
    $('#add').disabled=active.empty||locked;
  };
  $('#labels').append(b);
}
$('#add').onclick=()=>{
  if(!chosen||locked||active.empty)return;
  if(samples.length>=100){t('#saved','This session has 100 examples. Clear them in My voice to start over.');return;}
  samples.push({context,label:chosen,features:[...active.features]});locked=true;
  $('#add').disabled=true;
  for(const b of all('#labels button')) b.disabled=true;
  t('#saved','Saved as '+chosen.toLowerCase()+' · '+sampleCount(context)+' in '+nameOf(context).toLowerCase()+'. Edit the draft to add another.');
  t('#personal','Try a different message to see how it compares with your choices.');
};
draft.oninput=update;$('#clear').onclick=()=>{draft.value='';update();draft.focus();};
function historyCards(){
  $('#histories').replaceChildren();
  for(const mode of audiences){
    const card=el('article','','card history'),list=el('ul');
    const count=sampleCount(mode);
    card.append(el('h2',nameOf(mode)),el('p',count+' saved · '+(count>=3?'Ready to compare':'Add '+(3-count)+' more to compare')));
    for(const label of Tone.labels){
      const n=samples.filter(s=>s.context===mode&&s.label===label).length;
      if(n)list.append(el('li',label+' · '+n));
    }
    const go=el('a','Write in this voice ↗','action');go.href='#studio';
    go.onclick=()=>{if(mode!==context) $('[data-mode="'+mode+'"]').click();};
    card.append(list,go);$('#histories').append(card);
  }
  $('#forget').disabled=!samples.length;
}
let pairIndex=0, editedB=false;
const fields=['A','B'].map((letter,i)=>{
  const card=el('div','','card'),row=el('div','','row'),label=el('label','Draft '+letter),input=el('textarea'),select=el('select');
  input.id='draft'+letter;input.maxLength=800;input.spellcheck=false;input.autocomplete='off';
  input.placeholder='Write draft '+letter+'…';label.htmlFor=input.id;
  select.setAttribute('aria-label','Audience '+letter);
  for(const mode of audiences)select.add(new Option(nameOf(mode),mode));
  select.value=audiences[i];row.append(label,select);
  const reading=el('p','','draftResult');
  card.append(row,input,reading);$('#drafts').append(card);
  input.oninput=select.onchange=()=>{
    if(!i){draft.value=input.value;context=select.value;update();}else editedB=true;
    compare();
  };
  return {input,select,reading};
});
function compare(){
  const result=fields.map(f=>{
    const r=Tone.analyse(f.input.value,f.select.value);f.reading.textContent=r.title;return r;
  });
  const host=$('#differences');host.replaceChildren();
  if(result.some(r=>r.empty)){host.append(el('p','Enter both drafts to compare.'));return;}
  const head=el('div','','diff');
  for(const h of ['Cue','Draft A','Draft B'])head.append(el('b',h));
  host.append(head);
  Tone.featureNames.forEach((label,i)=>{
    const row=el('div','','diff');row.append(el('span',label));
    result.forEach((r,j)=>{
      const bar=el('meter');bar.max=1;bar.value=r.features[i];
      bar.setAttribute('aria-label',label+' in '+(j?'B':'A'));row.append(bar);
    });
    host.append(row);
  });
}
function openComparison(){
  fields[0].input.value=draft.value;fields[0].select.value=context;
  if(!editedB){
    fields[1].select.value=audiences.find(m=>m!==context);
    fields[1].input.value=draft.value===examples[scenario][context==='everyday'?1:2] ?
      examples[scenario][context==='everyday'?2:1] : draft.value;
  }
  pairIndex=scenario;compare();
}
$('#pairExample').onclick=()=>{
  pairIndex=(pairIndex+1)%examples.length;
  context='everyday';editedB=false;loadExample(pairIndex);openComparison();
};
const modal=$('dialog');
function info(key){
  const titles={method:'How it works',research:'Research notes',privacy:'Privacy and use',delete:'Clear my examples?'};
  for(const k of Object.keys(titles)) $('#'+k+'Text').hidden=k!==key;
  t('#dialogTitle',titles[key]);if(!modal.open)modal.showModal();modal.scrollTop=0;$('#close').focus();
}
$('#method').onclick=()=>info('method');$('#close').onclick=()=>modal.close();
for(const b of all('[data-info]'))b.onclick=()=>info(b.dataset.info);
$('#forget').onclick=()=>info('delete');
$('#confirm').onclick=()=>{samples=[];update();historyCards();modal.close();};
function route(){
  const hash=location.hash.slice(1);
  const id=['studio','compare','voice'].includes(hash)?hash:'studio';
  for(const section of all('main>section'))section.hidden=section.id!==id;
  for(const a of all('nav a')){
    if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  if(id==='compare') openComparison();
  if(id==='voice') historyCards();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',()=>{if(draft.value!==examples[scenario][context==='everyday'?1:2])update();});
loadExample(0);route();
