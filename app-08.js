
/* ---------- Review player: pick the script, then the photos, test clip, hook or main body. Local files only, shown from the viewer's own computer. ---------- */
(function(){
  var $=function(x){return document.getElementById(x)},files={},v=$("rvVideo"),im=$("rvImg"),sSel=$("rvScript"),cSel=$("rvClip"),idx=0;
  function t(sec){sec=Math.max(0,Math.floor(sec||0));return Math.floor(sec/60)+":"+(sec%60<10?"0":"")+(sec%60)}
  function label(k){return k==="refs"?"Character sheets":k==="test"?"Test clip":k==="main"?"Main body":"Hook V"+k.slice(1)}
  function isImg(f){return /^image\//.test(f.type)||/\.(png|jpe?g|webp)$/i.test(f.name)}
  function isVid(f){return /^video\//.test(f.type)||/\.(mp4|webm|mov)$/i.test(f.name)}
  function keyOf(name){var n=String(name);if(/main[\s_-]*body/i.test(n))return "main";if(/\btest\b/i.test(n))return "test";var m=n.match(/hook[\s_-]*v?[\s_-]*(\d{1,2})/i);return m?"h"+parseInt(m[1],10):null}
  function scripts(){var a=ST.scripts.map(function(x){return{id:x.id,title:x.title,hooks:x.hooks|0}});a.push({id:"other",title:a.length?"Another script":"My script",hooks:7});return a}
  function has(bag,k){return k==="refs"?(bag.refs||[]).length>0:!!bag[k]}
  var lastCur=ST.current;
  function fillScripts(){var keep=sSel.value,list=scripts();if(ST.current&&ST.current!==lastCur){keep=ST.current}lastCur=ST.current;sSel.textContent="";list.forEach(function(x){var o=el("option",null,x.title);o.value=x.id;sSel.appendChild(o)});
    sSel.value=list.some(function(x){return x.id===keep})?keep:(list.some(function(x){return x.id===ST.current})?ST.current:list[0].id);fillClips()}
  function fillClips(){var keep=cSel.value,sc=scripts().filter(function(x){return x.id===sSel.value})[0]||{hooks:7},n=Math.min(12,Math.max(7,sc.hooks)),bag=files[sSel.value]||{},keys=["refs","test"];
    for(var i=1;i<=n;i++)keys.push("h"+i);keys.push("main");cSel.textContent="";keys.forEach(function(k){var o=el("option",null,label(k)+(has(bag,k)?" ✓":""));o.value=k;cSel.appendChild(o)});
    cSel.value=keys.indexOf(keep)>=0?keep:(keys.filter(function(k){return has(bag,k)})[0]||"refs");show()}
  function stopVideo(){v.pause();v.removeAttribute("src");v.dataset.url="";v.load();v.hidden=true}
  function show(){var k=cSel.value,bag=files[sSel.value]||{},th=$("rvThumbs");th.textContent="";
    if(k==="refs"){stopVideo();var list=bag.refs||[];
      if(list.length){idx=Math.min(idx,list.length-1);im.src=list[idx].url;im.alt=list[idx].name;im.hidden=false;$("rvDrop").hidden=true;$("rvMark").disabled=false;$("rvOk").disabled=false;$("rvMark").textContent="Ask for changes";
        list.forEach(function(f,i){var b=el("button",null,f.name.replace(/\.[a-z0-9]+$/i,""));b.type="button";b.title=f.name;b.setAttribute("aria-pressed",i===idx?"true":"false");b.addEventListener("click",function(){idx=i;show()});th.appendChild(b)});
        $("rvNow").textContent=title()+" · "+list[idx].name}
      else empty(k)}
    else{im.hidden=true;im.removeAttribute("src");$("rvMark").textContent="Revise this moment";var f=bag[k];
      if(f){if(v.dataset.url!==f.url){v.src=f.url;v.dataset.url=f.url}v.hidden=false;$("rvDrop").hidden=true;$("rvMark").disabled=false;$("rvOk").disabled=false;now()}
      else{stopVideo();empty(k)}}}
  function empty(k){im.hidden=true;$("rvDrop").hidden=false;$("rvMark").disabled=true;$("rvOk").disabled=true;$("rvAsk").textContent=k==="refs"?"Add the character sheet photos":"Add the file for "+label(k);$("rvNow").textContent="Nothing added yet for "+label(k)+"."}
  function title(){var o=sSel.options[sSel.selectedIndex];return o?o.textContent:""}
  function now(){if(cSel.value!=="refs")$("rvNow").textContent=title()+" · "+label(cSel.value)+" at "+t(v.currentTime)}
  function add(list){var all=[].slice.call(list||[]),imgs=all.filter(isImg),vids=all.filter(isVid);
    if(!imgs.length&&!vids.length){$("rvNow").textContent="Those aren't photos or videos. Add the PNG, JPG or MP4 files from the script's folder.";return}
    var sid=sSel.value,bag=files[sid]=files[sid]||{},first=null,placed=0;
    if(imgs.length){bag.refs=bag.refs||[];imgs.forEach(function(f){bag.refs.push({name:f.name,url:URL.createObjectURL(f)})});bag.refs.sort(function(a,b){return a.name.localeCompare(b.name,undefined,{numeric:true})});first="refs";placed+=imgs.length}
    vids.forEach(function(f){var k=keyOf(f.name)||(vids.length===1&&cSel.value!=="refs"?cSel.value:null);if(!k)return;if(bag[k])URL.revokeObjectURL(bag[k].url);bag[k]={name:f.name,url:URL.createObjectURL(f)};placed++;first=first||k});
    if(!placed){$("rvNow").textContent="Couldn't tell which clips those are. Add them one at a time with the right item selected, or name them Hook V1, Main body and so on.";return}
    if(!has(bag,cSel.value)&&first){fillClips();cSel.value=first;show()}else fillClips()}
  $("rvFiles").addEventListener("change",function(e){add(e.target.files);e.target.value=""});
  var st=$("rvStage");["dragover","dragenter"].forEach(function(n){st.addEventListener(n,function(e){e.preventDefault()})});st.addEventListener("drop",function(e){e.preventDefault();add(e.dataTransfer.files)});
  sSel.addEventListener("change",function(){idx=0;fillClips()});cSel.addEventListener("change",function(){idx=0;show()});
  v.addEventListener("timeupdate",now);v.addEventListener("error",function(){if(v.getAttribute("src"))$("rvNow").textContent="This browser can't play that file. MP4 (H.264) works best."});
  $("rvMark").addEventListener("click",function(){var k=cSel.value,box=$("chatbox"),tag;if(k==="refs"){var f=((files[sSel.value]||{}).refs||[])[idx];if(!f)return;tag=title()+", character sheet "+f.name.replace(/\.[a-z0-9]+$/i,"")+": "}else{if(v.hidden)return;v.pause();tag=title()+", "+label(k)+" at "+t(v.currentTime)+": "}
    box.value=(box.value.trim()?box.value.trim()+"\n":"")+tag;box.focus()});
  $("rvOk").addEventListener("click",function(){var k=cSel.value,want=k==="refs"?2:k==="test"?3:-1;logAct("Approved "+label(k).toLowerCase()+" for "+title());if(want>=0&&ST.step===want){logAct("Finished step "+(ST.step+1)+": "+NEXT[ST.step][0]);ST.step++}saveST();
    $("rvNow").textContent="Approved and logged. Now tell Claude “approved” in your chat so it carries on."});
  onST(fillScripts);fillScripts();
})();
