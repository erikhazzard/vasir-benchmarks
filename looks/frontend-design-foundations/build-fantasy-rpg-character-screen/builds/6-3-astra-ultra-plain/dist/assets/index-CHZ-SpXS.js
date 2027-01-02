(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const l of s.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&o(l)}).observe(document,{childList:!0,subtree:!0});function a(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(n){if(n.ep)return;n.ep=!0;const s=a(n);fetch(n.href,s)}})();const u=e=>`<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">${e}</svg>`,q="M12 1Q16 4 22 4.5C22 14.5 19.8 18.2 12 23C4.2 18.2 2 14.5 2 4.5Q8 4 12 1Z",R="M12 11C11 9.3 8 7.7 8 4.7C8 2.2 10.5 1.4 12 3C13.5 1.4 16 2.2 16 4.7C16 7.7 13 9.3 12 11Z",Z="M9.5 8C7 7.7 3.1 6.4.2 4Q.5 8.7 7 10.4L1.9 9.7Q3.2 13 8 13.2L4.6 13.7Q6.5 16.1 9.5 15.9Z",f={attack:u(`
    <g transform="rotate(45 12 12)">
      <path d="M12-2.3L14.5 2V15H9.5V2ZM12 1V14L13.3 12.8V3Z"/>
      <path d="M5.4 14.1L9 16H15L18.6 14.1L17 17.8H13V22L13.8 23.6L12 25.5L10.2 23.6L11 22V17.8H7Z"/>
    </g>`),defense:u(`
    <path d="${q}M12 3.7Q9.5 5.5 4.3 6.4Q4.6 16 12 20.5Q19.4 16 19.7 6.4Q14.5 5.5 12 3.7Z"/>
    <path d="M12 5.6Q14 7 18.1 7.7Q17.6 14 12 18.6Z"/>`),magic:u(`
    <path d="M11 .5L13 8L16 6.5L14.6 9.6L22 12L14.6 14.1L16.5 17.5L13 15.8L11 23.5L9 15.8L5.5 17.5L7.4 14.1L0 12L7.4 9.6L5.5 6.5L9 8ZM11 8.6L8.6 12L11 15.4L13.4 12Z"/>
    <path d="M20 0L21 3L23.9 4L21 5L20 8L19 5L16.1 4L19 3ZM3.5 16L4.4 18.6L7 19.5L4.4 20.4L3.5 23L2.6 20.4L0 19.5L2.6 18.6Z"/>`),resistance:u(`
    <path d="${q}M12 4L10 9L5 11L10 13L12 19L14 13L19 11L14 9Z"/>
    <path d="M12 9L13.3 11L12 13L10.7 11Z"/>`),speed:u(`
    <path d="M.7 21.6Q3.4 18.8 4.4 13C5.4 7 8.3 6.4 13 5.5Q20 4.2 23.8 1.8Q22 8.8 10.1 10.2Q15.6 10.4 21 8.5Q19 13.6 8.6 14.1Q13 14.8 17.4 13.7Q14.5 18 6.6 18.1Q4 21 .7 21.6Z"/>`),luck:u(`
    <g transform="rotate(45 12 12) scale(1.07) translate(-.78 -.78)">
      ${[0,90,180,270].map(e=>`<path transform="rotate(${e} 12 12)" d="${R}"/>`).join("")}
    </g>
    <path d="M11.6 12Q13 19 9 22L12 23Q14 18 12.5 12Z"/>`),knight:u(`
    <path d="${Z}"/>
    <path transform="translate(24 0) scale(-1 1)" d="${Z}"/>
    <path d="M12 .1L13.5 1.7L13 4.8L17 4L15.5 6.6H8.5L7 4L11 4.8L10.5 1.7ZM10.6 7.8H13.4V19L12 23.8L10.6 19Z"/>`),mage:u(`
    <g transform="rotate(38 12 12)">
      <path d="M12-1.9L14.4 2L12 5.6L9.6 2Z"/>
      <path d="M8-1.7Q5 4 12 7Q19 4 16-1.7Q22 3 15 8L16 9H8L9 8Q2 3 8-1.7ZM10.4 10H13.6L12.7 22L12 25.3L11.3 22Z"/>
    </g>`),ranger:u(`
    <path d="M1 3.1L5.6 3.8Q13.1 3.3 16.6 8.6Q20.7 12 20.2 18.4L20.9 23L18.7 20.8L17.8 16Q16.5 7.6 8 6.2L3.2 5.3Z"/>
    <path d="M1 3.1L20.9 23" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <path d="M23 1L20.6 8L19.1 6.2L6.6 18.7L6.1 21L1 23L3 17.9L5.3 17.4L17.8 4.9L16 3.4Z"/>`)},h={attack:"Attack",defense:"Defense",magic:"Magic",resistance:"Magic Defense",speed:"Speed",luck:"Luck"},k=["Weapon","Head","Body","Hands","Feet","Accessory"],m=[["Astral Edge",{attack:60,magic:18,speed:8}],["Valkyrie Circlet",{defense:14,resistance:22,magic:12}],["Celestial Mail",{defense:56,resistance:25}],["Aegis Gauntlets",{attack:12,defense:20}],["Silver Greaves",{defense:20,speed:14}],["Azure Pendant",{resistance:22,magic:16,luck:8}],["Emberfang",{attack:78,speed:6}],["Dawn Helm",{defense:34,attack:6,resistance:10}],["Duskplate",{defense:64,attack:10,speed:-4}],["Falcon Grips",{attack:16,speed:18,luck:4}],["Wayfarer Boots",{speed:28,luck:10}],["Twilight Ring",{magic:12,speed:12,luck:24}],["Astral Scepter",{magic:75,resistance:14}],["Oracle Hat",{magic:32,resistance:16}],["Sylvan Recurve",{attack:45,speed:32,luck:14}],["Forest Hood",{speed:18,luck:20,defense:8}]].map(([e,t],a)=>({name:e,bonuses:t,id:a})),c=[{id:"seren",name:"Seren Vale",role:"Lunar Knight",glyph:"knight",level:42,vitals:[[3420,4180],[186,240],[12450,18e3]],base:[176,82,96,89,106,64],equipment:[0,1,2,3,4,5],weapons:[0,6],helmets:[1,7],priority:"defense",origin:"Asterfall",age:25,affinity:"Light",allegiance:"Order of the Moon",story:"Seren stood watch at the western gate on the night the moon went dark. By dawn the city was empty, and a strange blue light burned along the edge of her sword.",goal:"Find the missing citizens of Asterfall.",skills:[["Crescent Slash",12,"attack","Sweep your blade in a silver arc, dealing physical damage to all enemies in front of you."],["Moonlit Aegis",24,"defense","Raise a barrier that absorbs damage equal to 30% of your maximum HP for three turns."],["Radiant Thrust",18,"magic","Pierce a single foe with a lance of light. Deals double damage to enemies weak to light."],["Starlight Veil",32,"resistance","Protect the party from magic damage and remove silence for four turns."],["Silver Rush",14,"speed","Dash at a distant enemy. The next attack against that enemy is guaranteed to hit."],["Eclipse",0,"knight","Unleash the full strength of Astral Edge in a flurry of seven strikes against a single enemy."]]},{id:"kael",name:"Kael Voss",role:"Star Magus",glyph:"mage",level:41,vitals:[[2160,2540],[358,418],[13920,16200]],base:[66,32,142,106,72,54],equipment:[12,13,2,3,10,11],weapons:[12,0],helmets:[13,1],priority:"magic",origin:"Velaris",age:27,affinity:"Shadow",allegiance:"Astral Archive",story:"A prodigy of the Astral Archive, Kael lost his title when he opened the forbidden atlas. Its stars have been shifting ever since, drawing a path toward the vanished city.",goal:"Read the final page of the moving atlas.",skills:[["Shadow Bolt",16,"attack","Fire a bolt of dark energy at one enemy, ignoring half of its magic defense."],["Void Ward",24,"defense","Draw a circle of starlight that absorbs the next physical attack against an ally."],["Meteor Shower",40,"magic","Call down five shards of starfire on random enemies."],["Spell Mirror",22,"resistance","Reflect the next hostile spell back at its caster."],["Time Shift",18,"speed","Advance one ally to the front of the turn order."],["Supernova",0,"mage","Collapse a star into a burst of arcane energy, dealing immense magic damage to all enemies."]]},{id:"lyra",name:"Lyra Ashen",role:"Wind Ranger",glyph:"ranger",level:40,vitals:[[2860,3070],[125,205],[9570,14500]],base:[134,42,64,86,103,76],equipment:[14,15,8,9,10,5],weapons:[14,6],helmets:[15,7],priority:"speed",origin:"Eldergrove",age:26,affinity:"Wind",allegiance:"Verdant Watch",story:"Lyra knows every trail beneath the elder trees. When a silver arrow fell from a cloudless sky, she followed its flight back across the mountains and into the company of strangers.",goal:"Discover who forged the silver arrow.",skills:[["Twin Arrows",10,"attack","Loose two arrows at one enemy. Each hit has a chance to strike a weak point."],["Briar Snare",18,"defense","Bind an enemy with thorny vines and reduce its damage for three turns."],["Gale Shot",22,"magic","Send a wind-charged arrow through a line of enemies."],["Forest Grace",30,"resistance","Cleanse the party of poison and grant immunity to it for three turns."],["Quickstep",16,"speed","Double your speed and dodge the next attack."],["Tempest",0,"ranger","Summon a storm of arrows that deals wind damage to all enemies and interrupts spellcasting."]]}];function M(e){return[e.weapons,e.helmets,[2,8],[3,9],[4,10],[5,11]]}function j(e,t){return Object.keys(h).map((a,o)=>t.reduce((n,s)=>n+(m[s].bonuses[a]||0),e.base[o]))}const P="moonlit-party-v1";function I(){try{const e=JSON.parse(localStorage.getItem(P));c.forEach(t=>{const a=e?.[t.id];Array.isArray(a)&&a.length===k.length&&M(t).every((o,n)=>o.includes(a[n]))&&(t.equipment=a)})}catch{}}function N(e,t){e.equipment=t;try{localStorage.setItem(P,JSON.stringify(Object.fromEntries(c.map(a=>[a.id,a.equipment]))))}catch{}}function K(e,t){return M(e).map((a,o)=>{const n=s=>m[s].bonuses[t]||0;return a.reduce((s,l)=>n(l)>n(s)?l:s,e.equipment[o])})}const r=e=>document.querySelector(e),d=r("#dialog"),T=["Overview","Abilities","Profile"],E=e=>"/art/"+e+".webp",O=e=>e.toLocaleString("en-US"),V=Object.keys(h),L='<svg class="chevron" viewBox="0 0 14 22" aria-hidden="true"><path fill="currentColor" d="M1 1L13 11 1 21 7.2 11Z"/></svg>',p=e=>`<h2>${e}<span class="rule"></span></h2>`,S=e=>`<span class="item-icon" aria-hidden="true"><span style="--x:${e%4*100/3}%;--y:${Math.floor(e/4)*100/3}%"></span></span>`;let i=c[0],g=0,y=0,A,w;I();r("#art").innerHTML=c.map(e=>`<img id="${e.id}" src="${E(e.id)}" alt="" fetchpriority="${e===i?"high":"low"}">`).join("");r("#motes").innerHTML=Array.from({length:54},(e,t)=>`<i style="left:${t*38.1966%100}%;top:${t*61.71%100}%;--delay:-${t*5.351%9}s;--size:${1+t%3*.7}px"></i>`).join("");function W(){r("#party").innerHTML=`
    <button aria-label="Previous character" data-action="prev">${L}</button>
    ${c.map(({name:e,id:t},a)=>`
      <button class="portrait" data-action="character" data-index="${a}" aria-pressed="${i.id===t}" aria-label="${e}" title="${e}">
        <span style="background-image:url('${E(t)}')"></span>
      </button>`).join("")}
    <button aria-label="Next character" data-action="next">${L}</button>`,r("#pages").innerHTML=T.map((e,t)=>`
    <button aria-current="${t===g?"page":"false"}" data-action="page" data-index="${t}">${e}</button>`).join("")}function C(){return`<section class="identity">
    <h1>${i.name}</h1>
    <div class="job">
      ${f[i.glyph]}${i.role}
      <span class="rank">Lv. <strong>${i.level}</strong></span>
    </div>
  </section>`}function F(){return`<div class="vitals">${i.vitals.map(([e,t],a)=>{const o=["HP","MP","EXP"][a];return`<div class="vital ${o}">
      <div><b>${o}</b><span>${O(e)}<small>/</small><em>${O(t)}</em></span></div>
      <div class="track"><div style="width:${100*e/t}%"></div></div>
    </div>`}).join("")}</div>`}function Q(e,t=!1){const a=j(i,e),o=j(i,i.equipment);return`<dl class="stats">${V.map((n,s)=>{const l=a[s]-o[s];return`<div>
      <dt>${f[n]}${h[n]}</dt>
      <dd>${a[s]}${t?`<span class="change ${l>0?"up":l<0?"down":""}">${l?(l>0?"+":"")+l:"—"}</span>`:""}</dd>
    </div>`}).join("")}</dl>`}function U(){return`<section class="gear column">
    ${p("Equipment")}
    <div class="items">${i.equipment.map((e,t)=>`
      <button data-action="gear" data-index="${t}" aria-haspopup="dialog">
        ${S(e)}
        <span><small>${k[t]}</small>${m[e].name}</span>${L}
      </button>`).join("")}
    </div>
    <button class="ornate" data-action="optimize" aria-haspopup="dialog">${f.magic}Optimize Gear</button>
  </section>`}function Y(){return`<div class="status column">
    ${C()}${F()}
    <section class="attributes">${p("Attributes")}${Q(i.equipment)}</section>
  </div>${U()}`}function X(){const[e,t,a,o]=i.skills[y];return`<div class="column skills">
    ${C()}
    <section>${p("Abilities")}
      <div class="items">${i.skills.map(([n,s,l],H)=>`
        <button data-action="skill" data-index="${H}" aria-pressed="${H===y}">
          <span class="skill-icon">${f[l]}</span><span><small>${s?s+" MP":"Limit Break"}</small>${n}</span>${L}
        </button>`).join("")}
      </div>
    </section>
  </div>
  <section class="column skill-detail" aria-live="polite">
    ${p("Ability Details")}
    <div class="skill-emblem">${f[a]}</div>
    <h3>${e}</h3><small>${t?t+" MP":"Limit Break"}</small>
    <p>${o}</p>
  </section>`}function J(){const e={Age:i.age,Origin:i.origin,Affinity:i.affinity,Allegiance:i.allegiance};return`<div class="column profile">${C()}
    <section>${p("Profile")}
      <dl class="stats">${Object.entries(e).map(([t,a])=>`<div><dt>${t}</dt><dd>${a}</dd></div>`).join("")}</dl>
    </section>
  </div>
  <section class="column story">
    ${p("Biography")}<p>${i.story}</p>
    ${p("Personal Quest")}<p>${i.goal}</p>
  </section>`}function $(){clearTimeout(w),r("#toast").textContent="";const e=document.activeElement,t=e.dataset;document.title=T[g]+" · "+i.name;for(const a of c)r("#"+a.id).classList.toggle("active",a===i);if(W(),r("#main").className=`shell page-${g}`,r("#main").innerHTML=[Y,X,J][g](),t.action&&!e.isConnected){const a=t.index===void 0?"":`[data-index="${t.index}"]`;r(`[data-action="${t.action}"]${a}`)?.focus({preventScroll:!0})}}function b(e){c[e]!==i&&(i=c[e],y=0,$())}function x(e,t){d.innerHTML=`
    <button data-action="close" aria-label="Close" class="close">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" stroke="currentColor" stroke-width="1.5"><path d="M3 3L19 19M3 19L19 3"/></svg>
    </button>
    <h3 id="dialog-title">${e}</h3>${t}`,d.showModal()}function _(e){const t=M(i)[e],a=i.equipment[e],o=t.find(s=>a!==s),n=i.equipment.with(e,o);x("Change "+k[e],`
    <div class="swap">${[a,o].map((s,l)=>`
      <div>${S(s)}<small>${l?"Available":"Equipped"}</small>${m[s].name}</div>`).join(L)}
    </div>
    ${p("Attribute Preview")}
    ${Q(n,!0)}
    <button class="ornate" data-action="confirm">Equip ${m[o].name}</button>`),A=()=>z(n,m[o].name+" equipped")}function ee(){x("Optimize Gear",`
    <label class="optimization">Maximize
      <select>${V.map(a=>`<option value="${a}" ${i.priority===a?"selected":""}>${h[a]}</option>`).join("")}</select>
    </label>
    <div class="recommendation"></div>
    <button class="ornate" data-action="confirm">Apply Gear</button>`);const e=d.querySelector("select");function t(){const a=K(i,e.value),o=a.filter((n,s)=>i.equipment[s]!==n);r(".recommendation").innerHTML=`
      <div class="changes">${o.length?o.map(n=>`<span>${S(n)}${m[n].name}</span>`).join(""):`Your current gear already maximizes ${h[e.value].toLowerCase()}.`}</div>
      ${p("Attribute Preview")}${Q(a,!0)}`,d.querySelector("[data-action=confirm]").disabled=!o.length,A=()=>z(a,h[e.value]+" maximized")}e.onchange=t,t()}function z(e,t){d.close(),N(i,e),$(),clearTimeout(w),r("#toast").textContent=t,w=setTimeout(()=>r("#toast").textContent="",2300)}function B(){x("Controls",`<dl class="stats controls">${[["Switch character","Q","E"],["Change page","1","2","3"],["Hide or show UI","H"],["Controls","?"],["Close window","Esc"]].map(([t,...a])=>`
    <div><dt>${t}</dt><dd>${a.map(o=>`<kbd>${o}</kbd>`).join("")}</dd></div>`).join("")}
  </dl>`)}function D(){r("#toast").textContent="";const e=document.body.classList.toggle("cinema");r("#screen").inert=e,r("#restore").hidden=!e,e?r("#restore").focus({preventScroll:!0}):r("[data-action=hide]").focus({preventScroll:!0})}const v={character:b,prev:()=>b((c.indexOf(i)+c.length-1)%c.length),next:()=>b((c.indexOf(i)+1)%c.length),page:e=>{g=e,$(),window.scrollY&&window.scrollTo({top:0})},skill:e=>{y=e,$(),window.matchMedia("(max-width: 700px)").matches&&r(".skill-detail").scrollIntoView({block:"nearest"})},gear:_,optimize:ee,confirm:()=>A(),close:()=>d.close(),hide:D,controls:B};document.addEventListener("click",e=>{const t=e.target.closest("button[data-action]");if(t&&v[t.dataset.action](Number(t.dataset.index)),e.target===d){const a=d.getBoundingClientRect();(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)&&d.close()}});document.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||d.open)return;const t=e.key.toLowerCase();if(t==="h"||t==="escape"&&r("#screen").inert)D();else if(t==="q")v.prev();else if(t==="e")v.next();else{if(r("#screen").inert)return;["1","2","3"].includes(t)?v.page(Number(t)-1):t==="?"&&B()}});const te=Date.now();function G(){const e=138276+Math.floor((Date.now()-te)/1e3);r("#timer").textContent=[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}G();setInterval(G,1e3);$();
