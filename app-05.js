
/* ---------- Next step reminder: one viewer's place in the workflow, kept in this browser ---------- */
var NEXT=[
 ["Install the skill","Download the skill and add it to your Claude. You only do this once.","install","Open Install"],
 ["Send Claude the script","Paste the Google Doc link in your Claude chat, or start it here first.","start","Create"],
 ["Review the timing","Claude counts every line as read aloud. Compare the seconds with the plan under Create.","start","Open the plan"],
 ["Approve the reference images","Generate them in Create, look at each sheet and plate, then approve or redo.","start","Open Create"],
 ["Approve one test clip","Generate it in Create. It proves the look and sets the voices. Watch it with sound on.","start","Open Create"],
 ["Approve the exact plan","In Create, read the list of clips, seconds and credits, then press Generate.","start","Open Create"],
 ["Let the batch generate","Parts run up to 45 seconds each. The clips appear in Create as they finish.","start","Open Create"],
 ["Watch every clip","Play each clip in Create with sound on and compare it with the script.","start","Open Create"],
 ["Approve the clips, fix only broken parts","Approve in Create. For a glitch, ask in Revisions so only those seconds are remade.","revise","Open Revisions"],
 ["Review the edit","Check the cuts, captions, disclaimer, headline and button. Say what to change in Revisions.","revise","Open Revisions"],
 ["Approve music and the 8 final files","Listen to the music level, tick off the handoff list, then upload the Final folder.","handoff","Open checklist"]
];
(function(){
  var $=function(x){return document.getElementById(x)};
  function draw(){
    var i=ST.step,done=i>=NEXT.length,s=NEXT[Math.min(i,NEXT.length-1)];
    $("nxN").textContent=done?"All "+NEXT.length+" steps done":"Next: step "+(i+1)+" of "+NEXT.length;
    $("nxT").textContent=done?"This script is ready to ship.":s[0];
    $("nxD").textContent=done?"Start a new script to reset the steps.":s[1];
    $("nxBar").style.width=(i/NEXT.length*100)+"%";
    $("nxGo").hidden=done;$("nxGo").textContent=s[3];$("nxGo").href="#"+s[2];
    $("nxDone").textContent=done?"Start a new script":"Mark step done";
    $("nxBack").hidden=i===0||done;
    [].forEach.call(document.querySelectorAll(".tl .step"),function(el,k){el.classList.toggle("done",k<i);el.classList.toggle("now",k===i)});
    var cur=ST.scripts.filter(function(q){return q.id===ST.current})[0];
    $("hvRing").setAttribute("stroke-dasharray",(i/NEXT.length*326.7).toFixed(1)+" 327");$("hvRing").style.display=i?"":"none";$("hvPct").textContent=Math.round(i/NEXT.length*100)+"%";
    $("hvStep").textContent=done?"All "+NEXT.length+" steps done":"Step "+(i+1)+" of "+NEXT.length;$("hvNext").textContent=done?"Ready to ship.":(cur?cur.title+" · ":"")+"Next: "+s[0];
    $("hvGo").textContent=done?"Open handoff":s[3];$("hvGo").href="#"+(done?"handoff":s[2]);
  }
  $("nxDone").addEventListener("click",function(){if(ST.step>=NEXT.length){ST.step=0;ST.checks={};logAct("Started a new script")}else{logAct("Finished step "+(ST.step+1)+": "+NEXT[ST.step][0]);ST.step++}saveST()});
  $("nxBack").addEventListener("click",function(){ST.step=Math.max(0,ST.step-1);logAct("Went back to step "+(ST.step+1));saveST()});
  onST(draw);draw();
})();
/* ---------- Script checker and assistant ---------- */
(function(){
  var $=function(x){return document.getElementById(x)},sample=null,plan=null,ctl=null,script="",srcLink="",mcp=null;
  var PACE={narrator:2.8,child:3.4,adult:3.9,fast:4.5},VNAME={narrator:"Narrator",child:"Child",adult:"Adult",fast:"Fast banter"};
  var ERR={not_granted:"Claude isn't allowed for this page in this view, so this feature is off.",sampling_disabled:"Claude isn't available for this account.",rate_limited:"Claude is busy or you've reached a usage limit. Try again later.",session_expired:"Your session expired. Sign in again, then retry.",refused:"Claude declined this request. Change what it asks and try again.",prompt_too_large:"That's too much text for one check. Trim the script and try again.",invalid_json:"Claude's answer couldn't be read as a plan. Press Start the work to try again.",empty_completion:"Claude returned nothing. Try again with a shorter script."};
  function say(code){return ERR[code]||"Something went wrong reaching Claude. Try again."}
  function words(t){return (t.trim().match(/\S+/g)||[]).length}
  function quick(){var w=words(script),q=Math.ceil(w/3.4);$("qW").textContent=fmt(w);$("qS").textContent=fmt(q);$("qC").textContent=fmt(q*VR);$("sgo").disabled=plan?false:(!sample||!w||!!ctl);$("sgo").textContent=plan?"Next: Plan":"Start the work"}
  function setScript(text,name,link){script=String(text||"").trim();srcLink=link||"";plan=null;$("sres").hidden=true;
    if(script){var w0=ST.work;if(w0&&typeof w0==="object"&&!w0.script){w0.script=script.slice(0,40000);w0.link=link||""}logAct("Attached a script: "+String(name).slice(0,60));saveST();$("sname").textContent=name;$("sprev").textContent=script.slice(0,260)+(script.length>260?"…":"");$("sloaded").hidden=false;$("sstat").textContent=sample?"Ready. Press Start the work.":"Attached. Building the plan isn't connected on this site yet."}
    else{$("sloaded").hidden=true;$("sstat").textContent="That document came back empty. Try the other way of attaching it."}
    quick()}
  function load(file){
    if(!file)return;var n=file.name.toLowerCase();$("sstat").textContent="Reading "+file.name+"…";
    var fail=function(){$("sstat").textContent="That file couldn't be read. Save it as a Word file (.docx) and try again."};
    if(/\.docx$/.test(n)){if(!window.mammoth){fail();return}file.arrayBuffer().then(function(b){return mammoth.extractRawText({arrayBuffer:b})}).then(function(r){setScript(r.value,file.name)}).catch(fail)}
    else if(/\.(txt|md)$/.test(n)){file.text().then(function(t){setScript(t,file.name)}).catch(fail)}
    else $("sstat").textContent="Use a Word file (.docx). In Google Docs: File, Download, Microsoft Word.";
  }
  $("sfile").addEventListener("change",function(e){load(e.target.files[0]);e.target.value=""});
  var drop=$("drop");["dragover","dragenter"].forEach(function(n){drop.addEventListener(n,function(e){e.preventDefault();drop.classList.add("over")})});
  ["dragleave","drop"].forEach(function(n){drop.addEventListener(n,function(e){e.preventDefault();drop.classList.remove("over")})});
  drop.addEventListener("drop",function(e){load(e.dataTransfer.files[0])});
  $("sclear").addEventListener("click",function(){script="";srcLink="";plan=null;ST.planData=null;if(!ST.work)ST.wz=0;saveST();$("sres").hidden=true;$("sloaded").hidden=true;$("sstat").textContent="";$("glink").value="";quick()});
  /* Google Doc link: read through the viewer's own Google Docs connector. The tool's argument names are read from the connector, not assumed. */
  var GD="Google Docs",GERR={server_not_connected:"Google Doc links aren't connected on this site yet. Upload the Word file instead.",needs_reauth:"Google Docs needs reconnecting in your Claude. Reconnect it, or upload the Word file instead.",selection_required:"Choose which Google Docs connector to use in Claude, then try again.",consent_required:"Permission wasn't given, so the doc wasn't read. Press Attach to try again.",not_granted:"Permission wasn't given, so the doc wasn't read.",blocked_by_policy:"Your organization doesn't allow this page to read Google Docs. Upload the Word file instead.",response_too_large:"That doc is too long to read this way. Upload the Word file instead.",tool_error:"Google Docs couldn't open that doc. Check that you have access to it, or upload the Word file."};
  function runs(o,out){if(!o||typeof o!=="object")return out;if(Array.isArray(o)){o.forEach(function(x){runs(x,out)});return out}if(o.textRun&&typeof o.textRun.content==="string")out.push(o.textRun.content);for(var k in o)if(k!=="textRun")runs(o[k],out);return out}
  function docText(r){var p=r&&r.payload;if(typeof p==="string"&&p.trim()){try{p=JSON.parse(p)}catch(e){return p}}
    if(p&&typeof p==="object"){var t=runs(p.tabs||p.body||p,[]).join("");if(t.trim())return t}
    if(p&&typeof p==="object"){var keys=["text","content","markdown","body","document","doc"];for(var i=0;i<keys.length;i++){var v=p[keys[i]];if(typeof v==="string"&&v.trim())return v;if(v&&typeof v==="object"){for(var j=0;j<keys.length;j++){if(typeof v[keys[j]]==="string"&&v[keys[j]].trim())return v[keys[j]]}}}}
    var blocks=(r&&r.content||[]).filter(function(b){return b&&b.type==="text"&&typeof b.text==="string"}).map(function(b){return b.text}).join("\n");return blocks||(p?JSON.stringify(p):"")}
  $("gget").addEventListener("click",function(){
    var link=$("glink").value.trim(),m=link.match(/docs\.google\.com\/document\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{20,})/);
    if(!m){$("sstat").textContent="That doesn't look like a Google Doc link. It should start with https://docs.google.com/document/d/";return}
    if(!mcp){$("sstat").textContent="Google Doc links aren't connected on this site yet. Upload the Word file instead.";return}
    var id=m[1],btn=$("gget");btn.disabled=true;$("sstat").textContent="Asking Google Docs for the script…";
    readDoc(id)
    .then(function(r){var p=r&&r.payload;setScript(docText(r),(p&&typeof p==="object"&&p.title)?String(p.title).slice(0,80):"Google Doc",link)})
    .catch(function(e){var c=e&&e.code;$("sstat").textContent=GERR[c]||(c==="no_schema"||c==="bad_request"||c==="not_in_manifest"?"This view couldn't work out how to ask Google Docs for the file. Upload the Word file instead.":"Google Docs didn't answer. Try again, or upload the Word file instead.")})
    .then(function(){btn.disabled=false});
  });
  function readDoc(id){
    var ask=window.kitHost.use("permissions").then(function(p){return p&&p.request?p.request(["mcp:"+GD]):null}).catch(function(){return null});
    return ask.then(function(){return mcp.describeTool(GD,"read_doc")}).then(function(d){
      var sc=d&&d.inputSchema||{},props=sc.properties||{},names=Object.keys(props),req=sc.required||[],input={};
      var url=names.filter(function(n){return /url|link/i.test(n)})[0],idk=names.filter(function(n){return /id$|^id|_id|Id/.test(n)})[0];
      if(req.length===1)input[req[0]]=/url|link/i.test(req[0])?"https://docs.google.com/document/d/"+id+"/edit":id;else if(url)input[url]="https://docs.google.com/document/d/"+id+"/edit";else if(idk)input[idk]=id;else throw{code:"no_schema"};
      return mcp.callTool(GD,"read_doc",input)})}
  window.kitHost&&window.kitHost.use&&window.kitHost.use("mcp").then(function(x){mcp=x},function(){});
  var ASK='You are checking an AI drama ad script for a video editor. Reply with only one JSON object and no other text, in this shape: {"title":string,"hooks":[{"label":"V1","voice":"narrator|child|adult|fast","words":number}],"scenes":[{"n":number,"summary":string,"voice":"narrator|child|adult|fast","words":number}],"characters":[string],"locations":[string],"flags":[{"level":"fix|check","text":string}]}. Rules: "words" is the count of words actually spoken aloud in that hook or scene: dialogue and narration only, never stage directions, editor notes, headings or speaker labels. "voice" is who speaks most there: narrator (off-screen storyteller), child, adult, or fast (quick casual banter). "summary" is at most 10 words. "characters" lists each on-screen character that needs a reference sheet, by name. "locations" lists each distinct setting. "flags" are things the editor must settle before generating, at most 8, each under 25 words: a real named person appears on screen; income, health or results claims that need a disclaimer; a prop that is destroyed or removed and must stay gone; a scene with more than four characters; missing hooks or main body; a line where the speaker is unclear. Use level "fix" only for things that block generation. If the text is not a script, return empty arrays and one flag saying so.\n\nSCRIPT:\n';
  function sec(w,v){return Math.max(2,Math.ceil((Number(w)||0)/(PACE[v]||3.4)))}
  function row(tb,cells){var tr=el("tr");cells.forEach(function(c){tr.appendChild(el("td",null,String(c)))});tb.appendChild(tr)}
  function render(d,quiet){
    var hooks=Array.isArray(d.hooks)?d.hooks:[],scenes=Array.isArray(d.scenes)?d.scenes:[],tb=$("rplan");tb.textContent="";var total=0,clips=0;
    var CL=[];hooks.forEach(function(h,i){var s=sec(h.words,h.voice);total+=s;clips++;CL.push({label:"Hook "+String(h.label||"V"+(i+1)).slice(0,12),kind:"hook",s:s,covers:"hook "+String(h.label||"V"+(i+1)).slice(0,12)+" only"});row(tb,["Hook "+String(h.label||"V"+(i+1)).slice(0,12),VNAME[h.voice]||"Mixed",Number(h.words)||0,s,s*VR])});
    var parts=[],cur=null;
    scenes.forEach(function(sc){var s=sec(sc.words,sc.voice),w=Number(sc.words)||0;
      if(s>45){if(cur){parts.push(cur);cur=null}var n=Math.ceil(s/45);for(var k=0;k<n;k++)parts.push({s:Math.ceil(s/n),w:Math.round(w/n),v:sc.voice,a:sc.n,b:sc.n,split:true});return}
      if(cur&&cur.s+s<=45){cur.s+=s;cur.w+=w;cur.b=sc.n;if(cur.v!==sc.voice)cur.v="mixed"}else{if(cur)parts.push(cur);cur={s:s,w:w,v:sc.voice,a:sc.n,b:sc.n}}});
    if(cur)parts.push(cur);
    parts.forEach(function(p,i){total+=p.s;clips++;var sc=p.a===p.b?"scene "+p.a+(p.split?", split":""):"scenes "+p.a+" to "+p.b;CL.push({label:"Part "+(i+1<10?"0":"")+(i+1),kind:"part",s:p.s,covers:"main body "+sc+(p.split?" (this scene is split across consecutive parts; take the next share of its lines in order)":"")});row(tb,["Part "+(i+1<10?"0":"")+(i+1)+" · "+String(sc).slice(0,30),VNAME[p.v]||"Mixed",p.w,p.s,p.s*VR])});
    var chars=(Array.isArray(d.characters)?d.characters:[]).map(String),locs=(Array.isArray(d.locations)?d.locations:[]).map(String),refs=chars.length+locs.length;
    var cr=total*VR+refs*.75;
    $("rtitle").textContent="Plan for "+(String(d.title||"this script").slice(0,80));
    $("rC").textContent="≈ "+fmt(Math.round(cr));$("rCs").textContent="Video "+fmt(total*VR)+" plus images "+fmt(refs*.75,2);
    $("rS").textContent=fmt(total);$("rSs").textContent=mmss(total)+" before any fixes";
    $("rK").textContent=clips;$("rKs").textContent=hooks.length+" hooks, "+parts.length+" main body parts";
    $("rR").textContent=refs;
    var tg=$("rchars");tg.textContent="";chars.forEach(function(c){tg.appendChild(el("span",null,c.slice(0,40)))});locs.forEach(function(c){tg.appendChild(el("span",null,"Location: "+c.slice(0,40)))});if(!refs)tg.appendChild(el("span",null,"None found"));
    var fl=$("rflags"),flags=Array.isArray(d.flags)?d.flags:[];fl.textContent="";$("rFn").textContent=flags.length;
    flags.forEach(function(f){var r=el("div","flag");r.appendChild(el("em",f.level==="fix"?"fix":null,f.level==="fix"?"Fix":"Check"));r.appendChild(el("span",null,String(f.text||"").slice(0,240)));fl.appendChild(r)});
    if(!flags.length)fl.appendChild(el("p","mute","Nothing flagged."));
    plan={clips:CL,title:String(d.title||""),seconds:total,credits:Math.round(cr),hooks:hooks.length,parts:parts.length,characters:chars,locations:locs,flags:flags.map(function(f){return String(f.text||"")})};
    $("sres").hidden=false;if(!quiet){addScript(plan);ST.planData=d;ST.wz=1;saveST()}wdraw();
  }
  function busy(on){$("sgo").disabled=on||!sample;$("sstop").hidden=!on;$("csend").disabled=on||!sample;$("cstop").hidden=true}
  $("sgo").addEventListener("click",function(){
    if(plan){wzGo(1);return}
    var t=script;if(!t||!sample||ctl)return;ctl=new AbortController();busy(true);$("sstat").textContent="Claude is reading the script. This can take a minute…";
    sample.json(ASK+t.slice(0,60000),{signal:ctl.signal}).then(function(d){if(!d||typeof d!=="object")throw{code:"invalid_json"};render(d);$("sstat").textContent=t.length>60000?"Planned from the first 60,000 characters.":"Plan ready."})
      .catch(function(e){$("sstat").textContent=e&&e.code==="cancelled"?"Stopped.":say(e&&e.code)}).then(function(){ctl=null;busy(false);quick()});
  });
  $("sstop").addEventListener("click",function(){if(ctl)ctl.abort()});
  /* one step at a time */
  var WZN=["Script","Plan","Images","Test clip","All clips","Output"],wzArm=0;
  function wzReach(){var w=W();return !plan&&!w?0:!w?1:!w.sheetsOk?2:!w.testOk?3:!w.clipsOk?4:5}
  function wzCur(){var r=wzReach(),c=parseInt(ST.wz,10);if(isNaN(c))c=r;return Math.max(0,Math.min(c,r))}
  function wzGo(n){ST.wz=Math.max(0,Math.min(n,wzReach()));saveST();wdraw();try{$("stg").scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}}
  function wz(){
    if(!plan&&ST.planData&&typeof ST.planData==="object"){try{render(ST.planData,true)}catch(e){}}
    var c=wzCur(),r=wzReach(),w=W(),st=$("stg").children;
    for(var k=0;k<st.length;k++){st[k].className=(k<c?"done":k===c?"on":"")+(k<=r&&k!==c?" can":"")}
    $("sgrid").hidden=c!==0;$("sres").hidden=c!==1||!plan;$("swork").hidden=c<2||!w;
    if(w){$("gcard").hidden=c!==2;$("vcard").hidden=c!==3;$("bcard").hidden=c!==4;$("ocard").hidden=c!==5}
    $("wznav").hidden=c===0&&r===0;$("wzBack").hidden=c===0;
    var nx=$("wzNext");nx.hidden=c>=5;nx.textContent=c<5?"Next: "+WZN[c+1]:"";
    nx.disabled=c===1?!plan:c>=r;
    $("wzNew").textContent=wzArm?"Yes, clear this and start again":"Start again";
    if(c===1&&!plan&&w)$("sres").hidden=true;
  }
  $("wzBack").addEventListener("click",function(){wzGo(wzCur()-1)});
  $("wzNext").addEventListener("click",function(){var c=wzCur();if(c===1&&plan&&!(W()&&W().title===plan.title)){if(ST.step<3){ST.step=3;logAct("Plan checked, moved to the next step")}showWork();return}wzGo(c+1)});
  $("wzNew").addEventListener("click",function(){
    if(!wzArm){wzArm=1;wz();setTimeout(function(){wzArm=0;wz()},5000);return}
    wzArm=0;ST.work=null;ST.planData=null;ST.wz=0;script="";srcLink="";plan=null;$("sloaded").hidden=true;$("sstat").textContent="";$("glink").value="";logAct("Started a new script");saveST();quick();wdraw()});
  Array.prototype.forEach.call($("stg").children,function(s,k){s.addEventListener("click",function(){if(k<=wzReach())wzGo(k)})});
  /* create flow: images, test clip and all clips are generated from this page through the viewer's Higgsfield connector */
  var HFG="Higgsfield MCP",wbusy=false,UU=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/;
  var GASK='You write image prompts for reference sheets used to keep an AI drama ad consistent. Reply with only one JSON object: {"style":string,"sheets":[{"name":string,"prompt":string}]}. "style" is one sentence naming the visual look the script or its reference implies (for example a warm 2D storybook cartoon, or realistic handheld phone footage). Write one sheet per name in NAMES, in the same order, with the same name. For a character: a character reference sheet on a plain light background showing the same person three times, front view, three-quarter view and full body, with age, build, face, hair and the exact outfit they wear in the story; no text or labels. For a location: an empty establishing plate of that place with the time of day and light from the script, no people, no text. Each prompt is 50 to 90 words, starts with the style, and never names a real person. NAMES: ';
  var VASK='You write prompts for an AI video model (9:16 vertical, native audio with spoken dialogue) for clips of an AI drama ad. Reply with only one JSON object: {"prompts":[{"label":string,"prompt":string}]}, one per clip in CLIPS, same order, same label. Take the lines for each clip from the SCRIPT: a hook clip covers that hook only; a main body part covers the scenes it names. Each prompt follows this skeleton and stays under 330 words: one line with the medium, 9:16 and the mood; STYLE for every frame; SCENE (place, time, light); CONTINUITY true in every frame (who stands where, what each wears, props, and anything that is gone); REFERENCES exactly as given in REFS; VOICES (each speaker: age, tone, pace; say who stays silent); SHOTS with time ranges that add up to the clip seconds, each with what we see and the line as NAME (how it is said): "exact words from the script", the first line starting in the first half second; FIRST WORD RULE naming the first word heard and who says it; SOUND: only the voices and light ambience; RULES: only the exact lines, spoken once, no music, no on-screen text, subtitles, logos or watermarks, natural hands, no morphing. Use the exact script wording for every spoken line and never add lines. Never name a real person; describe them instead. ';
  function W(){return ST.work&&typeof ST.work==="object"&&Array.isArray(ST.work.sheets)&&Array.isArray(ST.work.clips)?ST.work:null}
  function gtext(r){var p=r&&r.payload;if(typeof p==="string")return p;var t=(r&&r.content||[]).filter(function(b){return b&&b.type==="text"}).map(function(b){return b.text}).join("\n");return t||(p?JSON.stringify(p):"")}
  var HERR={server_not_connected:"Higgsfield isn't connected in your Claude. Add the full Higgsfield connector (see Install), then try again.",needs_reauth:"Higgsfield needs reconnecting in your Claude.",consent_required:"Permission wasn't given, so nothing was generated.",not_granted:"Permission wasn't given, so nothing was generated.",blocked_by_policy:"Your organization doesn't allow this page to use Higgsfield."};
  function gsay(e){if(e&&e.plain)return e.message;return HERR[e&&e.code]||("Higgsfield didn't accept that"+(e&&e.message?": "+String(e.message).slice(0,160):".")+" Nothing else was started.")}
  function getScript(w){
    if(script)return Promise.resolve(script);if(w.script)return Promise.resolve(w.script);
    var link=w.link||$("glink").value.trim(),m=String(link).match(/docs\.google\.com\/document\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{20,})/);
    var no={plain:true,message:"The script isn't on this page any more. Paste its Google Doc link above and press Attach, then press this button again."};
    if(!m||!mcp)return Promise.reject(no);
    return readDoc(m[1]).then(function(r){var tx=String(docText(r)||"").trim();if(!tx)throw no;w.script=tx.slice(0,40000);w.link=link;saveST();return w.script},function(){throw no})}
  function okUrl(u){return typeof u==="string"&&/^https:\/\//.test(u)}
  /* previews: the page can't load remote media, so a small copy comes through the viewer's Higgsfield sandbox */
  var PV={},pvQ=[],pvOn=false,pvBad={};
  function sbOut(r){var t=gtext(r),a=t.indexOf("KITB64START"),b=t.indexOf("KITB64END");return a<0||b<0?null:t.slice(a+11,b).replace(/\s+/g,"")}
  function pvNext(){if(pvOn||!pvQ.length||!mcp)return;var j=pvQ.shift(),it=j.it,job=it.job,url=it.url;
    if(PV[job]||!/^[0-9a-f-]{36}$/.test(job)||!okUrl(url)||/['\\\s]/.test(url)){pvNext();return}
    pvOn=true;var F="/home/user/.kit/"+job+".b64",mk=j.video
      ?"ffmpeg -v error -y -i src -vf scale=270:-2 -r 20 -c:v libx264 -preset veryfast -crf 33 -pix_fmt yuv420p -c:a aac -b:a 40k -ac 1 -movflags +faststart out.mp4 && base64 -w0 out.mp4"
      :"convert src -resize 720x720 -quality 74 jpg:out.jpg && base64 -w0 out.jpg";
    var cmd="mkdir -p /home/user/.kit && F="+F+"; if [ ! -s $F ]; then D=$(mktemp -d) && cd $D && curl -sfL --max-time 90 '"+url+"' -o src && "+mk+" > $F.tmp && mv $F.tmp $F; cd /; rm -rf $D; fi; echo KITB64START; wc -c < $F; echo KITB64END";
    var parts=[],CH=180000;
    mcp.callTool(HFG,"sandbox_exec",{command:cmd,timeout_seconds:120,context:"Small preview copy of a generated result so the dashboard can show it."}).then(function(r){var n=parseInt(sbOut(r),10);if(!n||n>6000000)throw 0;
      var k=0,tot=Math.ceil(n/CH);function step(){if(k>=tot)return;return mcp.callTool(HFG,"sandbox_exec",{command:"echo KITB64START; dd if="+F+" bs="+CH+" skip="+k+" count=1 status=none; echo; echo KITB64END",timeout_seconds:60,context:"Reading a preview copy in parts."}).then(function(r2){var s=sbOut(r2);if(!s)throw 0;parts.push(s);k++;return step()})}
      return step()}).then(function(){var bin=atob(parts.join("")),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);PV[job]=URL.createObjectURL(new Blob([u],{type:j.video?"video/mp4":"image/jpeg"}))})
    .catch(function(){pvBad[job]=1}).then(function(){pvOn=false;wdraw();pvNext()})}
  function pvWant(it,video){if(!it.job||PV[it.job]||pvBad[it.job]||!okUrl(it.url))return;if(pvQ.some(function(q){return q.it.job===it.job}))return;pvQ.push({it:it,video:video});pvNext()}
  /* editor pop-up with chat */
  var ed=null,EASK='You help a video editor fix one generated item for an AI drama ad. Reply with only one JSON object: {"reply":string,"change":string}. "reply" is one or two short plain sentences to the editor: what you will change, or one question if their note is unclear. "change" is the full instruction for the regeneration, combining everything they asked for in this chat so far, under 60 words, concrete and visual; empty if you still need an answer. Never name a real person. ';
  function edMsg(cls,text){var m=el("div","msg "+cls,text);$("edMsgs").appendChild(m);$("edMsgs").scrollTop=1e6}
  function edSync(){if(!ed)return;var ok=!!ed.change||ed.it.status==="failed";$("edGo").disabled=!ok||wbusy||ed.wait;$("edGo").textContent=ed.label+" credits";$("edStat").textContent=ok?"Ready when you are.":ed.wait?"Thinking…":"Redo unlocks after you say what to change.";$("edSend").disabled=!!ed.wait}
  function openEd(it,video,label,onRedo){ed={it:it,video:video,label:label,onRedo:onRedo,change:"",log:[],wait:false};
    $("edH").textContent=it.name||it.label;$("edSub").textContent=video?it.s+" seconds":(it.kind==="loc"?"Location plate":"Character sheet");
    var p=$("edP");p.textContent="";var src=PV[it.job];if(src){var md=document.createElement(video?"video":"img");if(video){md.controls=true;md.playsInline=true}md.src=src;p.appendChild(md)}else p.textContent=it.status==="failed"?"This one failed.":"Preview is loading…";
    var fl=$("edFull");fl.hidden=!okUrl(it.url);if(okUrl(it.url))fl.href=it.url;
    $("edMsgs").textContent="";edMsg("a",it.status==="failed"?"This one failed. Press Redo to make it again, or tell me what to change first.":"What should change? Tell me in your own words and I'll redo just this "+(video?"clip":"image")+".");
    $("edIn").value="";edSync();var d=$("edDlg");if(d.showModal)d.showModal();else d.setAttribute("open","")}
  function edSend(){if(!ed||ed.wait)return;var tx=$("edIn").value.trim();if(!tx)return;$("edIn").value="";edMsg("u",tx);ed.log.push("Editor: "+tx);
    if(!sample){ed.change=(ed.change?ed.change+" ":"")+tx;edMsg("a","Got it. Press Redo to make it again with that change.");edSync();return}
    ed.wait=true;edSync();var cur=ed;
    sample.json(EASK+"ITEM: "+(cur.video?"video clip ":"reference image ")+JSON.stringify(cur.it.name||cur.it.label)+"\nCURRENT PROMPT: "+String(cur.it.prompt||"").slice(0,2500)+"\nCHAT SO FAR:\n"+cur.log.join("\n")).then(function(d){var rp=String(d&&d.reply||"").slice(0,500),ch=String(d&&d.change||"").slice(0,500);if(ch)cur.change=ch;cur.log.push("You: "+rp);if(ed===cur)edMsg("a",rp||(ch?"Got it. Press Redo.":"Tell me a bit more."))})
    .catch(function(){cur.change=(cur.change?cur.change+" ":"")+tx;if(ed===cur)edMsg("a","Got it. Press Redo to make it again with that change.")}).then(function(){cur.wait=false;if(ed===cur)edSync()})}
  $("edSend").addEventListener("click",edSend);$("edIn").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();edSend()}});
  $("edX").addEventListener("click",function(){$("edDlg").close()});
  $("edGo").addEventListener("click",function(){if(!ed||wbusy)return;var c=ed;$("edDlg").close();c.onRedo(c.change)});
  function tile(it,video,sub,redoLabel,onRedo){var t=el("div","gt"),ph=el("div","ph"+(video?" v":"")),m=el("div","meta"),src=PV[it.job];
    if(src){ph.className="ph has"+(video?" v":"");var md=document.createElement(video?"video":"img");if(video){md.controls=true;md.preload="metadata";md.playsInline=true}else md.alt=it.name||it.label;md.src=src;ph.appendChild(md)}
    else if(okUrl(it.url)){if(pvBad[it.job]){var a=el("a",null,video?"Open the clip":"Open the image");a.href=it.url;a.target="_blank";a.rel="noopener";a.style.color="var(--o2)";ph.appendChild(a)}else{ph.textContent="Loading preview…";pvWant(it,video)}}
    else ph.textContent=it.status==="failed"?"This one failed. Open Edit to redo.":it.job?"Generating…":"Not made yet";
    m.appendChild(el("b",null,it.name||it.label));m.appendChild(el("small",null,sub));
    if(okUrl(it.url)||it.status==="failed"){var b=el("button","btn2","Edit");b.type="button";b.style.cssText="padding:7px 12px;font-size:12.5px;justify-self:start";var op=function(){openEd(it,video,redoLabel,onRedo)};b.addEventListener("click",op);m.appendChild(b);if(!video)ph.addEventListener("click",op)}
    t.appendChild(ph);t.appendChild(m);return t}
  function cr(n){return fmt(n,n%1?2:0)}
  function wdraw(){var w=W(),box=$("swork");if(!box)return;box.hidden=!w;var st=$("stg").children,stage=!script&&!w?0:!plan&&!w?0:!w?1:2;
    if(w){
      var g=$("ggrid");g.textContent="";w.sheets.forEach(function(it,i){g.appendChild(tile(it,false,it.kind==="loc"?"Location plate":"Character sheet","Redo · 0.75",function(note){runSheets([i],note)}))});
      var left=w.sheets.filter(function(x){return !x.job}).length,sdone=w.sheets.length>0&&w.sheets.every(function(x){return okUrl(x.url)});
      $("gnote").textContent=w.sheets.length?"One sheet per character and one plate per location, so faces, outfits and places stay the same in every clip.":"The plan found no characters or locations, so there are no sheets to make.";
      $("ggo").hidden=!left;$("ggo").textContent="Generate "+left+" image"+(left===1?"":"s")+" · "+cr(left*0.75)+" credits";$("ggo").disabled=wbusy||!mcp;
      if(!w.sheets.length)w.sheetsOk=true;$("gok").hidden=!sdone||!!w.sheetsOk;
      var tc=w.clips[w.test|0];$("vcard").hidden=!w.sheetsOk||!tc;
      if(tc&&w.sheetsOk){stage=3;var vg=$("vgrid");vg.textContent="";vg.appendChild(tile(tc,true,tc.s+" seconds","Redo · "+cr(tc.s*VR),function(note){runClips([w.test|0],note,"v")}));
        $("vgo").hidden=!!tc.job;$("vgo").textContent="Generate the test clip · "+tc.s+" s · "+cr(tc.s*VR)+" credits";$("vgo").disabled=wbusy||!mcp;$("vok").hidden=!okUrl(tc.url)||!!w.testOk}
      var rest=[];w.clips.forEach(function(c,i){if(i!==(w.test|0))rest.push(i)});$("bcard").hidden=!w.testOk;
      if(w.testOk){stage=4;var bg=$("bgrid");bg.textContent="";rest.forEach(function(i){var c=w.clips[i];bg.appendChild(tile(c,true,c.s+" seconds · "+cr(c.s*VR)+" credits","Redo · "+cr(c.s*VR),function(note){runClips([i],note,"b")}))});
        var todo=rest.filter(function(i){return !w.clips[i].job}),sec2=todo.reduce(function(a,i){return a+w.clips[i].s},0),all=rest.reduce(function(a,i){return a+w.clips[i].s},0);
        $("bsum").textContent=rest.length+" clips · "+all+" s · "+cr(all*VR)+" credits";
        $("bgo").hidden=!todo.length;$("bgo").textContent="Generate "+todo.length+" clip"+(todo.length===1?"":"s")+" · "+sec2+" s · "+cr(sec2*VR)+" credits";$("bgo").disabled=wbusy||!mcp;
        var bdone=rest.every(function(i){return okUrl(w.clips[i].url)});$("bok").hidden=!bdone||!!w.clipsOk}
      $("ocard").hidden=!w.clipsOk;if(w.clipsOk){stage=5;$("onote").textContent=(w.title||"This script")+": "+w.clips.length+" clips and "+w.sheets.length+" reference images."}
      if(!mcp)["gstat","vstat","bstat"].forEach(function(k){if(!$(k).textContent)$(k).textContent="Open this dashboard in Claude with Higgsfield connected to generate here."});
    }
    wz();
    var lk=$("rvLock");if(lk){var has=!!(w&&w.clips.some(function(c){return okUrl(c.url)}))||!!window.kitHasFiles;lk.hidden=has;var gr=$("rvGrid");if(gr)gr.hidden=!has&&!window.kitShowRv}
  }
  function showWork(){
    var w=W();if(plan&&(!w||w.title!==plan.title)){var sheets=[];plan.characters.forEach(function(c){sheets.push({name:String(c).slice(0,60),kind:"char"})});plan.locations.forEach(function(c){sheets.push({name:String(c).slice(0,60),kind:"loc"})});
      var clips=(plan.clips||[]).slice(0,40).map(function(c){return {label:c.label,kind:c.kind,s:c.s,covers:c.covers}}),ti=0;clips.forEach(function(c,i){if(c.kind==="hook"&&(clips[ti].kind!=="hook"||c.s<clips[ti].s))ti=i});
      ST.wz=2;ST.work={script:String(script||"").slice(0,40000),link:srcLink||"",title:plan.title,sheets:sheets.slice(0,12),clips:clips,test:ti,style:"",sheetsOk:false,testOk:false,clipsOk:false};saveST()}
    if(wzCur()<2)ST.wz=2;wdraw();try{$("stg").scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}
  }
  function poll(items,stat,n,max){var live=items.filter(function(x){return x.job&&!okUrl(x.url)&&x.status!=="failed"});
    if(!live.length||n>max)return Promise.resolve();
    return mcp.callTool(HFG,"jobs_wait",{jobs:live.slice(0,12).map(function(x,i){return {index:i,job_id:x.job}}),timeout_seconds:15}).then(function(r){var t=gtext(r);
      t.split("\n").forEach(function(line){var id=line.match(UU);if(!id)return;var it=live.filter(function(x){return x.job===id[0]})[0];if(!it)return;
        var u=line.match(/https:\/\/[^\s"',]+/);if(/\bcompleted\b/.test(line)&&u)it.url=u[0];else if(/\b(failed|nsfw|ip_detected|canceled|cancelled)\b/.test(line))it.status="failed"});
      saveST();wdraw();$(stat).textContent=items.filter(function(x){return okUrl(x.url)}).length+" of "+items.filter(function(x){return x.job}).length+" ready. Video can take a few minutes; you can leave this open.";
      return new Promise(function(ok){setTimeout(ok,5000)}).then(function(){return poll(items,stat,n+1,max)})})}
  function submit(tool,items,reqs,stat){
    return mcp.callTool(HFG,tool,{context:"Reference images and clips for a drama ad the editor is producing.",requests:reqs}).then(function(r){var t=gtext(r),got=0,seen={},free=items.slice();
      t.split("\n").forEach(function(line){var id=line.match(UU);if(!id||seen[id[0]]||!free.length)return;var m=line.match(/(?:^|[^\w-])(\d{1,2})\s*[,:|]\s*[0-9a-f]{8}-/),it=null;
        if(m){var k=parseInt(m[1],10);if(items[k]&&free.indexOf(items[k])>=0)it=items[k]}if(!it)it=free[0];free.splice(free.indexOf(it),1);seen[id[0]]=1;it.job=id[0];it.url="";it.status="";got++});
      if(!got){$(stat).textContent="Higgsfield didn't start it. "+t.slice(0,200);return 0}saveST();wdraw();return got})}
  function busyW(on){wbusy=on;wdraw()}
  function runSheets(idx,note){var w=W();if(wbusy||!w)return;if(!mcp){$("gstat").textContent=HERR.server_not_connected;return}
    busyW(true);$("gstat").textContent="Writing the prompts…";var items=idx.map(function(i){return w.sheets[i]}),need=items.filter(function(x){return !x.prompt});
    var pr=need.length&&sample?getScript(w).then(function(sc){return sample.json(GASK+JSON.stringify(need.map(function(x){return x.name+(x.kind==="loc"?" (location)":" (character)")}))+"\n\nSCRIPT:\n"+sc.slice(0,40000))}).then(function(d){var sh=d&&Array.isArray(d.sheets)?d.sheets:[];if(d&&d.style)w.style=String(d.style).slice(0,300);need.forEach(function(x,k){var p=sh[k]&&String(sh[k].prompt||"").trim();if(p)x.prompt=p.slice(0,1200)})}).catch(function(){}):Promise.resolve();
    pr.then(function(){items.forEach(function(x){if(!x.prompt)x.prompt=x.kind==="loc"?"Empty establishing plate of this location for a short drama ad, no people, no text: "+x.name:"Character reference sheet on a plain light background, the same person shown front view, three-quarter view and full body, no text: "+x.name});
      $("gstat").textContent="Sending "+items.length+" image"+(items.length===1?"":"s")+" to Higgsfield…";
      return submit("generate_image_batch",items,items.map(function(x,i){return {index:i,params:{model:"nano_banana_3",prompt:x.prompt+(note?" Change from the last version: "+note:""),resolution:"2k",aspect_ratio:"16:9",use_case:x.kind==="loc"?"places":"characters",use_unlim:false}}}),"gstat")})
    .then(function(got){if(!got)return;w.sheetsOk=false;logAct("Generated "+got+" reference image"+(got===1?"":"s")+" ("+cr(got*0.75)+" credits)");saveST();return poll(items,"gstat",0,60).then(function(){$("gstat").textContent="Look at each one, then approve or redo."})})
    .catch(function(e){$("gstat").textContent=gsay(e)}).then(function(){busyW(false)})}
  function writePrompts(w,items,stat){var need=items.filter(function(x){return !x.prompt});if(!need.length)return Promise.resolve();
    if(!sample)return Promise.reject({plain:true,message:"Claude isn't available in this view, so the prompts can't be written. Open the dashboard in Claude."});
    var refs=w.sheets.filter(function(x){return x.job&&okUrl(x.url)}).map(function(x,i){return "Image "+(i+1)+" is "+(x.kind==="loc"?"the location plate for "+x.name+": match the place and light.":x.name+"'s character sheet: match face, hair, outfit and proportions.")}).join(" ");
    var groups=[];for(var i=0;i<need.length;i+=3)groups.push(need.slice(i,i+3));var done=0;
    return getScript(w).then(function(SC){return groups.reduce(function(p,g){return p.then(function(){$(stat).textContent="Writing the prompts… "+done+" of "+need.length;
      return sample.json(VASK+"STYLE: "+(w.style||"match the script's reference")+"\nREFS: "+(refs||"none")+" If a reference video is attached it is a finished clip from this ad: match its look and voices only, never its dialogue or actions.\nCLIPS: "+JSON.stringify(g.map(function(x){return {label:x.label,seconds:x.s,covers:x.covers}}))+"\n\nSCRIPT:\n"+SC.slice(0,40000)).then(function(d){var a=d&&Array.isArray(d.prompts)?d.prompts:[];g.forEach(function(x,k){var q=a[k]&&String(a[k].prompt||"").trim();if(q)x.prompt=q.slice(0,3000)});done+=g.length})})},Promise.resolve())}).then(function(){var miss=need.filter(function(x){return !x.prompt});if(miss.length)throw{plain:true,message:"Claude couldn't write the prompt for "+miss[0].label+". Press the button again."};saveST()})}
  function runClips(idx,note,which){var w=W(),stat=which+"stat";if(wbusy||!w)return;if(!mcp){$(stat).textContent=HERR.server_not_connected;return}
    busyW(true);$(stat).textContent="Starting…";var items=idx.map(function(i){return w.clips[i]}),tc=w.clips[w.test|0];
    writePrompts(w,items,stat).then(function(){
      var med=w.sheets.filter(function(x){return x.job&&okUrl(x.url)}).map(function(x){return {role:"image_references",value:x.job}});
      var chunks=[];for(var i=0;i<items.length;i+=12)chunks.push(items.slice(i,i+12));var total=0;
      return chunks.reduce(function(p,ch){return p.then(function(){$(stat).textContent="Sending "+ch.length+" clip"+(ch.length===1?"":"s")+" to Higgsfield…";
        return submit("generate_video_batch",ch,ch.map(function(x,k){var m=med.slice();if(x!==tc&&tc&&tc.job&&okUrl(tc.url))m.push({role:"video_references",value:tc.job});
          return {index:k,params:{model:"happy_wan_prime",prompt:x.prompt+(note?"\nCHANGE FROM THE LAST VERSION: "+note:""),duration:Math.max(2,Math.min(45,Math.round(x.s))),resolution:"1080p",aspect_ratio:"9:16",generate_audio:true,use_unlim:false,medias:m}}}),stat).then(function(g){total+=g||0})})},Promise.resolve()).then(function(){return total})})
    .then(function(got){if(!got)return;var secs=items.reduce(function(a,x){return a+(x.job?x.s:0)},0);if(which==="v")w.testOk=false;else w.clipsOk=false;if(ST.step<6&&which==="b")ST.step=6;
      logAct("Generated "+got+" clip"+(got===1?"":"s")+" ("+cr(secs*VR)+" credits)");var cur=ST.scripts.filter(function(s){return s.id===ST.current})[0];if(cur)cur.used=(Number(cur.used)||0)+secs*VR;saveST();
      return poll(items,stat,0,240).then(function(){$(stat).textContent="Watch with sound on, then approve or redo."})})
    .catch(function(e){$(stat).textContent=gsay(e)}).then(function(){busyW(false)})}
  $("ggo").addEventListener("click",function(){var w=W();if(!w)return;var idx=[];w.sheets.forEach(function(x,i){if(!x.job)idx.push(i)});if(idx.length)runSheets(idx,"")});
  $("gok").addEventListener("click",function(){var w=W();if(!w)return;w.sheetsOk=true;ST.wz=3;if(ST.step<4)ST.step=4;logAct("Approved the reference images");saveST();wdraw();$("gstat").textContent="Approved.";try{$("stg").scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}});
  $("vgo").addEventListener("click",function(){var w=W();if(w)runClips([w.test|0],"","v")});
  $("vok").addEventListener("click",function(){var w=W();if(!w)return;w.testOk=true;ST.wz=4;if(ST.step<5)ST.step=5;logAct("Approved the test clip");saveST();wdraw();$("vstat").textContent="Approved.";try{$("stg").scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}});
  $("bgo").addEventListener("click",function(){var w=W();if(!w)return;var idx=[];w.clips.forEach(function(c,i){if(i!==(w.test|0)&&!c.job)idx.push(i)});if(idx.length)runClips(idx,"","b")});
  $("bok").addEventListener("click",function(){var w=W();if(!w)return;w.clipsOk=true;ST.wz=5;if(ST.step<9)ST.step=9;logAct("Approved the clips");saveST();wdraw();$("bstat").textContent="Approved.";try{$("stg").scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}});
  $("ocopy").addEventListener("click",function(){var w=W();if(!w)return;
    copy("Finish this AI drama ad with the ai-drama-happy-wan skill. The clips are already generated in the Meta Team workspace on Higgsfield, so do not generate video again. Download them, then in post: cut the dead air, add one-line captions timed from the audio, the disclaimer, the headline and the call-to-action button, add background music that fits each scene under the voices, and join each hook to the main body. Give me 8 files (V1 to V7 plus MAIN BODY) in the team name format, saved in a Final folder.\n\nSCRIPT: "+(srcLink||w.title)+"\n\nCLIPS:\n"+w.clips.map(function(c){return c.label+" ("+c.s+" s): "+(c.url||"not generated")}).join("\n")+"\n\nREFERENCE IMAGES:\n"+w.sheets.map(function(s){return s.name+": "+(s.url||"none")}).join("\n"),$("ocopied"))});
  var rh=$("rvHave");if(rh)rh.addEventListener("click",function(){window.kitShowRv=true;wdraw()});
  if(typeof onST==="function")onST(wdraw);addEventListener("hashchange",wdraw);setTimeout(function(){wdraw();var w=W();if(w&&mcp){var p=w.sheets.concat(w.clips).filter(function(x){return x.job&&!okUrl(x.url)&&x.status!=="failed"});if(p.length)poll(p,"bstat",0,240)}},1500);

  function copy(text,note){try{navigator.clipboard.writeText(text).then(function(){note.textContent="Copied."},function(){note.textContent="Copy was blocked. Select the text and copy it by hand."})}catch(e){note.textContent="Copy was blocked. Select the text and copy it by hand."}}
  $("rcopy").addEventListener("click",function(){if(!plan)return;
    copy("Make this AI drama ad with the ai-drama-happy-wan skill. Use Happy Wan Prime at 1080p for video and Nano Banana 3 at 2K for images, in the Meta Team workspace. Time every line by counting the words as read aloud, with no padding. Clips can run up to 45 seconds. Show me the exact plan (clips, seconds, credits) and wait for my yes before spending anything. My own estimate is about "+plan.seconds+" seconds and "+plan.credits+" credits for "+plan.hooks+" hooks and "+plan.parts+" main body parts.\n\nSCRIPT:\n"+(srcLink||script),$("rcopied"))});
  $("tcopy").addEventListener("click",function(){var b=$("tcopy");copy($("tpl").textContent,b)});
  /* chat */
  var KIT="You are the revision helper inside the Drama Editor Kit, a dashboard for video editors who make AI drama ads. The editor describes a change they want on a finished or in-progress ad. Answer in plain text without markdown symbols, in this order and briefly: 1) Type: say whether it is a free edit done in Claude (captions, text size, title cards, disclaimer, cuts, dead air, joins, trims, audio levels) or a new generation that costs credits (anything that changes what is seen or said in the footage). If the editor is reviewing character sheet photos, a changed photo is a new image at 0.75 credits each, and the message should say exactly what to change about the person or place and what must stay the same. You cannot see the photo or the clip, so rely on what the editor describes. 2) Cost: for a generation, the smallest fix in seconds and credits at 6.5 credits per second, as a short insert over only the broken seconds, never a whole clip; for a free edit, say no credits. 3) Send this: the exact message the editor can paste into their Claude chat to get it done, naming the file and the timestamp. If the file name, the timestamp or what is wrong is missing, ask for it in one short question first. You cannot edit or generate anything yourself, so never say a change was made. If you are unsure, say so. Never tell the editor a spend is approved: only they approve spends.\n\nTHE KIT\nPipeline: 1 read the script; 2 time every line (spoken words divided by the speaker's pace, rounded up, no padding, extra seconds only where the scene needs a beat); 3 build one reference sheet per character and one location plate with Nano Banana 3 at 2K; 4 run one short test clip; 5 the editor approves the exact plan of clips, seconds and credits; 6 generate with Happy Wan Prime at 1080p, 9:16, in parts of 2 to 45 seconds, passing a finished clip as a video reference to lock look and voices; 7 transcribe every clip and compare it word for word with the script, then review a contact sheet; 8 redo only the broken seconds as a short insert, each redo its own approved spend; 9 captions timed from the audio, then disclaimer, headline and end card; 10 join parts into one main body file and deliver one folder per script.\nRates: Happy Wan Prime at 1080p 6.5 credits per second; Nano Banana 3 0.75 credits per image. Paces in words per second: narrator 2.8, child 3.4, adult 3.9, fast banter about 4.5.\nBenchmarks from three scripts: about 810 credits per script, 3.67 credits per finished second, 16 percent of credits on fixes, about 20 clips, 7 hooks plus one main body.\nRules: no spend without a yes; count, never guess; fix the part, not the clip; first word rule (name the first word of the clip in the prompt so the model does not repeat the reference clip's opening line); state what is gone (a destroyed prop must be declared gone in every later prompt); captions are one line of three to five words, lowercase, plain white, with orange only on the call to action; the disclaimer 'Dramatization. This ad contains AI-Generated performers.' stays on screen the whole ad; all post work (captions, cards, cuts, joins) is done in Claude, not Higgsfield; a real person's AI likeness needs sign-off and consent on file.\nKnown fixes: identical background people, describe each one; a prop drawn as the wrong object, describe the object itself and avoid comparisons; see-through or glitching objects, cut a short insert over those seconds; long pauses, cut them in the edit; captions out of sync, re-time from audio.\nPrompt skeleton order: style, scene, continuity, references, voices, shots with exact lines, first word rule, sound, rules.";
  var turns=[],box=$("msgs");
  function bubble(cls,text){var m=el("div","msg "+cls,text);box.appendChild(m);box.scrollTop=box.scrollHeight;return m}
  function send(text){
    text=(text||"").trim();if(!text||!sample||ctl)return;$("chatbox").value="";bubble("u",text);turns.push({role:"user",content:text});if(turns.length>16)turns=turns.slice(-16);if(turns[0].role!=="user")turns.shift();
    logAct("Asked for a revision");saveST();var a=bubble("a","Thinking…");ctl=new AbortController();$("csend").disabled=true;$("cstop").hidden=false;$("sgo").disabled=true;
    var ctx=KIT+(plan?"\n\nTHE EDITOR'S CHECKED SCRIPT (estimate): "+JSON.stringify(plan)+"\nScript text:\n"+script.slice(0,20000):"");
    sample([{role:"user",content:ctx}].concat(turns),{cache:false,signal:ctl.signal,onText:function(u){a.textContent=u.text;box.scrollTop=box.scrollHeight}})
      .then(function(r){a.textContent=r.text;turns.push({role:"assistant",content:r.text})})
      .catch(function(e){var kept=e&&e.text;if(kept){a.textContent=kept;turns.push({role:"assistant",content:kept})}else{a.remove();turns.pop()}if(!e||e.code!=="cancelled")bubble("n",say(e&&e.code))})
      .then(function(){ctl=null;$("cstop").hidden=true;$("csend").disabled=!sample;quick()});
  }
  $("csend").addEventListener("click",function(){send($("chatbox").value)});
  $("cstop").addEventListener("click",function(){if(ctl)ctl.abort()});
  $("chatbox").addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send($("chatbox").value)}});
  [].forEach.call(document.querySelectorAll("#sug button"),function(b){b.addEventListener("click",function(){if(sample)send(b.textContent);else $("chatbox").value=b.textContent})});
  var use=window.kitHost&&window.kitHost.use?window.kitHost.use("sample"):Promise.resolve(null);
  use.then(function(s){sample=s},function(){}).then(function(){
    if(sample){$("csend").disabled=false;$("cnote").textContent="The first message asks your permission to use Claude from this page.";quick()}
    else{$("cnote").textContent="The revision chat isn't connected on this site yet. It needs a server connection to Claude.";$("sstat").textContent="Attached. Building the plan isn't connected on this site yet."}
  });
  quick();
})();
