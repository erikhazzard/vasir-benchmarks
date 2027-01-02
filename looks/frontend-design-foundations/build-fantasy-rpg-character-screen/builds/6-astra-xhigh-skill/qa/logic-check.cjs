const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

// These checks exercise state and generated content, not browser layout or focus.
function setup(saved = null, unavailable = false) {
  const nodes = new Map();
  const storage = new Map(saved === null ? [] : [['aetherfall-character-v1', saved]]);
  function node(selector) {
    if(nodes.has(selector)) return nodes.get(selector);
    const classes = new Set();
    const handlers = {};
    const n = {innerHTML:'',textContent:'',value:'',hidden:false,open:false,isConnected:true,style:{},naturalWidth:1024,complete:true,
      classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),toggle:(c,on)=>on?classes.add(c):classes.delete(c)},
      addEventListener:(name,fn)=>{handlers[name]=fn;},querySelectorAll:()=>[],hasAttribute:()=>false,
      setAttribute:()=>{},removeAttribute:()=>{},focus:()=>{},showModal:()=>{n.open=true;},close:()=>{n.open=false;handlers.close?.();},animate:()=>{},
    };
    nodes.set(selector,n);return n;
  }
  const context=vm.createContext({console,structuredClone,
    document:{querySelector:node,querySelectorAll:()=>[],addEventListener:()=>{},activeElement:node('opener'),body:node('body'),documentElement:node('root')},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(unavailable)throw new Error('Storage blocked');storage.set(k,v);}},
    matchMedia:()=>({matches:false}),HTMLInputElement:class{},HTMLSelectElement:class{},HTMLTextAreaElement:class{},
  });
  const run=code=>vm.runInContext(code,context);
  run(fs.readFileSync('aether-character/dist/app.js','utf8'));
  return {run,node,storage};
}
const t=setup();
assert.equal(t.run('getStats().attack'),246);
assert.equal(t.run('getStats().defense'),182);
assert.equal(t.run('getItemLevel()'),142);
t.run("showEquipment('weapon','nightfall')");
assert.ok(t.node('#item-comparison').innerHTML.includes('246 → 262'));
assert.ok(t.node('#item-comparison').innerHTML.includes('164 → 148'));
assert.ok(t.node('#item-comparison').innerHTML.includes('Replaces Dawnbringer'));
t.run('equipItem()');
assert.equal(t.run('getStats().attack'),262);
assert.equal(JSON.parse(t.storage.get('aetherfall-character-v1')).equipment.weapon,'nightfall');
t.run('undoAction()');
assert.equal(t.run('getStats().attack'),246);
t.run("showEquipment('weapon','solstice'); equipItem()");
assert.equal(t.run('state.equipment.weapon'),'dawnbringer');
t.run('closeModal(); optimizeEquipment()');
assert.ok(t.run('getStats().attack')>246);
assert.ok(t.run('Object.values(state.equipment).every(id=>getItem(id).requirement<=38)'));
t.run('undoAction()');
assert.equal(t.run('getItemLevel()'),142);
t.run("equipAbility('renewal',1)");
assert.equal(t.run('state.abilities[1]'),'renewal');
t.run("equipAbility('renewal',0)");
assert.equal(t.run('state.abilities[0]'),'astral-slash');
t.run('undoAction()');
assert.equal(t.run('state.abilities[1]'),'aegis');
t.run('showInventory()');
t.node('#inventory-search').value='moon';t.node('#inventory-filter').value='all';t.node('#inventory-sort').value='level';
t.run('renderInventory()');assert.ok(t.node('#inventory-results').innerHTML.includes('Moonstone Pendant'));
assert.ok(!t.node('#inventory-results').innerHTML.includes('Dawnbringer'));
t.node('#inventory-search').value='not-an-item';t.run('renderInventory()');
assert.ok(t.node('#inventory-results').innerHTML.includes('No equipment matches'));
const malformed=setup('{broken');assert.equal(malformed.run('getStats().attack'),246);
const invalid=setup(JSON.stringify({equipment:{weapon:'solstice'},abilities:['fake','fake','fake']}));
assert.equal(invalid.run('state.equipment.weapon'),'dawnbringer');
assert.equal(invalid.run('state.abilities.length'),3);
const blocked=setup(null,true);assert.ok(blocked.node('#save-state').innerHTML.includes('Session only'));
console.log('PASS: equip comparisons, stat updates, persistence, undo, level restrictions, optimization, ability replacement, duplicate prevention, inventory search, empty state, corrupted saves, and unavailable storage.');
