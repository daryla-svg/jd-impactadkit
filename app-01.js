
/* ---------- Standalone host: sign-in, a per-browser data store, and stand-ins for what the Claude page provided ---------- */
(function(){
  var SALT="7d548f95e956e9d7",USER_HASH="d854a9785b031c09e6971159cbb48eaf8c689df517eeb17ea644b158897a9057",PASS_HASH="13457a24175aea5ea6f5db3959b9b6b18ea1d1d2ec67fd0a60306d8975cbc4ca",SKEY="kit-site-session",DKEY="kit-site-db";
  var ME={id:"u_admin",name:"Daryl",title:"AI Master"};
  var ROSTER=[{"id": "andrew-ulysess", "name": "Andrew Ulysess", "match": ["Andrew Ulysess"]}, {"id": "bashar-hamdy", "name": "Bashar Hamdy", "match": ["Bashar Hamdy", "Bashar"]}, {"id": "cayan-vanderlinde", "name": "Cayãn Vanderlinde", "match": ["Cayãn Vanderlinde", "Cayan Vanderlinde"]}, {"id": "filipe-mitchell", "name": "Filipe Mitchell", "match": ["Filipe Mitchell"]}, {"id": "hamza-baig", "name": "Hamza baig", "match": ["Hamza baig"]}, {"id": "harry-h", "name": "Harry H", "match": ["Harry H"]}, {"id": "hifzur-rehman", "name": "Hifzur Rehman", "match": ["Hifzur Rehman"]}, {"id": "john-beltran", "name": "John Beltran", "match": ["John Beltran"]}, {"id": "muhammad-abdullah", "name": "Muhammad Abdullah", "match": ["Muhammad Abdullah"]}, {"id": "nickolas-rodrigues", "name": "Nickolas Rodrigues", "match": ["Nickolas Rodrigues"]}, {"id": "obaid-kamran", "name": "Obaid Kamran", "match": ["Obaid Kamran"]}, {"id": "richard-yu", "name": "Richard Yu", "match": ["Richard Yu"]}, {"id": "syed-sufwan", "name": "Syed Sufwan", "match": ["Syed Sufwan"]}, {"id": "thomas-bourlon", "name": "Thomas Bourlon", "match": ["Thomas Bourlon"]}, {"id": "muhammad-uzair", "name": "Muhammad Uzair", "match": ["Muhammad Uzair", "Uzair"]}];
  function hex(buf){return [].map.call(new Uint8Array(buf),function(b){return ("0"+b.toString(16)).slice(-2)}).join("")}
  function sha(t){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(SALT+t)).then(hex)}
  function avatar(name){var ini=String(name).split(/\s+/).map(function(w){return w[0]||""}).slice(0,2).join("").toUpperCase(),h=0;for(var i=0;i<name.length;i++)h=(h*31+name.charCodeAt(i))%360;
    return "data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="hsl('+h+',55%,36%)"/><text x="32" y="41" font-size="24" font-family="Arial,sans-serif" font-weight="700" fill="#fff" text-anchor="middle">'+ini+'</text></svg>')}
  /* data store */
  var store;try{store=JSON.parse(localStorage.getItem(DKEY)||"null")}catch(e){}
  if(!store||typeof store!=="object"){store={};ROSTER.forEach(function(r){store["roster/"+r.id]={name:r.name,match:r.match}})}
  function persist(){try{localStorage.setItem(DKEY,JSON.stringify(store))}catch(e){}}
  var subs=[];
  function snap(path){var d=store[path];return{id:path.split("/").pop(),exists:d!==undefined,data:function(){return d===undefined?undefined:JSON.parse(JSON.stringify(d))},metadata:{fromCache:false,hasPendingWrites:false}}}
  function qsnap(col){var n=col.split("/").length+1,docs=Object.keys(store).filter(function(k){return k.indexOf(col+"/")===0&&k.split("/").length===n}).sort().map(snap);return{docs:docs,size:docs.length,empty:!docs.length,docChanges:function(){return[]},metadata:{fromCache:false,hasPendingWrites:false}}}
  function fire(){subs.slice().forEach(function(s){setTimeout(function(){if(subs.indexOf(s)>=0)s.cb(s.col?qsnap(s.path):snap(s.path))},0)})}
  function listen(path,col,cb){var s={path:path,col:col,cb:cb};subs.push(s);setTimeout(function(){if(subs.indexOf(s)>=0)cb(col?qsnap(path):snap(path))},0);return function(){var i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}}
  function docRef(path){return{id:path.split("/").pop(),path:path,get:function(){return Promise.resolve(snap(path))},
    set:function(d){store[path]=JSON.parse(JSON.stringify(d));persist();fire();return Promise.resolve()},
    update:function(d){if(store[path]===undefined)return Promise.reject({code:"invalid_argument",message:"missing"});Object.assign(store[path],JSON.parse(JSON.stringify(d)));persist();fire();return Promise.resolve()},
    delete:function(){delete store[path];persist();fire();return Promise.resolve()},
    onSnapshot:function(cb){return listen(path,false,cb)},collection:function(p){return colRef(path+"/"+p)}}}
  function colRef(path){var q={path:path,doc:function(id){return docRef(path+"/"+(id||Date.now().toString(36)))},get:function(){return Promise.resolve(qsnap(path))},onSnapshot:function(cb){return listen(path,true,cb)},where:function(){return q},orderBy:function(){return q},limit:function(){return q},add:function(d){var r=q.doc();return r.set(d).then(function(){return r})}};return q}
  var db={doc:docRef,collection:colRef};
  /* people */
  function prof(id){if(id===ME.id)return{id:id,name:ME.name,avatarUrl:avatar(ME.name),color:"#ff8a2a",email:null,isMe:true,guest:false,roles:null};return{id:id,name:"",avatarUrl:avatar("?"),color:"#888",email:null,isMe:false,guest:false,roles:null}}
  var user={isOwner:function(){return Promise.resolve(true)},canEdit:function(){return Promise.resolve(true)},can:function(){return Promise.resolve(true)},id:function(){return Promise.resolve(ME.id)},
    me:function(){return Promise.resolve({id:ME.id,name:ME.name,avatarUrl:avatar(ME.name),color:"#ff8a2a",email:null,isOwner:true,canEdit:true})},
    profiles:function(ids){var o={};[].concat(ids||[]).forEach(function(i){o[i]=prof(i)});return Promise.resolve(o)},search:function(){return Promise.resolve([])}};
  /* Higgsfield: a saved reading, since a website cannot call the Claude connector */
  var HF_BAL="Credits: 2329.91 | Plan: enterprise",HF_TX="items[12]{display_name,credits,action,created_at}:\n  Happy Wan Prime Video,-24,spend,\"2026-12-28T20:24:36Z\"\n  Happy Wan Prime Video,-24,spend,\"2026-12-28T20:24:36Z\"\n  Happy Wan Prime Video,-24,spend,\"2026-12-28T20:24:36Z\"\n  Happy Wan Prime Video,-12,spend,\"2026-12-28T20:10:31Z\"\n  Happy Wan Prime Video,-15,spend,\"2026-12-28T20:10:30Z\"\n  Happy Wan Prime Video,-12,spend,\"2026-12-28T19:58:58Z\"\n  Happy Wan Prime Video,-9,spend,\"2026-12-28T19:58:58Z\"\n  Happy Wan Prime Video,-15,spend,\"2026-12-28T19:58:58Z\"\n  Happy Wan Prime Video,-30,spend,\"2026-12-28T19:28:52Z\"\n  Happy Wan Prime Video,-96,spend,\"2026-12-28T19:28:50Z\"\n  Happy Wan Prime Video,-120,spend,\"2026-12-28T19:28:48Z\"\n  Happy Wan Prime Video,-33,spend,\"2026-12-28T19:03:33Z\"";
  var mcp={callTool:function(server,tool){if(server==="Higgsfield MCP"&&(tool==="balance"||tool==="transactions"))return Promise.resolve({payload:tool==="balance"?HF_BAL:HF_TX,content:[]});return Promise.reject({code:"server_not_connected",message:"not available on the site yet"})},describeTool:function(){return Promise.reject({code:"server_not_connected"})}};
  var downloads={save:function(o){try{var b=o.data instanceof Blob?o.data:new Blob([o.data]),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=o.filename;document.body.appendChild(a);a.click();a.remove();return Promise.resolve({status:"saved"})}catch(e){return Promise.reject({code:"unavailable"})}}};
  /* sign-in */
  var open,ready=new Promise(function(r){open=r});
  function signedIn(){try{return localStorage.getItem(SKEY)===USER_HASH}catch(e){return false}}
  function gate(){
    var w=document.createElement("div");w.id="login";w.innerHTML='<form class="lg-card" id="lgForm" autocomplete="off"><div class="lg-mark">▶</div><h1>Drama Editor Kit</h1><p>Sign in to open the dashboard.</p><label for="lgU">Username</label><input id="lgU" type="text" autocapitalize="none" spellcheck="false" required><label for="lgP">Password</label><input id="lgP" type="password" required><button class="btn" type="submit">Sign in</button><p class="lg-err" id="lgErr" role="alert"></p></form>';
    document.body.appendChild(w);document.body.classList.add("locked-out");
    w.querySelector("#lgForm").addEventListener("submit",function(e){e.preventDefault();var u=w.querySelector("#lgU").value.trim(),p=w.querySelector("#lgP").value,err=w.querySelector("#lgErr");
      if(!window.crypto||!crypto.subtle){err.textContent="This browser can't check the sign-in. Open the site over https.";return}
      Promise.all([sha("u:"+u.toLowerCase()),sha("p:"+p)]).then(function(h){if(h[0]===USER_HASH&&h[1]===PASS_HASH){try{localStorage.setItem(SKEY,USER_HASH)}catch(x){}w.remove();document.body.classList.remove("locked-out");open()}else{err.textContent="That username or password isn't right.";w.querySelector("#lgP").value=""}})});
    setTimeout(function(){var f=w.querySelector("#lgU");if(f)f.focus()},50)}
  function start(){if(signedIn())open();else gate();
    var nav=document.querySelector("header nav");if(nav){var b=document.createElement("a");b.href="#overview";b.textContent="Sign out";b.className="signout";b.addEventListener("click",function(e){e.preventDefault();try{localStorage.removeItem(SKEY)}catch(x){}location.reload()});nav.appendChild(b)}}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
  var map={user:user,db:db,mcp:mcp,downloads:downloads};
  window.kitHost={use:function(n){return ready.then(function(){return map[n]||null})}};
})();
