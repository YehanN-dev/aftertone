const {test}=require('node:test');
const assert=require('node:assert/strict');
const {analyse,nearest}=require('../site/engine.js');
const a=analyse;
test('the README coffee edit changes only stretching and the resulting reading',()=>{
  const original=a('You remembered my coffee orderrr! 🥹');
  const edited=a('You remembered my coffee order! 🥹');
  assert.equal(original.title,'Playful warmth');
  assert.equal(edited.title,'Quiet warmth');
  assert.equal(original.features[0],1);
  assert.equal(edited.features[0],0);
  assert.deepEqual(original.features.slice(1),edited.features.slice(1));
});
test('observable cues survive casual spelling',()=>{
  const x=a('Yessss,,, that was GREAT! 🥹');
  assert.deepEqual(x.features.slice(0,6),[1,1/3,0,.5,.5,1]);
  assert.equal(x.words,4);
  assert.equal(a('Okay.').features[0],0);
});
test('emoji and punctuation alone cannot make a diagnosis',()=>{
  assert.equal(a('   ').empty,true);
  assert.equal(a('?!?').label,'Neutral');
  assert.equal(a('ඔයා කොහොමද').title,'More context needed');
  assert.equal(a('I am not happy!!!').label,'Neutral');
});
test('negative context outweighs positive cues',()=>{
  assert.equal(a('I am not excited!!!').label,'Neutral');
  assert.equal(a("I don’t love that").label,'Neutral');
  assert.equal(a('Sorry I missed the train!!!').label,'Concerned');
});
test('professional register changes the reading without editing words',()=>{
  assert.equal(a('Confirm the schedule','professional').label,'Formal');
  assert.equal(a('Confirm the schedule','everyday').label,'Direct');
});
test('features stay normalised for long inputs and repeated punctuation',()=>{
  for(const s of ['a'.repeat(800),'!'.repeat(800),'😂'.repeat(400),'ONE TWO THREE']) {
    const v=a(s).features;assert.equal(v.length,8);assert.ok(v.every(x=>x>=0&&x<=1));
  }
});
const example=(label,context='everyday',features=Array(8).fill(0))=>({context,features,label});
const vote=(...examples)=>nearest(Array(8).fill(0),'everyday',examples);
test('contexts are isolated and need three labels',()=>{
  assert.equal(vote(example('Warm'),example('Warm'),example('Warm','professional')),null);
  assert.equal(vote(example('Warm'),example('Warm'),example('Formal')).label,'Warm');
});
test('neighbours tied for third place are included regardless of order',()=>{
  const data=['Playful','Warm','Warm','Playful'].map(l=>example(l));
  assert.equal(vote(...data).label,null);
  assert.equal(vote(...data).total,4);
  assert.deepEqual(vote(...data),vote(...data.reverse()));
});
test('distant matches abstain',()=>{
  assert.equal(vote(...Array(3).fill(example('Formal','everyday',Array(8).fill(1)))).label,null);
});
test('fixed examples guard against accidental rule changes',()=>{
  for(const [s,label] of [
    ['Okay.','Direct'],['Okayyy!','Playful'],['Maybe next week','Hesitant'],
    ['Thanks for your time','Warm'],['WE DID IT!!!','Excited'],['I am worried','Concerned'],
    ['Please confirm the meeting','Formal'],['The sky is blue today.','Neutral']
  ]) assert.equal(a(s).label,label,s);
});
