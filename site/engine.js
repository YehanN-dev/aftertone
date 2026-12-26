// Pure functions. No telemetry, training corpus, remote requests or user identity.
const Tone = (() => {
  const labels = ['Warm','Playful','Excited','Direct','Formal','Hesitant','Concerned','Neutral'];
  const featureNames = ['Stretching','Exclamations','Questions','Capitals','Emoji','Pauses','Courtesy','Short phrasing'];
  const count = (s,re) => (s.match(re)||[]).length;
  const clamp = x => Math.min(1, x);
  function analyse(input, context = 'everyday') {
    const s = input.trim().normalize('NFC');
    const words = s.match(/[\p{L}\p{M}]+(?:[’'][\p{L}\p{M}]+)*/gu) || [];
    const stretch = words.filter(w => /(\p{L})\1{2,}/iu.test(w));
    const caps = words.filter(w => /^[A-Z]{3,}$/.test(w));
    const emoji = count(s, /\p{Extended_Pictographic}/gu);
    const bang = count(s,/!/g), ask = count(s,/\?/g), pause = count(s,/\.{2,}|…|,{2,}/g);
    const polite = count(s,/\b(?:please|kindly|regards|sincerely|appreciate|grateful|thank you|could you|would you|dear)\b/gi);
    const warm = s.match(/\b(?:thanks+|thank you+|appreciate|grateful|glad|love+|lovely|miss you|proud|wonderful|caring|sweet)\b|[♡❤💕💗🥹🤗💛]/iu);
    const laugh = s.match(/\b(?:ha(?:ha)+h*|he(?:he)+e*|lol+|lmao|yay+|bestie+)\b|[😛😂🤣]/iu);
    const hedge = s.match(/\b(?:maybe|perhaps|I guess|not sure|possibly|unsure|I wonder)\b/i);
    const concern = s.match(/\b(?:sorry|afraid|concerned|sad|worried|upset|disappointed|uncomfortable|hurt|anxious|angry|frustrated|missed)\b|[😔😢]/iu);
    const direct = s.match(/^(?:please\s+)?(?:send|share|call|stop|confirm|check|tell|give|do|let me know|no|yes|ok(?:ay)?|fine|sure|done)\b/i);
    const formal = s.match(/\b(?:regards|sincerely|kindly|dear|attached|pursuant|following up|confirm|meeting|proposal|report|deadline|schedule)\b/i);
    const negation = /\b(?:never|not|no|don['’]t|can['’]t|isn['’]t|wasn['’]t|didn['’]t)\b/i.test(s);
    const excited = s.match(/\b(?:amazing|excited|brilliant|thrilled|incredible|finally|fantastic|omg|wow+|yess+)\b|[🎉🤩]/iu);
    const professional = context === 'professional';
    const features = [clamp(stretch.length),clamp(bang/3),clamp(ask/2),clamp(caps.length/2),
      clamp(emoji/2),clamp(pause),clamp(polite/2),1-clamp(words.length/24)];
    const cues = [];
    function cue(title,mark,why) { cues.push({title,mark,why}); }
    if (stretch.length) cue('Stretched letters',stretch[0],'Repeated letters can add emphasis or make a reply feel more familiar.');
    if (bang || ask) cue('Punctuation',s.match(/[?!]+/)[0],bang && ask ? 'A question and an exclamation together can suggest surprise.' : bang ? 'An exclamation can add energy. It could also signal urgency.' : 'A question invites a reply. Context decides whether it feels curious or pointed.');
    if (emoji) cue('Emoji',s.match(/\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/u)[0],'A visual cue adds expression. Its meaning depends on the relationship.');
    if (caps.length) cue('Capitals',caps[0],'Uppercase can draw attention, though it may just be an acronym.');
    if (pause) cue('Pause',s.match(/\.{2,}|…|,{2,}/)[0],'A visible pause leaves room for hesitation or anticipation.');
    if (concern) cue('Concern',concern[0],'This word or symbol may bring a difficult feeling into the message.');
    if (warm && !negation) cue('Warmth',warm[0],'Affection or appreciation can soften the phrase.');
    if (laugh) cue('Playfulness',laugh[0],'A playful expression can make a message feel informal.');
    if (formal || polite) cue('Register',formal?.[0] || s.match(/\b(?:please|appreciate|grateful|thank you|could you|would you)\b/i)?.[0] || 'Courtesy','This wording is common in polite requests and work correspondence.');
    if (hedge) cue('Qualification',hedge[0],'This phrase leaves space for uncertainty.');
    if (direct) cue('Direct opening',direct[0],'The message leads with a request or a short answer.');
    if (excited) cue('Energy',excited[0],'This expression can signal enthusiasm.');
    if (negation) cue('Context needed','Negation','Negation can reverse the meaning of a nearby phrase.');
    if (words.length && words.length <= 4) cue('Brevity',words.length + (words.length===1?' word':' words'),'A short reply can feel efficient or abrupt, depending on what came before.');
    let label = 'Neutral', title = 'Open to interpretation', note = 'There are few strong cues here. A reader may rely on the conversation around this message.';
    if (!s) { title = 'Listening for words'; note = 'Type a message to see the writing cues change.'; }
    else if (!/[a-z]/i.test(s) && !emoji && !warm && !laugh && !excited && !concern) {
      title = 'More context needed'; note = 'The word rules cover English. Other scripts and punctuation alone give limited information.';
    } else if (negation && (warm || excited || concern || laugh || bang || stretch.length)) {
      title = 'Mixed signals'; note = 'Negation changes how the nearby expressions might land. Read the whole exchange before deciding.';
    } else if (concern) {
      label = 'Concerned'; title = 'A note of concern'; note = 'A difficult subject or an apology takes the lead. Extra emphasis might sound urgent rather than cheerful.';
    } else if (hedge || (pause && !laugh && !excited && !warm)) {
      label = 'Hesitant'; title = 'A little hesitant'; note = 'A qualifier or pause can leave the reader waiting for what comes next.';
    } else if (laugh || (stretch.length && !excited && bang < 3)) {
      label = 'Playful'; title = warm ? 'Playful warmth' : 'Playful emphasis'; note = professional ? 'The informal phrasing can sound familiar in a work exchange. Consider how well you know the reader.' : 'The extra emphasis gives this a conversational rhythm, like drawing a word out aloud.';
    } else if (excited || bang >= 2 || (bang && ask)) {
      label = 'Excited'; title = ask ? 'A spark of surprise' : 'High energy'; note = professional ? 'This has an emphatic rhythm. At work, that energy could also be read as urgency.' : 'The emphasis could read as enthusiasm or surprise. The topic still matters.';
    } else if (formal && (polite || professional)) {
      label = 'Formal'; title = 'Polished and formal'; note = 'The wording puts the purpose of the exchange first. Courtesy keeps the request measured.';
    } else if (warm) {
      label = 'Warm'; title = 'Quiet warmth'; note = 'A small sign of appreciation can help a reader feel acknowledged.';
    } else if (direct || (words.length > 0 && words.length <= 3 && !ask)) {
      label = 'Direct'; title = 'Short and direct'; note = professional ? 'This may work as a quick acknowledgement. Add a next step if the reader needs one.' : 'The short phrasing can sound decisive or distant. The previous message makes a difference.';
    } else if (polite) {
      label = 'Formal'; title = 'A measured request'; note = 'A courtesy phrase may make the request easier to receive.';
    }
    if (s && !cues.length) cue('Context matters','Few cues','No strong English markers matched. A reader may need the conversation around this line.');
    return {label,title,note,features,cues,words:words.length,empty:!s};
  }
  // Scale each feature to [0,1]. Identical distances are included together.
  function nearest(vector, context, samples) {
    const matches = samples.filter(x => x.context === context);
    if (matches.length < 3) return null;
    const ranked = matches.map(x => ({ label:x.label, distance:vector.reduce((sum,v,i)=>sum+Math.abs(v-x.features[i]),0) / vector.length }));
    ranked.sort((a,b) => a.distance-b.distance);
    const close = ranked.filter(x=>x.distance <= ranked[2].distance + 1e-10);
    const counts = new Map();
    for (const x of close) counts.set(x.label,(counts.get(x.label)||0)+1);
    const [label,votes] = [...counts].sort((a,b)=>b[1]-a[1])[0];
    return {label:votes>close.length/2 && close[0].distance<0.3?label:null,votes,total:close.length,far:close[0].distance>=0.3};
  }
  return {analyse, nearest, labels, featureNames};
})();
if (typeof module !== 'undefined') module.exports = Tone;
