
/* ---------- My work, sign-in, access and the owner's team view ---------- */
function addScript(p){var id=Date.now().toString(36);ST.scripts.unshift({id:id,title:String(p.title||"Untitled script").slice(0,80),seconds:p.seconds|0,est:p.credits|0,hooks:p.hooks|0,parts:p.parts|0,at:new Date().toISOString(),used:0});ST.scripts=ST.scripts.slice(0,60);ST.current=id;logAct("Planned "+ST.scripts[0].title+": about "+fmt(p.credits|0)+" credits");saveST()}
(function(){
  var $=function(x){return document.getElementById(x)},owner=false,uid=null,user=null,db=null,listKey=null;
  function sum(a,k){return a.reduce(function(t,s){return t+(Number(s[k])||0)},0)}
  function feed(box,empty,rows,withName){box.textContent="";empty.hidden=rows.length>0;rows.forEach(function(r){var d=el("div");if(withName)d.appendChild(el("b",null,r.n));d.appendChild(el("i",null,r.a)).style.fontStyle="normal";d.appendChild(el("span",null,ago(r.t)));if(!withName)d.style.gridTemplateColumns="1fr auto";box.appendChild(d)})}
  function drawMine(){
    var S=ST.scripts,est=sum(S,"est"),used=sum(S,"used"),cur=S.filter(function(s){return s.id===ST.current})[0];
    $("mN").textContent=S.length;$("mCur").textContent=cur?"Current: "+cur.title:"None yet";$("mEst").textContent=fmt(est);$("mUsed").textContent=fmt(used);
    $("mPct").textContent=est&&used?Math.round(used/est*100)+"%":"–";$("mPctS").textContent=est&&used?(used>est?fmt(used-est)+" over plan":fmt(est-used)+" under plan"):"Log credits to compare";
    var key=S.map(function(s){return s.id}).join(",")+"|"+ST.current;
    if(key!==listKey){listKey=key;var L=$("mList");L.textContent="";$("mEmpty").hidden=S.length>0;
      S.forEach(function(s){var r=el("div","sc"),a=el("div");a.appendChild(el("b",null,s.title));a.appendChild(el("small",null,(s.id===ST.current?"Current · ":"")+"started "+ago(s.at)+" · "+s.hooks+" hooks, "+s.parts+" parts"));r.appendChild(a);
        var b=el("div");b.appendChild(el("small",null,"Planned"));b.appendChild(el("div","k",fmt(s.est)));r.appendChild(b);
        var c=el("div");c.appendChild(el("small",null,"Seconds"));c.appendChild(el("div","k",fmt(s.seconds)));r.appendChild(c);
        var d=el("div"),lab=el("label",null,"Used");lab.htmlFor="used-"+s.id;lab.style.margin="0 0 3px";var inp=el("input");inp.type="number";inp.min="0";inp.step="1";inp.id="used-"+s.id;inp.value=s.used||"";inp.placeholder="0";
        inp.addEventListener("change",function(){var v=Math.max(0,Math.round(Number(inp.value)||0));if(v===(s.used||0))return;s.used=v;logAct("Logged "+fmt(v)+" credits used on "+s.title);saveST()});d.appendChild(lab);d.appendChild(inp);r.appendChild(d);
        var x=el("button","btn2","Remove");x.type="button";x.style.cssText="padding:7px 12px;font-size:12.5px";x.addEventListener("click",function(){ST.scripts=ST.scripts.filter(function(q){return q.id!==s.id});if(ST.current===s.id)ST.current="";logAct("Removed "+s.title);saveST()});r.appendChild(x);L.appendChild(r)})}
    feed($("mFeed"),$("mFeedE"),ST.log,false);
    $("pfN").textContent=S.length;$("pfEst").textContent=fmt(est);$("pfUsed").textContent=fmt(used);$("pfStep").textContent=ST.step>=NEXT.length?"Done":(ST.step+1)+" of "+NEXT.length;$("pfStepS").textContent=ST.step>=NEXT.length?"Ready to ship":NEXT[ST.step][0];
    feed($("pfFeed"),$("pfFeedE"),ST.log.slice(0,6),false);
  }
  function pfAccess(status){var a=$("pfAccess");a.className="stp "+(status==="approved"||status==="owner"?"ok":status==="paused"?"off":"wait");a.textContent=status==="owner"?"Owner":status==="approved"?"Approved":status==="paused"?"Paused":status==="view"?"View only":"Waiting for access"}
  onST(drawMine);drawMine();showMe();
  /* soft lock for people the owner has not approved */
  var GATED='[data-view="start"] .grid,[data-view="revise"] .card,[data-view="install"] .grid,[data-view="mine"] .grid';
  function setGate(status){var ok=owner||status==="approved",g=$("gate");[].forEach.call(document.querySelectorAll(GATED),function(n){n.inert=!ok;n.style.opacity=ok?"":".35"});g.hidden=ok;pfAccess(owner?"owner":status);
    if(!ok){g.textContent="";g.appendChild(el("b",null,status==="paused"?"Your access is paused. ":"Waiting for access. "));g.appendChild(document.createTextNode(status==="paused"?"Ask the dashboard owner to turn it back on.":"The dashboard owner has been told you opened it. You can read the pipeline and playbook now; starting scripts unlocks once they approve you."))}}
  var acct="",acctPic="",signed=false;
  function showMe(){var name=ST.profile.name||acct,title=ST.profile.title||(owner?"AI Master":"Editor"),pic=ST.profile.pic||acctPic;
    ["whoImg","pfImg","pfDlgImg"].forEach(function(id){if(pic)$(id).src=pic;else $(id).removeAttribute("src")});$("pfPicX").hidden=!ST.profile.pic;
    $("whoName").textContent=name||"Profile";$("whoRole").textContent=signed?title:"";$("pfName").textContent=name||"You";$("pfRole").textContent=signed?title+(owner?" · master dashboard":" · editor dashboard"):"Not signed in here";
    $("mineH").textContent=(name?name.split(" ")[0]+"'s":"Your")+" scripts, credits and activity";
    if(document.activeElement!==$("pfInName"))$("pfInName").value=name;if(document.activeElement!==$("pfInTitle"))$("pfInTitle").value=title}
  onST(showMe);
  $("pfForm").addEventListener("submit",function(e){e.preventDefault();var n=$("pfInName").value.trim().slice(0,40),t=$("pfInTitle").value.trim().slice(0,40);ST.profile={name:n,title:t,pic:ST.profile.pic||""};logAct("Updated their profile");$("pfInName").blur();$("pfInTitle").blur();saveST();$("pfSaved").textContent="";try{$("pfDlg").close()}catch(x){}});
  $("pfEdit").addEventListener("click",function(){$("pfSaved").textContent="";var d=$("pfDlg");if(d.showModal)d.showModal();else d.setAttribute("open","")});
  $("pfCancel").addEventListener("click",function(){try{$("pfDlg").close()}catch(x){$("pfDlg").removeAttribute("open")}});
  $("pfPic").addEventListener("change",function(e){var f=e.target.files[0];e.target.value="";if(!f)return;
    if(!/^image\//.test(f.type)){$("pfSaved").textContent="Choose a photo (JPG or PNG).";return}
    createImageBitmap(f).then(function(bm){var c=document.createElement("canvas"),S=96;c.width=c.height=S;var m=Math.min(bm.width,bm.height),x=c.getContext("2d");x.drawImage(bm,(bm.width-m)/2,(bm.height-m)/2,m,m,0,0,S,S);
      var url=c.toDataURL("image/jpeg",.82);if(!okPic(url)){$("pfSaved").textContent="That photo couldn't be used. Try another.";return}
      ST.profile.pic=url;logAct("Changed their profile photo");saveST();$("pfSaved").textContent=window.kitSync?"Photo saved.":"Photo saved in this browser."}).catch(function(){$("pfSaved").textContent="That photo couldn't be read. Try a JPG or PNG."})});
  $("pfPicX").addEventListener("click",function(){ST.profile.pic="";logAct("Removed their profile photo");saveST();$("pfSaved").textContent="Photo removed."});
  /* visitors with no record here (the public link, or signed out) can read everything but not work in it */
  function viewOnly(){document.body.classList.add("view-only");[].forEach.call(document.querySelectorAll(GATED),function(n){n.inert=true;n.style.opacity=".45"});var g=$("gate");g.hidden=false;g.textContent="";g.appendChild(el("b",null,"View only. "));g.appendChild(document.createTextNode("You can read the whole workflow here. Creating scripts, revisions, credits and the skill download are for the team, signed in."));pfAccess("view");$("pfEdit").disabled=true}
  function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[^a-z ]/g,"").replace(/\s+/g," ").trim()}
  function boot(){
    if(!window.kitHost||!window.kitHost.use){$("pfSave").textContent=$("mSync").textContent="Saved in this browser only.";if(location.protocol!=="file:")viewOnly();return}
    Promise.all([window.kitHost.use("user"),window.kitHost.use("db")]).then(function(r){user=r[0];db=r[1];return user?user.me():null}).then(function(me){
      owner=!!(me&&me.isOwner);uid=me&&me.id;
      if(me){acct=me.name||(owner?"Daryl":"");acctPic=me.avatarUrl||"";signed=true;if(owner)pfAccess("owner");showMe()}
      if(owner){document.body.classList.add("is-owner");route()}
      if(!db||!uid){$("pfSave").textContent=$("mSync").textContent="View only: nothing is saved.";viewOnly();return}
      ST_KEY="drama-ad-kit-state:"+uid;try{var loc=JSON.parse(localStorage.getItem(ST_KEY)||"null");if(loc)adoptST(loc)}catch(e){}
      var ref=db.doc("staff/"+uid),loaded=false,writing=false,dirty=false,timer=null;
      function flush(){if(writing){dirty=true;return}writing=true;ref.set({state:JSON.parse(JSON.stringify(ST)),updatedAt:new Date().toISOString()}).then(function(){$("pfSave").textContent=$("mSync").textContent="Saved in this browser."},function(){$("pfSave").textContent=$("mSync").textContent="Your record couldn't be saved. Ask the owner to share the dashboard with you as a Contributor."}).then(function(){writing=false;if(dirty){dirty=false;flush()}})}
      window.kitSync=function(){if(!loaded)return;clearTimeout(timer);timer=setTimeout(flush,900)};
      ref.get().then(function(s){if(s.exists){var d=s.data();if(d&&d.state)adoptST(d.state);loaded=true;stSubs.forEach(function(f){f()})}
        else if(!s.metadata.fromCache){loaded=true;logAct("Opened the dashboard for the first time");saveST()}
        else $("pfSave").textContent=$("mSync").textContent="Your record can't be reached yet, so changes aren't being saved."},function(){$("pfSave").textContent=$("mSync").textContent="Your record can't be reached yet, so changes aren't being saved."});
      stSubs.forEach(function(f){f()});
      if(!owner)db.doc("access/"+uid).onSnapshot(function(s){if(!s.exists&&s.metadata.fromCache)return;setGate(s.exists?String((s.data()||{}).status):"waiting")},function(){});
      else team();
    }).catch(function(){$("pfSave").textContent=$("mSync").textContent="Saved in this browser only."});
  }
  function team(){
    var staff={},acc={},roster=[],tried={},token=0,live=false;
    function setAccess(id,status){return db.doc("access/"+id).set({status:status,at:new Date().toISOString()})}
    function td(tr,node,cls){var c=el("td",cls||null);if(typeof node==="string"||typeof node==="number")c.textContent=node;else if(node)c.appendChild(node);tr.appendChild(c);return c}
    function draw(){
      var my=++token,ids=Object.keys(staff).concat(Object.keys(acc)).filter(function(v,i,a){return a.indexOf(v)===i});
      user.profiles(ids).then(function(ps){if(my!==token)return;
        var tb=$("tRows"),ab=$("aRows");tb.textContent="";ab.textContent="";var est=0,used=0,wait=0,people=0,okN=0,offN=0,rows=[],seen={};
        ids.forEach(function(id){var p=ps[id]||{},st=(staff[id]||{}).state||null,pf=(st&&st.profile)||{},name=id===uid?"You":(String(pf.name||"")||p.name||"Someone"),status=id===uid?"owner":(acc[id]||{}).status||"waiting";
          var match=roster.filter(function(r){return (r.match||[]).some(function(m){return m&&norm(p.name)===m})})[0];if(match)seen[match.id]=1;
          if(id!==uid&&staff[id]&&!acc[id]&&match&&!tried[id]){tried[id]=1;setAccess(id,"approved").catch(function(){})}
          if(id!==uid){people++;if(status==="waiting")wait++;else if(status==="approved")okN++;else if(status==="paused")offN++}
          var S=st?st.scripts||[]:[],e=sum(S,"est"),u=sum(S,"used");est+=e;used+=u;
          var tr=el("tr"),who=el("div","person"),img=el("img");img.alt="";img.src=okPic(pf.pic)?pf.pic:(p.avatarUrl||"");who.appendChild(img);var nm=el("b",null,name);if(pf.title){nm.appendChild(el("small",null,String(pf.title).slice(0,40)))}who.appendChild(nm);td(tr,who,"l");
          td(tr,el("span","stp "+(status==="approved"||status==="owner"?"ok":status==="paused"?"off":"wait"),status==="owner"?"Owner":status==="approved"?"Approved":status==="paused"?"Paused":"Waiting"),"l");
          var cur=S.filter(function(s){return s.id===st.current})[0];td(tr,st?(cur?cur.title:"No script yet"):"Hasn't opened it yet","l");
          var stepC=el("div");if(st){var n=Math.min(NEXT.length,st.step|0);stepC.appendChild(el("small",null,n>=NEXT.length?"All "+NEXT.length+" done":"Step "+(n+1)+": "+NEXT[n][0]));var m=el("div","mini"),b=el("i");b.style.width=(n/NEXT.length*100)+"%";m.appendChild(b);stepC.appendChild(m)}td(tr,stepC,"l");
          td(tr,st?S.length:"–");td(tr,st?fmt(e):"–");td(tr,st?fmt(u):"–");td(tr,staff[id]&&staff[id].updatedAt?ago(staff[id].updatedAt):"–");
          tb.appendChild(tr);
          if(id!==uid){var tr2=el("tr"),who2=el("div","person"),img2=el("img");img2.alt="";img2.src=okPic(pf.pic)?pf.pic:(p.avatarUrl||"");who2.appendChild(img2);who2.appendChild(el("b",null,name));td(tr2,who2,"l");
            td(tr2,el("span","stp "+(status==="approved"?"ok":status==="paused"?"off":"wait"),status==="approved"?"Approved":status==="paused"?"Paused":"Waiting"),"l");
            td(tr2,staff[id]?"Opened "+ago(staff[id].updatedAt||""):"Hasn't opened it yet","l");
            var act=el("span"),bt=el("button","btn2",status==="approved"?"Pause":"Give access");bt.type="button";bt.addEventListener("click",function(){bt.disabled=true;setAccess(id,status==="approved"?"paused":"approved").catch(function(){bt.disabled=false})});act.appendChild(bt);td(tr2,act);ab.appendChild(tr2)}
          if(st)(st.log||[]).forEach(function(l){rows.push({n:name,a:String(l.a||""),t:l.t})});
        });
        var inv=0;roster.forEach(function(r){if(seen[r.id])return;inv++;var tr=el("tr");tr.style.opacity=".65";var who=el("div","person");who.appendChild(el("b",null,r.name));td(tr,who,"l");td(tr,el("span","stp","Invited"),"l");td(tr,"Hasn't signed in yet","l");td(tr,"");ab.appendChild(tr)});
        $("tEmpty").hidden=people>0;$("aEmpty").hidden=people+inv>0;$("aOk").textContent=okN;$("aWait").textContent=wait;$("aOff").textContent=offN;$("aInv").textContent=inv;$("tStaff").textContent=people;$("tStaffS").textContent=roster.length?(roster.length-Object.keys(seen).length)+" invited, not opened yet":(people?"Have opened the dashboard":"No one has opened it yet");
        $("tWait").textContent=wait;$("tEst").textContent=fmt(est);$("tUsed").textContent=fmt(used);
        rows.sort(function(a,b){return a.t<b.t?1:-1});feed($("tFeed"),$("tFeedE"),rows.slice(0,40),true);
      });
    }
    function sub(name,cb){db.collection(name).onSnapshot(function(s){cb(s);draw()},function(){$("tLive").textContent="Offline"})}
    sub("staff",function(s){staff={};s.docs.forEach(function(d){staff[d.id]=d.data()||{}})});
    sub("access",function(s){acc={};s.docs.forEach(function(d){acc[d.id]=d.data()||{}})});
    sub("roster",function(s){roster=s.docs.map(function(d){var x=d.data()||{};return{id:d.id,name:String(x.name||""),match:(Array.isArray(x.match)?x.match:[]).map(norm)}})});
    var box=$("tSearch"),hits=$("tHits");
    function find(){user.search(box.value.trim()).then(function(list){hits.textContent="";list.forEach(function(h){if(h.isMe)return;var b=el("button");b.type="button";var w=el("span","person"),img=el("img");img.alt="";img.src=h.avatarUrl;w.appendChild(img);w.appendChild(el("b",null,h.name));b.appendChild(w);b.appendChild(el("span","stp "+((acc[h.id]||{}).status==="approved"?"ok":""),(acc[h.id]||{}).status==="approved"?"Approved":"Give access"));
        b.addEventListener("click",function(){b.disabled=true;setAccess(h.id,"approved").then(function(){box.value="";hits.textContent=""},function(){b.disabled=false})});hits.appendChild(b)});
        if(!list.length&&box.value.trim())hits.appendChild(el("p","empty","Individual accounts aren't set up on this site yet."))})}
    box.addEventListener("input",find);box.addEventListener("focus",find);
  }
  boot();
})();
