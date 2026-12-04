const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = fs.readFileSync('dist/app.js', 'utf8');
const memory = new Map();
function environment(blocked = false) {
  const elements = new Map();
  let document;
  const element = key => {
    if (elements.has(key)) return elements.get(key);
    const classes = new Set();
    const listeners = new Map();
    const node = { innerHTML:'', textContent:'', value:'', open:false, hidden:false, isConnected:true,
      classList:{add:v=>classes.add(v),remove:v=>classes.delete(v),toggle:(v,b)=>b?classes.add(v):classes.delete(v)},
      setAttribute(){}, removeAttribute(){}, querySelectorAll:()=>[],
      addEventListener:(event,fn)=>listeners.set(event,fn),
      showModal(){this.open=true;}, close(){this.open=false;listeners.get('close')?.();},
      focus(){document.activeElement=this;}, animate(){}, style:{setProperty(){}} };
    elements.set(key,node);return node;
  };
  document={getElementById:element,querySelector:element,querySelectorAll:()=>[],addEventListener(){},documentElement:element('html'),body:element('body'),activeElement:element('trigger')};
  const localStorage={getItem:key=>{if(blocked)throw Error('denied');return memory.get(key)||null;},setItem:(key,value)=>{if(blocked)throw Error('denied');memory.set(key,value);}};
  const ctx=vm.createContext({document,localStorage,matchMedia:()=>({matches:true}),setTimeout:()=>1,clearTimeout(){},console,assert});
  vm.runInContext(source,ctx);
  return {ctx,elements,run:code=>vm.runInContext(code,ctx)};
}
let env=environment();
env.run(`assert.equal(member().name,'Caelan Ashford');assert.equal(statsFor().attack,324);assert.equal(statsFor().strength,186);assert.equal(statsFor().defense,268);`);
env.run(`const preview=itemCard(lookup('ring'));assert.ok(preview.includes('Replaces <strong>Moonstone Pendant'));assert.ok(preview.includes('18.3% → 17.1%'));assert.ok(preview.includes('186 → 204'));`);
env.run(`equipItem('starfall');assert.equal(state.gear[0][0],'dawn');equipItem('tides');assert.equal(state.gear[0][0],'dawn');equipItem('oath');assert.equal(statsFor().attack,312);assert.equal(statsFor().defense,288);`);
env.run(`state.member=1;render();assert.equal(member().job,'Tidecaller');assert.equal(state.gear[1][0],'tides');assert.equal(state.gear[0][0],'oath');`);
env.run(`setView('abilities');assert.equal($('ability-list').hidden,false);assert.equal($('equipment-list').hidden,true);assert.equal($('loadout-title').textContent,'Signature abilities');`);
env.run(`setView('character');optimize();assert.equal(state.gear[1][0],'tides');assert.equal(state.gear[1][2],'robe');`);
env.run(`state.member=0;render();optimize();assert.equal(state.gear[0][0],'dawn');assert.equal(state.gear[0][4],'ring');assert.ok(!state.gear[0].includes('starfall'));`);
env.run(`showInventory();$('item-search').value='nightwind';$('item-filter').value='all';renderInventory();assert.ok($('inventory-results').innerHTML.includes('Nightwind'));assert.ok($('inventory-results').innerHTML.includes('Requires Wayfarer'));assert.ok(!$('inventory-results').innerHTML.includes('Dawnbringer'));$('item-search').value='no such item';renderInventory();assert.ok($('inventory-results').innerHTML.includes('Try another name'));`);
env.run(`state.skills[0]=2;persist();`);
env=environment();
env.run(`assert.equal(state.skills[0],2);assert.equal(state.gear[0][4],'ring');`);
const blocked=environment(true);
blocked.run(`assert.ok($('save-state').innerHTML.includes('storage unavailable'));assert.equal(member().name,'Caelan Ashford');`);
console.log('PASS: default stats, projected totals, derived critical chance, level/job restrictions, equipment changes, independent party state, ability view, optimization, inventory filtering, persistence, storage failure.');
