
/* ---------- Next step reminder: one viewer's place in the workflow, kept in this browser ---------- */
var NEXT=[
 ["Install the skill","Download the skill and add it to your Claude. You only do this once.","install","Open Install"],
 ["Send Claude the script","Paste the Google Doc link in your Claude chat, or start it here first.","start","Create"],
 ["Review the timing","Claude counts every line as read aloud. Compare the seconds with the plan under Create.","start","Open the plan"],
 ["Approve the reference sheets","Look at each character sheet and the location plate before any video is made.","revise","Review them here"],
 ["Approve one test clip","One short clip proves the look and sets the voices. Watch it with sound on.","revise","Review it here"],
 ["Approve the exact plan","Read the list of clips, seconds and credits. Say yes only to that list.","playbook","Read the rules"],
 ["Let the batch generate","Parts run up to 45 seconds each. Nothing to do until the clips are back.","pipeline","See step 6"],
 ["Review the check report","Claude compares every clip with the script. Look through the contact sheet yourself.","pipeline","See step 7"],
 ["Approve fixes for broken parts only","Each fix is a short insert and its own approved spend. Never redo a whole clip.","playbook","See the fixes"],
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
  function quick(){var w=words(script),q=Math.ceil(w/3.4);$("qW").textContent=fmt(w);$("qS").textContent=fmt(q);$("qC").textContent=fmt(q*3);$("sgo").disabled=plan?false:(!sample||!w||!!ctl);$("sgo").textContent=plan?"Next step":"Start the work"}
  function setScript(text,name,link){script=String(text||"").trim();srcLink=link||"";plan=null;$("sres").hidden=true;
    if(script){logAct("Attached a script: "+String(name).slice(0,60));saveST();$("sname").textContent=name;$("sprev").textContent=script.slice(0,260)+(script.length>260?"…":"");$("sloaded").hidden=false;$("sstat").textContent=sample?"Ready. Press Start the work.":"Attached. Building the plan isn't connected on this site yet."}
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
  $("sclear").addEventListener("click",function(){script="";srcLink="";plan=null;$("sres").hidden=true;$("sloaded").hidden=true;$("sstat").textContent="";$("glink").value="";quick()});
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
    var ask=window.kitHost.use("permissions").then(function(p){return p&&p.request?p.request(["mcp:"+GD]):null}).catch(function(){return null});
    ask.then(function(){return mcp.describeTool(GD,"read_doc")}).then(function(d){
      var sc=d&&d.inputSchema||{},props=sc.properties||{},names=Object.keys(props),req=sc.required||[],input={};
      var url=names.filter(function(n){return /url|link/i.test(n)})[0],idk=names.filter(function(n){return /id$|^id|_id|Id/.test(n)})[0];
      if(req.length===1)input[req[0]]=/url|link/i.test(req[0])?"https://docs.google.com/document/d/"+id+"/edit":id;else if(url)input[url]="https://docs.google.com/document/d/"+id+"/edit";else if(idk)input[idk]=id;else throw{code:"no_schema"};
      return mcp.callTool(GD,"read_doc",input)})
    .then(function(r){var p=r&&r.payload;setScript(docText(r),(p&&typeof p==="object"&&p.title)?String(p.title).slice(0,80):"Google Doc",link)})
    .catch(function(e){var c=e&&e.code;$("sstat").textContent=GERR[c]||(c==="no_schema"||c==="bad_request"||c==="not_in_manifest"?"This view couldn't work out how to ask Google Docs for the file. Upload the Word file instead.":"Google Docs didn't answer. Try again, or upload the Word file instead.")})
    .then(function(){btn.disabled=false});
  });
  window.kitHost&&window.kitHost.use&&window.kitHost.use("mcp").then(function(x){mcp=x},function(){});
  var ASK='You are checking an AI drama ad script for a video editor. Reply with only one JSON object and no other text, in this shape: {"title":string,"hooks":[{"label":"V1","voice":"narrator|child|adult|fast","words":number}],"scenes":[{"n":number,"summary":string,"voice":"narrator|child|adult|fast","words":number}],"characters":[string],"locations":[string],"flags":[{"level":"fix|check","text":string}]}. Rules: "words" is the count of words actually spoken aloud in that hook or scene: dialogue and narration only, never stage directions, editor notes, headings or speaker labels. "voice" is who speaks most there: narrator (off-screen storyteller), child, adult, or fast (quick casual banter). "summary" is at most 10 words. "characters" lists each on-screen character that needs a reference sheet, by name. "locations" lists each distinct setting. "flags" are things the editor must settle before generating, at most 8, each under 25 words: a real named person appears on screen; income, health or results claims that need a disclaimer; a prop that is destroyed or removed and must stay gone; a scene with more than four characters; missing hooks or main body; a line where the speaker is unclear. Use level "fix" only for things that block generation. If the text is not a script, return empty arrays and one flag saying so.\n\nSCRIPT:\n';
  function sec(w,v){return Math.max(2,Math.ceil((Number(w)||0)/(PACE[v]||3.4)))}
  function row(tb,cells){var tr=el("tr");cells.forEach(function(c){tr.appendChild(el("td",null,String(c)))});tb.appendChild(tr)}
  function render(d){
    var hooks=Array.isArray(d.hooks)?d.hooks:[],scenes=Array.isArray(d.scenes)?d.scenes:[],tb=$("rplan");tb.textContent="";var total=0,clips=0;
    hooks.forEach(function(h,i){var s=sec(h.words,h.voice);total+=s;clips++;row(tb,["Hook "+String(h.label||"V"+(i+1)).slice(0,12),VNAME[h.voice]||"Mixed",Number(h.words)||0,s,s*3])});
    var parts=[],cur=null;
    scenes.forEach(function(sc){var s=sec(sc.words,sc.voice),w=Number(sc.words)||0;
      if(s>45){if(cur){parts.push(cur);cur=null}var n=Math.ceil(s/45);for(var k=0;k<n;k++)parts.push({s:Math.ceil(s/n),w:Math.round(w/n),v:sc.voice,a:sc.n,b:sc.n,split:true});return}
      if(cur&&cur.s+s<=45){cur.s+=s;cur.w+=w;cur.b=sc.n;if(cur.v!==sc.voice)cur.v="mixed"}else{if(cur)parts.push(cur);cur={s:s,w:w,v:sc.voice,a:sc.n,b:sc.n}}});
    if(cur)parts.push(cur);
    parts.forEach(function(p,i){total+=p.s;clips++;var sc=p.a===p.b?"scene "+p.a+(p.split?", split":""):"scenes "+p.a+" to "+p.b;row(tb,["Part "+(i+1<10?"0":"")+(i+1)+" · "+String(sc).slice(0,30),VNAME[p.v]||"Mixed",p.w,p.s,p.s*3])});
    var chars=(Array.isArray(d.characters)?d.characters:[]).map(String),locs=(Array.isArray(d.locations)?d.locations:[]).map(String),refs=chars.length+locs.length;
    var cr=total*3+refs*.75;
    $("rtitle").textContent="Plan for "+(String(d.title||"this script").slice(0,80));
    $("rC").textContent="≈ "+fmt(Math.round(cr));$("rCs").textContent="Video "+fmt(total*3)+" plus images "+fmt(refs*.75,2);
    $("rS").textContent=fmt(total);$("rSs").textContent=mmss(total)+" before any fixes";
    $("rK").textContent=clips;$("rKs").textContent=hooks.length+" hooks, "+parts.length+" main body parts";
    $("rR").textContent=refs;
    var tg=$("rchars");tg.textContent="";chars.forEach(function(c){tg.appendChild(el("span",null,c.slice(0,40)))});locs.forEach(function(c){tg.appendChild(el("span",null,"Location: "+c.slice(0,40)))});if(!refs)tg.appendChild(el("span",null,"None found"));
    var fl=$("rflags"),flags=Array.isArray(d.flags)?d.flags:[];fl.textContent="";$("rFn").textContent=flags.length;
    flags.forEach(function(f){var r=el("div","flag");r.appendChild(el("em",f.level==="fix"?"fix":null,f.level==="fix"?"Fix":"Check"));r.appendChild(el("span",null,String(f.text||"").slice(0,240)));fl.appendChild(r)});
    if(!flags.length)fl.appendChild(el("p","mute","Nothing flagged."));
    plan={title:String(d.title||""),seconds:total,credits:Math.round(cr),hooks:hooks.length,parts:parts.length,characters:chars,locations:locs,flags:flags.map(function(f){return String(f.text||"")})};
    $("sres").hidden=false;addScript(plan);
  }
  function busy(on){$("sgo").disabled=on||!sample;$("sstop").hidden=!on;$("csend").disabled=on||!sample;$("cstop").hidden=true}
  $("sgo").addEventListener("click",function(){
    if(plan){if(ST.step<3){ST.step=3;logAct("Plan checked, moved to the next step");saveST()}location.hash="#"+NEXT[Math.min(ST.step,NEXT.length-1)][2];return}
    var t=script;if(!t||!sample||ctl)return;ctl=new AbortController();busy(true);$("sstat").textContent="Claude is reading the script. This can take a minute…";
    sample.json(ASK+t.slice(0,60000),{signal:ctl.signal}).then(function(d){if(!d||typeof d!=="object")throw{code:"invalid_json"};render(d);$("sstat").textContent=t.length>60000?"Planned from the first 60,000 characters.":"Plan ready. Check it, then press Next step."})
      .catch(function(e){$("sstat").textContent=e&&e.code==="cancelled"?"Stopped.":say(e&&e.code)}).then(function(){ctl=null;busy(false);quick()});
  });
  $("sstop").addEventListener("click",function(){if(ctl)ctl.abort()});
  function copy(text,note){try{navigator.clipboard.writeText(text).then(function(){note.textContent="Copied."},function(){note.textContent="Copy was blocked. Select the text and copy it by hand."})}catch(e){note.textContent="Copy was blocked. Select the text and copy it by hand."}}
  $("rcopy").addEventListener("click",function(){if(!plan)return;
    copy("Make this AI drama ad with the ai-drama-happy-wan skill. Use Happy Wan Prime at 720p for video and Nano Banana 3 at 2K for images, in the Meta Team workspace. Time every line by counting the words as read aloud, with no padding. Clips can run up to 45 seconds. Show me the exact plan (clips, seconds, credits) and wait for my yes before spending anything. My own estimate is about "+plan.seconds+" seconds and "+plan.credits+" credits for "+plan.hooks+" hooks and "+plan.parts+" main body parts.\n\nSCRIPT:\n"+(srcLink||script),$("rcopied"))});
  $("tcopy").addEventListener("click",function(){var b=$("tcopy");copy($("tpl").textContent,b)});
  /* chat */
  var KIT="You are the revision helper inside the Drama Editor Kit, a dashboard for video editors who make AI drama ads. The editor describes a change they want on a finished or in-progress ad. Answer in plain text without markdown symbols, in this order and briefly: 1) Type: say whether it is a free edit done in Claude (captions, text size, title cards, disclaimer, cuts, dead air, joins, trims, audio levels) or a new generation that costs credits (anything that changes what is seen or said in the footage). If the editor is reviewing character sheet photos, a changed photo is a new image at 0.75 credits each, and the message should say exactly what to change about the person or place and what must stay the same. You cannot see the photo or the clip, so rely on what the editor describes. 2) Cost: for a generation, the smallest fix in seconds and credits at 3 credits per second, as a short insert over only the broken seconds, never a whole clip; for a free edit, say no credits. 3) Send this: the exact message the editor can paste into their Claude chat to get it done, naming the file and the timestamp. If the file name, the timestamp or what is wrong is missing, ask for it in one short question first. You cannot edit or generate anything yourself, so never say a change was made. If you are unsure, say so. Never tell the editor a spend is approved: only they approve spends.\n\nTHE KIT\nPipeline: 1 read the script; 2 time every line (spoken words divided by the speaker's pace, rounded up, no padding, extra seconds only where the scene needs a beat); 3 build one reference sheet per character and one location plate with Nano Banana 3 at 2K; 4 run one short test clip; 5 the editor approves the exact plan of clips, seconds and credits; 6 generate with Happy Wan Prime at 720p, 9:16, in parts of 2 to 45 seconds, passing a finished clip as a video reference to lock look and voices; 7 transcribe every clip and compare it word for word with the script, then review a contact sheet; 8 redo only the broken seconds as a short insert, each redo its own approved spend; 9 captions timed from the audio, then disclaimer, headline and end card; 10 join parts into one main body file and deliver one folder per script.\nRates: Happy Wan Prime 3 credits per second; Nano Banana 3 0.75 credits per image. Paces in words per second: narrator 2.8, child 3.4, adult 3.9, fast banter about 4.5.\nBenchmarks from three scripts: about 810 credits per script, 3.67 credits per finished second, 16 percent of credits on fixes, about 20 clips, 7 hooks plus one main body.\nRules: no spend without a yes; count, never guess; fix the part, not the clip; first word rule (name the first word of the clip in the prompt so the model does not repeat the reference clip's opening line); state what is gone (a destroyed prop must be declared gone in every later prompt); captions are one line of three to five words, lowercase, plain white, with orange only on the call to action; the disclaimer 'Dramatization. This ad contains AI-Generated performers.' stays on screen the whole ad; all post work (captions, cards, cuts, joins) is done in Claude, not Higgsfield; a real person's AI likeness needs sign-off and consent on file.\nKnown fixes: identical background people, describe each one; a prop drawn as the wrong object, describe the object itself and avoid comparisons; see-through or glitching objects, cut a short insert over those seconds; long pauses, cut them in the edit; captions out of sync, re-time from audio.\nPrompt skeleton order: style, scene, continuity, references, voices, shots with exact lines, first word rule, sound, rules.";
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
