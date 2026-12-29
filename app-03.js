
/* Add a new script by adding one entry to SCRIPTS. Credits are seconds generated x 3, plus 0.75 per reference image. */
var SCRIPTS=[
 {id:"0063",name:"Who Steals a Whole Tree",kind:"2D animation, dialogue",body:"2:06",parts:7,hooks:[9,7,6,9,6,13,8],gens:21,genSec:271,finalSec:184.3,done:7,
  credits:[["Reference sheets",1.875],["Hooks V1 to V6",150],["Main body, first pass",378],["Fixes and redos",261],["Hook V7",24]],
  fixes:[["Tree fix","Three clips redone (82 s) after the burned tree kept reappearing: 246 credits."],["Richard shot","One 5-second insert for the phone screen: 15 credits."]]},
 {id:"0065",name:"The Rented Suit",kind:"2D animation, narrated",body:"3:35",parts:12,hooks:[5,7,6,7,6,8,8],gens:23,genSec:279,finalSec:262.1,done:7,
  credits:[["Reference sheets",1.875],["Hooks V1 to V6",117],["Main body, first pass",648],["Fixes and redos",48],["Hook V7",24]],
  fixes:[["Glitch inserts","Three short inserts (12 s) for the break room, the store aisle and the laptop: 36 credits."],["Richard shot","One 4-second insert for the laptop screen: 12 credits."]]},
 {id:"0067",name:"One More Christmas",kind:"Photoreal, two friends",body:"2:37",parts:7,hooks:[9.5,10.8,7.4,5.8,6.5,10,8],gens:17,genSec:257,finalSec:214.6,done:7,
  credits:[["Reference images",2.25],["Hooks V1 to V6",162],["Main body, first pass",507],["Fixes and redos",78],["Hook V7",24]],
  fixes:[["Hook redos","Hook V3 redone twice and Hook V6 once (26 s) after they copied the reference clip's opening words: 78 credits."],["Dead air","14 seconds of pauses cut in the edit, at no credit cost."]]}
];
var STAGES=["Script timed","References","Hooks","Main body","Word check","Captions","Title cards","Music","Sign-off"];
var COLORS=["#8a8178","#ffd9a0","#ffa233","#ff5a12","#a8481c"];
function tot(s){return s.credits.reduce(function(a,c){return a+c[1]},0)}
function fmt(n,d){return n.toLocaleString("en-US",{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function mmss(sec){var m=Math.floor(sec/60),r=Math.round(sec-m*60);return m+":"+(r<10?"0":"")+r}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
var current=0;
function renderCompare(){
  var tb=document.getElementById("cmp");tb.textContent="";var T=0,G=0,F=0,X=0;
  SCRIPTS.forEach(function(s){var t=tot(s),fx=s.credits[3][1];T+=t;G+=s.gens;F+=s.finalSec;X+=fx;
    var tr=el("tr");[s.id+" · "+s.name,fmt(t,1),s.gens,mmss(s.finalSec),fmt(t/s.finalSec,2),fmt(fx)+" ("+Math.round(fx/t*100)+"%)"].forEach(function(v,i){var td=el("td");if(i===1){td.appendChild(el("b",null,v))}else td.textContent=v;tr.appendChild(td)});tb.appendChild(tr)});
  var tr=el("tr","tot");["All scripts",fmt(T),G,mmss(F),fmt(T/F,2),fmt(X)+" ("+Math.round(X/T*100)+"%)"].forEach(function(v){tr.appendChild(el("td",null,v))});tb.appendChild(tr);
  var ov=document.getElementById("ovScripts");if(!ov)return;ov.textContent="";var max=Math.max.apply(null,SCRIPTS.map(tot));
  SCRIPTS.forEach(function(s,i){var a=el("a","row");a.href="#scripts";a.style.textDecoration="none";a.addEventListener("click",function(){current=i;renderTabs();renderDetail()});
    a.appendChild(el("span",null,s.id+" "+s.name));var tr=el("div","track"),b=el("b");b.style.width=(tot(s)/max*100)+"%";tr.appendChild(b);a.appendChild(tr);a.appendChild(el("span","num",fmt(tot(s))));ov.appendChild(a)});
}
function renderTabs(){
  var w=document.getElementById("stabs");w.textContent="";
  SCRIPTS.forEach(function(s,i){var b=el("button","tab");b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-selected",i===current?"true":"false");b.appendChild(document.createTextNode(s.id+" · "+s.name));b.appendChild(el("small",null,fmt(tot(s),1)+" credits"));b.addEventListener("click",function(){current=i;renderTabs();renderDetail()});w.appendChild(b)});
}
function tile(label,value,sub){var c=el("div","card tile");c.appendChild(el("div","eyebrow",label));c.appendChild(el("div","v num",value));c.appendChild(el("div","mute",sub));return c}
function renderDetail(){
  var s=SCRIPTS[current],t=tot(s),g=document.getElementById("sdetail");g.textContent="";
  var head=el("div","card span12"),hh=el("div","sd-head"),l=el("div");l.appendChild(el("div","code",s.id+" · "+s.kind));l.appendChild(el("h3",null,s.name));hh.appendChild(l);
  var st=el("div","stages");STAGES.forEach(function(n,i){st.appendChild(el("span","st"+(i<s.done?"":" no"),n))});hh.appendChild(st);head.appendChild(hh);g.appendChild(head);
  var c1=tile("Credits used",fmt(t,1),"Video and reference images");c1.classList.add("glow");g.appendChild(c1);
  g.appendChild(tile("Per finished second",fmt(t/s.finalSec,2),"Credits, against a base rate of 3"));
  g.appendChild(tile("Footage used",Math.round(s.finalSec/s.genSec*100)+"%",Math.round(s.finalSec)+" of "+s.genSec+" seconds generated"));
  g.appendChild(tile("Finished video",mmss(s.finalSec),"7 hooks, main body "+s.body+" in "+s.parts+" parts"));
  var sp=el("div","card span7"),ch=el("div","chead"),d=el("div");d.appendChild(el("h3",null,"Where the credits went"));ch.appendChild(d);ch.appendChild(el("span","pill",s.gens+" clips generated"));sp.appendChild(ch);
  var stack=el("div","stack"),leg=el("div","leg");
  s.credits.forEach(function(c,i){var seg=el("i");seg.style.width=Math.max(c[1]/t*100,.8)+"%";seg.style.background=COLORS[i];stack.appendChild(seg);
    var r=el("div"),u=el("u");u.style.background=COLORS[i];r.appendChild(u);r.appendChild(el("span",null,c[0]));r.appendChild(el("b",null,fmt(c[1],c[1]%1?2:0)));r.appendChild(el("span",null,(c[1]/t*100<1?"<1":Math.round(c[1]/t*100))+"%"));leg.appendChild(r)});
  sp.appendChild(stack);sp.appendChild(leg);g.appendChild(sp);
  var hc=el("div","card span5"),h2=el("div","chead"),d2=el("div");d2.appendChild(el("h3",null,"Hook lengths"));d2.appendChild(el("div","mute","Finished seconds, V1 to V7"));h2.appendChild(d2);hc.appendChild(h2);
  var hk=el("div","hk"),mx=Math.max.apply(null,s.hooks);s.hooks.forEach(function(v,i){var c=el("div");c.appendChild(el("b","num",String(v)));var bar=el("i");bar.style.height=(v/mx*70)+"%";c.appendChild(bar);c.appendChild(el("span",null,"V"+(i+1)));hk.appendChild(c)});hc.appendChild(hk);
  var ul=el("ul","fix");ul.style.marginTop="18px";s.fixes.forEach(function(f){var li=el("li");li.appendChild(el("b",null,f[0]+". "));li.appendChild(document.createTextNode(f[1]));ul.appendChild(li)});hc.appendChild(ul);g.appendChild(hc);
}
function route(){
  var v=(location.hash||"#overview").slice(1),views=[].slice.call(document.querySelectorAll(".view"));
  if(!views.some(function(x){return x.dataset.view===v&&(!x.hasAttribute("data-owner")||document.body.classList.contains("is-owner"))}))v="overview";
  views.forEach(function(x){x.classList.toggle("on",x.dataset.view===v)});
  [].forEach.call(document.querySelectorAll("nav a"),function(a){var on=a.dataset.nav===v;a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  window.scrollTo(0,0);
}
addEventListener("hashchange",route);
renderCompare();renderTabs();renderDetail();route();
/* Skill download: the skill's text files sit beside the page and are zipped on request. */
(function(){
  var btn=document.getElementById("dl"),msg=document.getElementById("dlmsg"),list=document.getElementById("flist"),files=null,dl=null;
  var NOTES={"SKILL.md":"The method and rules","prompt-examples.md":"Prompts that worked","align.py":"Caption timing","combine.py":"Joins the parts","example_build_the_postcard.py":"A full worked build","track.py":"Tracks a phone screen","track_still.py":"Tracks a still frame"};
  Promise.all([fetch("skill-files-1.json"),fetch("skill-files-2.json")]).then(function(r){return Promise.all(r.map(function(x){return x.json()}))}).then(function(a){return{json:function(){return a[0].concat(a[1])}}}).then(function(r){return r.json()}).then(function(f){files=f;f.forEach(function(x){var li=el("li"),n=x.path.split("/").pop(),c=el("code",null,n);li.appendChild(c);li.appendChild(el("span",null,NOTES[n]||""));list.appendChild(li)});ready()}).catch(function(){msg.textContent="The skill files could not be loaded. Reload the page to try again."});
  var use=window.kitHost&&window.kitHost.use?window.kitHost.use("downloads"):Promise.resolve(null);
  use.then(function(d){dl=d;ready(true)}).catch(function(){ready(true)});
  function ready(known){if(files&&dl){btn.disabled=false;msg.textContent="Seven files, packaged as ai-drama-happy-wan.zip."}else if(known&&!dl){msg.textContent="This view can't save files. Open the dashboard in Claude on a computer, signed in to the team's organization."}}
  btn.addEventListener("click",function(){
    if(!files||!dl||!window.JSZip)return;btn.disabled=true;msg.textContent="Packaging…";
    var z=new JSZip();files.forEach(function(x){z.file(x.path,x.text)});
    z.generateAsync({type:"blob"}).then(function(b){return dl.save({filename:"ai-drama-happy-wan.zip",data:b})}).then(function(){msg.textContent="Saved. Now add it to your Claude skills.";logAct("Downloaded the skill");saveST()}).catch(function(e){var c=e&&e.code;msg.textContent=c==="declined"?"Download cancelled.":c==="rate_limited"?"A save prompt is already open. Answer it, then try again.":"The file could not be saved from this view. Open the dashboard in a browser on a computer."}).then(function(){btn.disabled=false});
  });
})();

