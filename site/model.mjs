export const MAX_RULES = 6;
export const PROPERTIES = ['color','background-color'];
export const PALETTES = {
  color:{
    coal:'#24262a', rust:'#9b4326', moss:'#376b52',
    violet:'#664777', indigo:'#2d4168'
  },
  'background-color':{
    linen:'#f6efde', mist:'#dfeaf1', rose:'#f4dfd7',
    sage:'#dce8d9', lilac:'#e8e0ed'
  }
};
export const BASE = {color:'coal','background-color':'linen'};

export const TARGETS = [
  {id:'lead',tag:'p',classes:['note','emphasis'],name:'Lead paragraph'},
  {id:'aside',tag:'p',classes:['note'],name:'Margin paragraph'},
  {id:'tag',tag:'span',classes:['emphasis'],name:'Emphasis tag'},
  {id:'caption',tag:'span',classes:['note'],name:'Caption tag'}
];

const selector = (text,tag=null,id=null,classes=[]) => ({
  text,tag,id,classes,specificity:[id?1:0,classes.length,tag?1:0]
});
export const SELECTORS = {
  all:selector('*'),
  p:selector('p','p'),
  span:selector('span','span'),
  note:selector('.note',null,null,['note']),
  emphasis:selector('.emphasis',null,null,['emphasis']),
  'p-note':selector('p.note','p',null,['note']),
  'note-emphasis':selector('.note.emphasis',null,null,['note','emphasis']),
  lead:selector('#lead',null,'lead'),
  'lead-note':selector('#lead.note',null,'lead',['note']),
  tag:selector('#tag',null,'tag'),
  aside:selector('#aside',null,'aside'),
  'p-emphasis':selector('p.emphasis','p',null,['emphasis'])
};

export function matchSelector(id,target) {
  const s = SELECTORS[id];
  if (!Object.hasOwn(SELECTORS,id)) throw new Error('Unknown selector.');
  return (!s.tag || s.tag===target.tag) && (!s.id || s.id===target.id) &&
    s.classes.every(c=>target.classes.includes(c));
}

export function compareRank(a,b) {
  for (let i=0;i<a.length;i++) {
    if (a[i]!==b[i]) return a[i]>b[i]?1:-1;
  }
  return 0;
}

export function validateRules(rules) {
  if (!Array.isArray(rules) || rules.length>MAX_RULES) {
    throw new Error('Use at most six rules.');
  }
  const ids = new Set();
  for (const r of rules) {
    if (!r || typeof r.id!=='string' || !/^r[1-6]$/.test(r.id) || ids.has(r.id) ||
        !Object.hasOwn(SELECTORS,r.selector) || !PROPERTIES.includes(r.property) ||
        !Object.hasOwn(PALETTES[r.property],r.value) ||
        typeof r.enabled!=='boolean' || typeof r.important!=='boolean') {
      throw new Error('Invalid bounded declaration.');
    }
    ids.add(r.id);
  }
  return rules;
}

export function validateCatalogue(data) {
  if (!data || !Array.isArray(data.presets) || !data.presets.length ||
      data.presets.length>6) throw new Error('Invalid local catalogue.');
  const ids=new Set();
  for (const p of data.presets) {
    if (!p || typeof p.id!=='string' || ids.has(p.id) || typeof p.name!=='string') {
      throw new Error('Invalid preset.');
    }
    ids.add(p.id);
    validateRules(p.rules);
  }
  return data;
}

function rank(r,index) {
  return [Number(r.important),...SELECTORS[r.selector].specificity,index];
}

function explanation(rule, winner) {
  if (rule.rank[0]!==winner.rank[0]) return 'Lower importance';
  if (compareRank(rule.rank.slice(1,4),winner.rank.slice(1,4))!==0) {
    return 'Lower specificity';
  }
  return 'Earlier source order';
}

export function resolveProperty(rules,target,property) {
  const base={
    id:'base',selector:'all',property,value:BASE[property],
    enabled:true,important:false,rank:[0,0,0,0,-1]
  };
  let winner=base;
  const rows=rules.map((r,i)=>({...r,rank:rank(r,i)}));
  for (const r of rows) {
    if (r.enabled && r.property===property && matchSelector(r.selector,target) &&
        compareRank(r.rank,winner.rank)>0) winner=r;
  }
  const trace=[base,...rows].map(r=>{
    let reason='Winner';
    if (!r.enabled) reason='Disabled';
    else if (r.property!==property) reason='Different property';
    else if (!matchSelector(r.selector,target)) reason='Selector does not match';
    else if (r.id!==winner.id) reason=explanation(r,winner);
    return {...r,reason};
  });
  return {winner,hex:PALETTES[property][winner.value],trace};
}

export function analyze(rules,targetId) {
  validateRules(rules);
  const target=TARGETS.find(t=>t.id===targetId);
  if (!target) throw new Error('Unknown sample element.');
  return Object.fromEntries(PROPERTIES.map(p=>[p,resolveProperty(rules,target,p)]));
}

const clone = rules => rules.map(r=>({...r}));

export function initialState(rules) {
  validateRules(rules);
  return {rules:clone(rules),history:[]};
}

export function transition(state,action) {
  if (action.type==='undo') {
    if (!state.history.length) return state;
    return {rules:clone(state.history.at(-1)),history:state.history.slice(0,-1)};
  }
  const rules=clone(state.rules);
  if (action.type==='add') {
    if (rules.length>=MAX_RULES) throw new Error('Six-rule limit reached.');
    let n=1;
    while (rules.some(r=>r.id==='r'+n)) n++;
    rules.push({id:'r'+n,selector:'all',property:'color',value:'coal',important:false,enabled:true});
  } else {
    const i=rules.findIndex(r=>r.id===action.id);
    if (i<0) throw new Error('Unknown rule.');
    const r=rules[i];
    if (action.type==='remove') rules.splice(i,1);
    else if (action.type==='move') {
      if (![1,-1].includes(action.step)) throw new Error('Invalid move.');
      const j=i+action.step;
      if (j<0 || j>=rules.length) return state;
      [rules[i],rules[j]]=[rules[j],rules[i]];
    } else if (action.type==='property') {
      if (!PROPERTIES.includes(action.value)) throw new Error('Invalid property.');
      r.property=action.value;
      r.value=BASE[action.value];
    } else if (['selector','value','important','enabled'].includes(action.type)) {
      r[action.type]=action.value;
    } else {
      throw new Error('Invalid edit.');
    }
  }
  validateRules(rules);
  if (JSON.stringify(rules)===JSON.stringify(state.rules)) return state;
  return {rules,history:[...state.history,clone(state.rules)].slice(-24)};
}
