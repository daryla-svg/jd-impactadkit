
/* Kit switcher: the AI Richard Editor Kit is its own artifact, shown live inside this page when chosen. */
const KEY="drama-ad-kit-kit",btn=document.getElementById("kitBtn"),menu=document.getElementById("kitMenu"),box=document.getElementById("kitB"),nm=document.getElementById("kitName");let started=false;
function shut(){menu.hidden=true;btn.setAttribute("aria-expanded","false")}
function setKit(k,keep){const ed=k==="editor";document.body.classList.toggle("kit-b",ed);box.hidden=!ed;nm.textContent=ed?"AI Richard Editor Kit":"Drama Editor Kit";shut();
  menu.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.kit===k));
  if(keep){try{localStorage.setItem(KEY,k)}catch(e){}}
  if(ed&&!started){started=true;(async()=>{try{const embed=await self.kitHost?.use?.("embed");await embed?.render?.(box,{server:"Artifacts",tool:"render_artifact",theme:"dark",input:{slug:"https://claude.ai/artifact/4zHX5auHcaFb3ZjF5GtsH1",input:{embedded:true}}})}catch(e){}})()}
  window.scrollTo(0,0)}
btn.addEventListener("click",e=>{e.stopPropagation();menu.hidden=!menu.hidden;btn.setAttribute("aria-expanded",menu.hidden?"false":"true")});
menu.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(!b.disabled)setKit(b.dataset.kit,true)}));
document.addEventListener("click",e=>{if(!menu.contains(e.target))shut()});document.addEventListener("keydown",e=>{if(e.key==="Escape")shut()});
let saved="drama";try{saved=localStorage.getItem(KEY)||"drama"}catch(e){}
/* The AI Richard Editor Kit is locked for now: remove "disabled" on its button and restore the saved choice here to open it. */
