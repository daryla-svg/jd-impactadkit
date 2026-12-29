
/* ---------- Higgsfield credits, read through the viewer's own connector ---------- */
(function(){
  var $=function(x){return document.getElementById(x)},HF="Higgsfield MCP",mcp=null,busy=false,lastBal=NaN,auto=false;
  function glance(){var h=ST.hf;$("ovBal").textContent=h?fmt(h.bal,h.bal%1?2:0):"–";$("ovDay").textContent=h?fmt(h.day,h.day%1?2:0)+" used today · "+fmt(h.week,h.week%1?2:0)+" in 7 days":"Not loaded yet";$("ovAt").textContent=h&&h.at?"Updated "+ago(h.at)+" · details":"Details in My work";var lb=h?"Refresh Higgsfield credits":"Load Higgsfield credits";$("ovHf").title=lb;$("ovHf").setAttribute("aria-label",lb);if(mcp&&h&&!auto){auto=true;load(true)}}
  var ERR={server_not_connected:"Higgsfield isn't connected in your Claude. Add the full Higgsfield connector (see Install), then try again.",needs_reauth:"Higgsfield needs reconnecting in your Claude.",consent_required:"Permission wasn't given, so nothing was read.",not_granted:"Permission wasn't given, so nothing was read.",blocked_by_policy:"Your organization doesn't allow this page to read Higgsfield.",selection_required:"Choose which Higgsfield connector to use in Claude, then try again."};
  function text(r){var p=r&&r.payload;if(typeof p==="string")return p;var t=(r&&r.content||[]).filter(function(b){return b&&b.type==="text"}).map(function(b){return b.text}).join("\n");return t||(p?JSON.stringify(p):"")}
  function rows(r){var p=r&&r.payload;if(p&&typeof p==="object"){var a=Array.isArray(p)?p:p.items;if(Array.isArray(a))return a}
    var t=text(r),h=t.match(/\{([^}]+)\}\s*:/);if(!h)return [];var cols=h[1].split(","),out=[];
    t.slice(t.indexOf(h[0])+h[0].length).split("\n").forEach(function(line){if(!/^\s+\S/.test(line))return;var cells=[],m,re=/\s*(?:"([^"]*)"|([^,]*))(?:,|$)/g;while(cells.length<cols.length&&(m=re.exec(line))!==null){cells.push(m[1]!==undefined?m[1]:m[2]);if(re.lastIndex>=line.length)break}
      if(cells.length===cols.length){var o={};cols.forEach(function(c,i){o[c.trim()]=cells[i]});out.push(o)}});return out}
  function load(quiet){
    if(busy)return;if(!mcp){$("ovDay").textContent="Open in Claude to load";$("hfMsg").textContent="This view can't reach Higgsfield. Open the dashboard in Claude, signed in.";return}
    busy=true;$("hfGo").disabled=true;$("ovHf").disabled=true;$("hfMsg").textContent="Asking Higgsfield…";
    mcp.callTool(HF,"balance",{}).then(function(b){var t=text(b),p=b&&b.payload,m=t.match(/Credits:\s*([\d.,]+)/i),pl=t.match(/Plan:\s*([\w-]+)/i);
      var bal=m?Number(m[1].replace(/,/g,"")):(p&&typeof p==="object"&&isFinite(Number(p.credits))?Number(p.credits):NaN);
      lastBal=bal;$("hfBal").textContent=isFinite(bal)?fmt(bal,bal%1?2:0):"–";$("hfPlan").textContent=pl?pl[1]+" plan":"";
      return mcp.callTool(HF,"transactions",{size:100})}).then(function(r){
      var list=rows(r),now=Date.now(),day=0,week=0,cnt=0,box=$("hfFeed");box.textContent="";
      list.forEach(function(x){var c=Number(x.credits),t=new Date(x.created_at).getTime(),spend=String(x.action||"spend")==="spend"&&c<0;if(!isFinite(c)||!isFinite(t))return;
        if(spend&&now-t<7*864e5){week-=c;cnt++;if(new Date(t).toDateString()===new Date().toDateString())day-=c}});
      $("hfDay").textContent=fmt(day,day%1?2:0);$("hfWeek").textContent=fmt(week,week%1?2:0);$("hfCnt").textContent=cnt;
      list.slice(0,14).forEach(function(x){var d=el("div");d.appendChild(el("b",null,String(x.display_name||"Generation").slice(0,40)));d.appendChild(el("i",null,String(x.credits)+" credits")).style.fontStyle="normal";d.appendChild(el("span",null,ago(x.created_at)));box.appendChild(d)});
      $("hfMsg").textContent=(list.length?"Showing the saved reading. ":"Balance updated. The transaction list came back empty or in a format this page couldn't read. ")+"This is the workspace selected in your Higgsfield connector; a shared workspace includes everyone's spend.";
      $("hfGo").textContent="Refresh";if(isFinite(lastBal)){ST.hf={bal:lastBal,day:day,week:week,at:new Date().toISOString()};if(quiet!==true)logAct("Checked Higgsfield credits");saveST()}
    }).catch(function(e){$("hfMsg").textContent=ERR[e&&e.code]||"Higgsfield didn't answer. Try again in a moment.";if(quiet!==true)$("ovDay").textContent=e&&e.code==="server_not_connected"?"Connect Higgsfield first":"Couldn't load, try again"}).then(function(){busy=false;$("hfGo").disabled=false;$("ovHf").disabled=false});
  }
  $("hfGo").addEventListener("click",function(){load()});$("ovHf").addEventListener("click",function(){load()});
  onST(glance);glance();
  if(window.kitHost&&window.kitHost.use)window.kitHost.use("mcp").then(function(x){mcp=x;glance()},function(){});
})();
