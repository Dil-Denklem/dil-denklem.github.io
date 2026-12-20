/* Question logic: pure functions, no page access, so Node tests can run them. */
import {A,nm,SK,G,H,CAT,CTR} from './data.js';
import {practice,plural} from '../../core/js/practice.js';

/* ---------- helpers ---------- */
export const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const one=a=>a[Math.random()*a.length|0];
export const up=s=>s[0].toUpperCase()+s.slice(1);
export const an=w=>/^[aeiou]/.test(w)?'an':'a';
export const ka=k=>`${an(nm(k))} ${nm(k)}`;
export const lvlKeys=g=>Object.keys(A).filter(k=>A[k].g<=g);
/* set by main.js: whether the browser can speak (for "Listen and find" questions) */
export const config={canSpeak:true};

/* ---------- question banks: every distinct question each class can get ---------- */
export function bank(g){
 const P=lvlKeys(g),out=[],add=(f,k,x)=>{if(G[g].f.includes(f))out.push({f,k,x})};
 for(const k of P){const a=A[k];
  ['home','which','what','find','listen'].forEach(f=>add(f,k));
  ['pet','farm','wild'].forEach(c=>add('tfcat',k,c));
  ['pet','farm','wild'].filter(c=>c!==a.t).forEach(c=>add('odd',k,c));
  if(/^[a-z]{3,8}$/.test(nm(k)))add('spell',k);
  if(a.baby){add('baby',k);add('babyrev',k);add('tfbaby',k,1);add('tfbaby',k,0)}
  if(a.snd){add('who',k);add('whatsay',k);add('tfsnd',k,1);add('tfsnd',k,0)}
  if(a.v){add('verb',k);add('tfverb',k,1);add('tfverb',k,0)}
  if(a.d){add('riddle',k);add('sentence',k)}
  PR.add(k,g,(f,k2,x)=>out.push({f,k:k2,x}));
 }
 return out;
}
/* shared practice questions: true/false names, Turkish → English, counting, missing letter, word order */
const sentences=(k,g)=>{const a=A[k],N=nm(k),out=[`This is ${ka(k)}.`,`I can see ${ka(k)}.`,`I like ${plural(N)}.`];
 if(g>=4){out.push(`The ${N} is ${CAT[a.t]}.`);if(a.snd)out.push(`The ${N} says ${a.snd.replace(/[!.]/g,'').toLowerCase()}.`);if(a.baby)out.push(`A baby ${N} is ${an(a.baby)} ${a.baby}.`);out.push(`Where is the ${N}?`)}
 if(g>=5){if(a.v)out.push(`The ${N} ${a.v}.`);if(a.d)out.push(a.d.split(/(?<=[.!?])\s/)[0])}
 return out};
const PR=practice({I:A,nm,ka,keys:lvlKeys,pic:k=>({big:A[k].e}),emoji:k=>A[k].e,tr:k=>A[k].n,n:g=>G[g].n,SK,sentences});
export const BANK={};for(const g in G)BANK[g]=bank(+g);

/* answer options: mode txt (words), img (pictures), both */
export function choices(k,pool,n,lab,mode,after){
 const seen=new Set([lab(k)]),ks=[k];
 for(const x of sh(pool)){if(ks.length>=n)break;const l=lab(x);if(x===k||seen.has(l))continue;seen.add(l);ks.push(x)}
 return sh(ks).map(x=>({l:mode==='img'?'':lab(x),e:mode==='txt'?'':A[x].e,after:after(x),ok:x===k}));
}
function wrong(k,pool,lab){const r=lab(k);return one(pool.filter(x=>x!==k&&lab(x)!==r))}
function tf(truth){return[{l:'True',after:'Doğru',ok:!!truth},{l:'False',after:'Yanlış',ok:!truth}]}

/* turn a bank item into a question on screen (distractors are drawn fresh every time) */
export function mk(it,g){
 const{f,k,x}=it,a=A[k],P=lvlKeys(g),n=G[g].n,N=nm(k),q={f,r:SK[f],k};
 const B=P.filter(z=>A[z].baby),SP=P.filter(z=>A[z].snd),VP=P.filter(z=>A[z].v),D=P.filter(z=>A[z].d);
 const set=o=>Object.assign(q,o);
 switch(f){
 case 'home':return set({home:true,cat:a.t,pr:'Is it a pet, a farm animal or a wild animal?',tr:'Evcil mi, çiftlik hayvanı mı, vahşi mi?',hear:'Is it a pet, a farm animal or a wild animal?',big:a.e,cap:`${ka(k)} · ${H[a.t][0].toLowerCase()}`,ctr:`${a.n} · ${H[a.t][1].toLowerCase()}`,say:`${up(ka(k))}. ${up(CAT[a.t])}.`});
 case 'which':{const others=['pet','farm','wild'].filter(t=>t!==a.t).map(t=>one(P.filter(z=>A[z].t===t)));
  return set({pr:`Which one is ${CAT[a.t]}?`,tr:{pet:'Hangisi evcil hayvan?',farm:'Hangisi çiftlik hayvanı?',wild:'Hangisi vahşi hayvan?'}[a.t],hear:`Which one is ${CAT[a.t]}?`,opts:sh([k,...others]).map(z=>({l:nm(z),e:A[z].e,after:`${A[z].n} · ${H[A[z].t][1].toLowerCase()}`,ok:z===k})),cap:`${up(ka(k))} is ${CAT[a.t]}`,ctr:`${up(a.n)} ${CTR[a.t]}.`,say:`${up(ka(k))} is ${CAT[a.t]}.`})}
 case 'tfcat':return set({tf:true,pr:'True or false?',tr:'Doğru mu, yanlış mı?',box:`${up(ka(k))} is ${CAT[x]}.`,btr:`${up(a.n)} ${CTR[x]}.`,big:a.e,hear:`${up(ka(k))} is ${CAT[x]}. True or false?`,opts:tf(a.t===x),cap:`${up(ka(k))} is ${CAT[a.t]}`,ctr:`${up(a.n)} ${CTR[a.t]}.`,say:`${up(ka(k))} is ${CAT[a.t]}.`});
 case 'odd':{const same=sh(P.filter(z=>A[z].t===x)).slice(0,n-1);
  return set({pr:`Which one is NOT ${CAT[x]}?`,tr:{pet:'Hangisi evcil hayvan DEĞİL?',farm:'Hangisi çiftlik hayvanı DEĞİL?',wild:'Hangisi vahşi hayvan DEĞİL?'}[x],opts:sh([k,...same]).map(z=>({l:nm(z),e:A[z].e,after:`${A[z].n} · ${H[A[z].t][1].toLowerCase()}`,ok:z===k})),cap:`${up(ka(k))} is ${CAT[a.t]}`,ctr:`${up(a.n)} ${CTR[a.t]}.`,say:`${up(ka(k))} is ${CAT[a.t]}.`})}
 case 'what':return set({big:a.e,pr:'What is it?',tr:'Bu ne?',hear:'What is it?',opts:choices(k,P,n,nm,'txt',z=>A[z].n),cap:N,ctr:a.n,say:`${up(ka(k))}!`});
 case 'find':return set({pr:`Find the ${N}!`,tr:'Doğru resmi bul!',hear:`Find the ${N}!`,img:true,opts:choices(k,P,n,nm,'img',z=>`${nm(z)} · ${A[z].n}`),cap:N,ctr:a.n,say:`${up(ka(k))}!`});
 case 'listen':
  if(!config.canSpeak)return mk({f:'find',k},g);
  return set({pr:'Listen and find!',tr:'Dinle ve bul!',hear:`${up(ka(k))}.`,auto:true,listen:true,img:true,opts:choices(k,P,n,nm,'img',z=>`${nm(z)} · ${A[z].n}`),cap:N,ctr:a.n,say:`${up(ka(k))}!`});
 case 'spell':return set({spell:true,big:a.e,pr:'Spell the animal!',tr:'Hayvanın adını harf harf yaz!',word:N,tiles:sh(N.split('')),sp:[],cap:N,ctr:a.n,say:`${up(ka(k))}! ${N.split('').join(', ')}.`});
 case 'baby':return set({big:a.e,pr:`A baby ${N} is a…`,tr:'Yavrusunun adı ne?',hear:`A baby ${N} is a…`,opts:choices(k,B,n,z=>A[z].baby,'txt',z=>A[z].bt),cap:a.baby,ctr:a.bt,say:`A baby ${N} is ${an(a.baby)} ${a.baby}.`});
 case 'babyrev':return set({word:a.baby,pr:`${up(an(a.baby))} ${a.baby} is a baby…`,tr:'Bu kimin yavrusu?',hear:`${up(an(a.baby))} ${a.baby} is a baby…`,opts:choices(k,B,n,nm,'both',z=>A[z].n),cap:`${an(a.baby)} ${a.baby} is a baby ${N}`,ctr:`${a.bt}`,say:`${up(an(a.baby))} ${a.baby} is a baby ${N}.`});
 case 'tfbaby':{const b=x?a.baby:A[wrong(k,B,z=>A[z].baby)].baby;
  return set({tf:true,pr:'True or false?',tr:'Doğru mu, yanlış mı?',box:`A baby ${N} is ${an(b)} ${b}.`,btr:`${N} = ${a.n} · ${b} = ${Object.values(A).find(z=>z.baby===b).bt}`,big:a.e,hear:`A baby ${N} is ${an(b)} ${b}. True or false?`,opts:tf(x),cap:`A baby ${N} is ${an(a.baby)} ${a.baby}`,ctr:a.bt,say:`A baby ${N} is ${an(a.baby)} ${a.baby}.`})}
 case 'who':return set({word:a.snd,pr:`Who says “${a.snd}”?`,tr:'Hangi hayvan böyle ses çıkarır?',hear:a.snd,auto:true,opts:choices(k,SP,n,nm,'both',z=>A[z].n),cap:N,ctr:a.n,say:`The ${N} says ${a.snd}`});
 case 'whatsay':return set({big:a.e,pr:`What does ${ka(k)} say?`,tr:'Bu hayvan ne der?',hear:`What does ${ka(k)} say?`,opts:choices(k,SP,n,z=>A[z].snd,'txt',z=>`${A[z].n} sesi`),cap:a.snd,ctr:`${a.n} sesi`,say:`The ${N} says ${a.snd}`});
 case 'tfsnd':{const s=x?a.snd:A[wrong(k,SP,z=>A[z].snd)].snd;
  return set({tf:true,pr:'True or false?',tr:'Doğru mu, yanlış mı?',box:`${up(ka(k))} says “${s}”`,btr:`${N} = ${a.n}`,big:a.e,hear:`${up(ka(k))} says ${s} True or false?`,opts:tf(x),cap:`${up(ka(k))} says “${a.snd}”`,ctr:`${a.n} sesi`,say:`The ${N} says ${a.snd}`})}
 case 'verb':return set({big:a.e,pr:`${up(ka(k))} ______ .`,tr:'Doğru fiili seç.',opts:choices(k,VP,n,z=>A[z].v,'txt',z=>A[z].vt),cap:`${ka(k)} ${a.v}`,ctr:`${up(a.n)} ${a.vt}.`,say:`${up(ka(k))} ${a.v}.`});
 case 'tfverb':{const v=x?a.v:A[wrong(k,VP,z=>A[z].v)].v;
  return set({tf:true,pr:'True or false?',tr:'Doğru mu, yanlış mı?',box:`${up(ka(k))} ${v}.`,btr:`${N} = ${a.n} · ${v} = ${Object.values(A).find(z=>z.v===v).vt}`,big:a.e,opts:tf(x),cap:`${up(ka(k))} ${a.v}`,ctr:`${up(a.n)} ${a.vt}.`,say:`${up(ka(k))} ${a.v}.`})}
 case 'riddle':return set({box:a.d,btr:a.dt,pr:'Who am I?',tr:'Ben kimim?',hear:a.d,opts:choices(k,D,n,nm,'both',z=>A[z].n),cap:`I am ${ka(k)}!`,ctr:a.n,say:`I am ${ka(k)}!`});
 default:return set(PR.mk(it,g));
 case 'sentence':return set({big:a.e,pr:`Which sentence is about the ${N}?`,tr:'Doğru cümleyi seç.',long:true,opts:choices(k,D,3,z=>A[z].d,'txt',z=>A[z].dt),cap:N,ctr:a.n,say:a.d});
 }
}
/* pick the questions for one game: random forms, random animals, no animal twice if possible */
export function build(g,plan=G[g].r){
 const used=new Set(),out=plan.map(()=>[]);
 const rounds=plan.map(([skill,n],ri)=>{
  const items=BANK[g].filter(it=>skill==='mix'||skill==='all'||SK[it.f]===skill),byF={};
  for(const it of items)(byF[it.f]=byF[it.f]||[]).push(it);
  return{skill,n,ri,byF,size:new Set(items.map(it=>it.k)).size};
 });
 /* rounds with the fewest animals choose first, so they never run out (only 10 animals have babies) */
 for(const{skill,n,ri,byF}of[...rounds].sort((x,y)=>x.size-y.size)){
  let forms=[];
  for(let i=0;i<n;i++){
   if(!forms.length)forms=sh(Object.keys(byF));
   const f=forms.pop(),list=sh(byF[f]);
   let it=list.find(z=>!used.has(z.k));
   if(!it)for(const f2 of sh(Object.keys(byF))){it=byF[f2].find(z=>!used.has(z.k));if(it)break}
   it=it||list[0];
   used.add(it.k);const q=mk(it,g);q.r=skill==='mix'||skill==='all'?skill:q.r;out[ri].push(q);
  }
 }
 return out.flat();
}
/* questions for a class-mode turn of n questions: one round per skill, or one quick mixed round when turns are short */
export function plan(g,n){const rs=G[g].r;if(n/rs.length<3)return[['all',n]];return rs.map(([t],i)=>[t,Math.floor(n/rs.length)+(i<n%rs.length?1:0)])}
/* animal of the day: the same for everyone on the same date */
export function dailyAnimal(g,date){const P=lvlKeys(+g);let h=0;for(const c of date)h=(h*31+c.charCodeAt(0))>>>0;return P[h%P.length]}
