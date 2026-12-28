import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  SELECTORS,TARGETS,PALETTES,BASE,PROPERTIES,MAX_RULES,
  compareRank,matchSelector,analyze,initialState,transition,validateCatalogue,validateRules
} from '../site/model.mjs';

const data=validateCatalogue(JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url))));
const preset=id=>data.presets.find(p=>p.id===id).rules;

// Independent manual specification table, not derived from model selector objects.
const manual = {
  all:[[0,0,0],['lead','aside','tag','caption']],
  p:[[0,0,1],['lead','aside']],
  span:[[0,0,1],['tag','caption']],
  note:[[0,1,0],['lead','aside','caption']],
  emphasis:[[0,1,0],['lead','tag']],
  'p-note':[[0,1,1],['lead','aside']],
  'note-emphasis':[[0,2,0],['lead']],
  lead:[[1,0,0],['lead']],
  'lead-note':[[1,1,0],['lead']],
  tag:[[1,0,0],['tag']],
  aside:[[1,0,0],['aside']],
  'p-emphasis':[[0,1,1],['lead']]
};

const rule=(id,selector,property,value,important=false,enabled=true)=>
  ({id,selector,property,value,important,enabled});

function oracle(rules,target,property) {
  // Within this finite domain base-10 place scores cannot carry between fields:
  // importance <=1, specificity fields <=2, source order <=6.
  let score=0,winner='base',value=BASE[property];
  for (let i=0;i<rules.length;i++) {
    const r=rules[i];
    const [spec,targets]=manual[r.selector];
    if (!r.enabled || r.property!==property || !targets.includes(target)) continue;
    const n=Number(r.important)*10000+spec[0]*1000+spec[1]*100+spec[2]*10+i+1;
    if (n>score) {
      score=n;
      winner=r.id;
      value=r.value;
    }
  }
  return {winner,value};
}

test('twelve approved selectors exact match sets and specificity triples',() => {
  assert.deepEqual(Object.keys(SELECTORS),Object.keys(manual));
  for (const [id,[specificity,targets]] of Object.entries(manual)) {
    assert.deepEqual(SELECTORS[id].specificity,specificity);
    assert.deepEqual(TARGETS.filter(t=>matchSelector(id,t)).map(t=>t.id),targets);
  }
  assert.equal(compareRank([0,1,0,0,0],[0,0,2,1,5]),1);
  assert.equal(compareRank([1,0,0,0,0],[0,1,1,1,5]),1);
  assert.equal(compareRank([0,0,1,0,2],[0,0,1,0,1]),1);
});

test('baseline, distinct properties and accurate losing explanations',() => {
  const rules=preset('ladder');
  const r=analyze(rules,'lead');
  assert.equal(r.color.winner.id,'r4');
  assert.equal(r.color.hex,'#2d4168');
  assert.equal(r['background-color'].winner.id,'r5');
  assert.equal(r['background-color'].hex,'#dce8d9');
  assert.equal(r.color.trace.find(t=>t.id==='r2').reason,'Lower specificity');
  assert.equal(r.color.trace.find(t=>t.id==='r5').reason,'Different property');
  assert.equal(analyze(rules,'tag').color.winner.id,'r3');
  assert.equal(analyze(rules,'tag')['background-color'].winner.id,'base');
  assert.equal(analyze([],'lead').color.winner.id,'base');
  assert.equal(analyze([],'lead').color.hex,'#24262a');
});

test('4,608 independent selector pair / importance / target / property comparisons',() => {
  let checks=0;
  for (const a of Object.keys(manual)) for (const b of Object.keys(manual)) {
    for (const ai of [false,true]) for (const bi of [false,true]) {
      for (const target of TARGETS) for (const p of PROPERTIES) {
        const [v1,v2]=Object.keys(PALETTES[p]).slice(1,3);
        const rules=[rule('r1',a,p,v1,ai),rule('r2',b,p,v2,bi)];
        const got=analyze(rules,target.id)[p].winner;
        const expected=oracle(rules,target.id,p);
        assert.deepEqual({winner:got.id,value:got.value},expected);
        checks++;
      }
    }
  }
  assert.equal(checks,4608);
});

test('importance beats ID, source-order ties, disabled and unmatched traces',() => {
  const rules=preset('ladder');
  let s=initialState(rules);
  s=transition(s,{type:'enabled',id:'r4',value:false});
  assert.equal(analyze(s.rules,'lead').color.winner.id,'r3');
  assert.equal(analyze(s.rules,'lead').color.trace.find(t=>t.id==='r2').reason,'Earlier source order');
  assert.equal(analyze(s.rules,'lead').color.trace.find(t=>t.id==='r4').reason,'Disabled');
  s=transition(s,{type:'move',id:'r3',step:-1});
  assert.equal(analyze(s.rules,'lead').color.winner.id,'r2');
  s=transition(s,{type:'important',id:'r1',value:true});
  assert.equal(analyze(s.rules,'lead').color.winner.id,'r1');
  s=transition(s,{type:'enabled',id:'r4',value:true});
  assert.equal(analyze(s.rules,'lead').color.trace.find(t=>t.id==='r4').reason,'Lower importance');
  s=transition(s,{type:'important',id:'r4',value:true});
  assert.equal(analyze(s.rules,'lead').color.winner.id,'r4');
  assert.equal(analyze(s.rules,'tag').color.trace.find(t=>t.id==='r4').reason,'Selector does not match');
});

test('independent property change resets value and undo preserves exact state',() => {
  const s=initialState(preset('ladder'));
  const a=transition(s,{type:'property',id:'r4',value:'background-color'});
  assert.equal(a.rules[3].value,'linen');
  assert.equal(analyze(a.rules,'lead').color.winner.id,'r3');
  assert.equal(analyze(a.rules,'lead')['background-color'].winner.id,'r4');
  const b=transition(a,{type:'value',id:'r4',value:'mist'});
  assert.equal(analyze(b.rules,'lead')['background-color'].hex,'#dfeaf1');
  assert.deepEqual(transition(b,{type:'undo'}),a);
  assert.deepEqual(transition(a,{type:'undo'}),s);
  assert.equal(s.rules[3].property,'color');
});

test('history, empty edition, add/remove and no-op boundaries',() => {
  let state=initialState([]);
  assert.equal(transition(state,{type:'undo'}),state);
  for (let i=0;i<MAX_RULES;i++) state=transition(state,{type:'add'});
  assert.equal(state.rules.length,6);
  assert.throws(()=>transition(state,{type:'add'}),/limit/);
  assert.equal(transition(state,{type:'move',id:'r1',step:-1}),state);
  const r=transition(state,{type:'remove',id:'r3'});
  assert.deepEqual(transition(r,{type:'undo'}),state);
  assert.equal(transition(r,{type:'add'}).rules.at(-1).id,'r3');
  for (let i=0;i<30;i++) state=transition(state,{type:'important',id:'r1',value:i%2===0});
  assert.equal(state.history.length,24);
});

test('reject unknown selectors, values, IDs, property and malformed catalogue',() => {
  assert.throws(()=>validateCatalogue({presets:[]}));
  assert.throws(()=>validateRules([rule('base','all','color','coal')]));
  assert.throws(()=>validateRules([rule('r1','constructor','color','coal')]));
  assert.throws(()=>validateRules([rule('r1','p','position','coal')]));
  assert.throws(()=>validateRules([rule('r1','p','color','url()')]));
  assert.throws(()=>matchSelector('toString',TARGETS[0]));
  const s=initialState(preset('ladder'));
  assert.throws(()=>transition(s,{type:'move',id:'r1',step:2}));
  assert.throws(()=>transition(s,{type:'enabled',id:'r1',value:'true'}));
  assert.throws(()=>analyze(s.rules,'outside'));
});

test('exact canonical, CSP, no editable text or runtime package',() => {
  const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
  const html=read('../site/index.html');
  const links=[...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(links.length,1);
  assert.equal(links[0][1],'https://brajesh31-dev.github.io/cascade-ledger/');
  assert.match(html,/default-src 'none'/);
  assert.equal(JSON.parse(read('../package.json')).private,true);
});
