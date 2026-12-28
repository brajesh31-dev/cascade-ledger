import {
  PROPERTIES, PALETTES, TARGETS, SELECTORS, MAX_RULES,
  analyze, initialState, transition, validateCatalogue
} from './model.mjs';

const $ = id => document.getElementById(id);
let catalogue, state, selected='lead';

function node(tag,text,className) {
  const el=document.createElement(tag);
  if (text!==undefined) el.textContent=text;
  if (className) el.className=className;
  return el;
}

function option(parent,value,text) {
  const o=node('option',text);
  o.value=value;
  parent.append(o);
}

function focus(key,fallback) {
  const target=[...document.querySelectorAll('[data-focus-key]')]
    .find(el=>el.dataset.focusKey===key && !el.disabled);
  if (target) target.focus();
  else if (fallback && !fallback.disabled) fallback.focus();
}

function edit(action,key,fallback) {
  $('error').hidden=true;
  try {
    state=transition(state,action);
    render();
    if (key) focus(key,typeof fallback==='string' ?
      [...document.querySelectorAll('[data-focus-key]')].find(el=>el.dataset.focusKey===fallback) : fallback);
  } catch (error) {
    $('error').textContent=error.message;
    $('error').hidden=false;
  }
}

function selectField(title,choices,value,key,callback) {
  const label=node('label',title);
  const select=node('select');
  select.dataset.focusKey=key;
  for (const [id,text] of choices) option(select,id,text);
  select.value=value;
  select.addEventListener('change',()=>callback(select.value));
  label.append(select);
  return label;
}

function toggle(title,value,key,callback) {
  const label=node('label');
  const input=node('input');
  input.type='checkbox';
  input.checked=value;
  input.dataset.focusKey=key;
  input.addEventListener('change',()=>callback(input.checked));
  label.append(input,node('span',title));
  return label;
}

function button(text,key,disabled,callback,accessibleName) {
  const b=node('button',text,'subtle');
  b.type='button';
  b.dataset.focusKey=key;
  b.disabled=disabled;
  b.setAttribute('aria-label',accessibleName);
  b.addEventListener('click',callback);
  return b;
}

function renderRules() {
  $('rules').replaceChildren();
  $('blank').hidden=state.rules.length!==0;
  $('add').disabled=state.rules.length>=MAX_RULES;
  $('undo').disabled=state.history.length===0;
  $('limit').textContent=state.rules.length+' / '+MAX_RULES+' editable declarations';
  state.rules.forEach((r,i)=>{
    const row=node('div',undefined,'rule');
    const name=r.id.toUpperCase();
    row.dataset.rule=r.id;
    row.append(node('strong',name+' / '+String(i+1),'rule-name'));
    const field=(title,choices,value,action)=>{
      const key=r.id+'-'+action;
      return selectField(name+' '+title,choices,value,key,
        v=>edit({type:action,id:r.id,value:v},key));
    };
    row.append(field('selector',Object.entries(SELECTORS).map(([id,s])=>[id,s.text]),
      r.selector,'selector'));
    row.append(field('property',PROPERTIES.map(v=>[v,v]),r.property,'property'));
    row.append(field('value',Object.entries(PALETTES[r.property]).map(([id,hex])=>[id,id+' '+hex]),
      r.value,'value'));
    const checks=node('div',undefined,'toggles');
    for (const prop of ['enabled','important']) {
      const key=r.id+'-'+prop;
      checks.append(toggle(name+' '+(prop==='important'?'!important':'enabled'),r[prop],key,
        v=>edit({type:prop,id:r.id,value:v},key)));
    }
    row.append(checks);
    const actions=node('div',undefined,'rule-btns');
    for (const [step,text,symbol] of [[-1,'Move up','↑'],[1,'Move down','↓']]) {
      const key=r.id+(step===-1?'-up':'-down');
      actions.append(button(symbol,key,i+step<0||i+step>=state.rules.length,()=>{
        edit({type:'move',id:r.id,step},key,r.id+'-selector');
      },text+' '+name));
    }
    actions.append(button('Remove',r.id+'-remove',false,()=>{
      const next=state.rules[i+1]?.id || state.rules[i-1]?.id;
      edit({type:'remove',id:r.id},next?next+'-remove':'missing',$('add'));
    },'Remove '+name));
    row.append(actions);
    row.append(node('p','Specificity '+SELECTORS[r.selector].specificity.join(' · ')+
      ' / source position '+(i+1)+(r.important?' / important':' / normal')+
      (r.enabled?' / enabled':' / disabled'),'rank-note'));
    $('rules').append(row);
  });
}

function literalTarget(target) {
  return target.tag+'#'+target.id+target.classes.map(c=>'.'+c).join('');
}

function renderProofs() {
  $('proofs').replaceChildren();
  for (const target of TARGETS) {
    const result=analyze(state.rules,target.id);
    const fg=result.color.winner.value;
    const bg=result['background-color'].winner.value;
    const b=node('button',undefined,'proof');
    b.type='button';
    b.dataset.target=target.id;
    b.dataset.focusKey='proof-'+target.id;
    b.setAttribute('aria-pressed',String(selected===target.id));
    b.setAttribute('aria-label',target.name+', color '+fg+', background '+bg);
    const specimen=node('span','Aa.','specimen ink-'+fg+' paper-'+bg);
    specimen.dataset.ink=fg;
    specimen.dataset.paper=bg;
    b.append(specimen,node('strong',target.name),node('code',literalTarget(target)));
    b.addEventListener('click',()=>{
      selected=target.id;
      renderProofs();
      renderReceipt();
      focus('proof-'+target.id);
    });
    $('proofs').append(b);
  }
}

function winnerName(id) {
  return id==='base'?'Authored base':id.toUpperCase();
}

function renderReceipt() {
  const target=TARGETS.find(t=>t.id===selected);
  const result=analyze(state.rules,selected);
  $('target-title').textContent=target.name;
  $('target-markup').textContent=literalTarget(target);
  $('winners').replaceChildren();
  for (const p of PROPERTIES) {
    const info=result[p];
    const row=node('div',undefined,'winner');
    const name=node('b',winnerName(info.winner.id)+' / '+info.winner.value+' '+info.hex);
    name.id=p==='color'?'winner-color':'winner-background';
    row.append(node('span',p),name);
    $('winners').append(row);
  }
  $('live').textContent=target.name+': color '+result.color.winner.value+
    ', background '+result['background-color'].winner.value+'.';
  const p=$('trace-property').value;
  $('trace').replaceChildren();
  for (const t of result[p].trace) {
    const row=node('div',undefined,'trace-row'+(t.reason==='Winner'?' won':''));
    row.dataset.trace=t.id;
    row.append(node('strong',winnerName(t.id)+' · '+t.reason));
    row.append(node('code',SELECTORS[t.selector].text+' · '+t.property+': '+
      PALETTES[t.property][t.value]+(t.important?' !important':'')));
    row.append(node('span','Specificity '+t.rank.slice(1,4).join(' · ')+
      ' / '+(t.important?'important':'normal')+' / order '+(t.rank[4]+1)));
    $('trace').append(row);
  }
}

function render() {
  renderRules();
  renderProofs();
  renderReceipt();
}

function reset() {
  const preset=catalogue.presets.find(p=>p.id===$('preset').value);
  state=initialState(preset.rules);
  selected='lead';
  $('trace-property').value='color';
  $('error').hidden=true;
  render();
}

async function load() {
  $('loading').hidden=false;
  $('load-error').hidden=true;
  $('lab').hidden=true;
  try {
    const response=await fetch('./catalogue.json');
    if (!response.ok) throw new Error('Catalogue HTTP error.');
    catalogue=validateCatalogue(await response.json());
    $('preset').replaceChildren();
    catalogue.presets.forEach(p=>option($('preset'),p.id,p.name));
    reset();
    $('lab').hidden=false;
  } catch {
    $('load-error').hidden=false;
  } finally {
    $('loading').hidden=true;
  }
}

$('preset').addEventListener('change',reset);
$('reset').addEventListener('click',reset);
$('retry').addEventListener('click',load);
$('trace-property').addEventListener('change',renderReceipt);
$('add').addEventListener('click',()=>{
  const old=state.rules.map(r=>r.id);
  edit({type:'add'});
  const added=state.rules.find(r=>!old.includes(r.id));
  if (added) focus(added.id+'-selector');
});
$('undo').addEventListener('click',()=>{
  edit({type:'undo'});
  if ($('undo').disabled) $('reset').focus();
});
load();
