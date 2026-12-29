
/* ---------- One person's state. Kept in this browser and, when signed in, in that person's own record. ---------- */
var KIT_STEPS=11;
var VR=6.5;var ST={v:2,step:0,checks:{},scripts:[],log:[],current:"",profile:{name:"",title:"",pic:""},hf:null},stSubs=[];
var ST_KEY=window.kitHost&&window.kitHost.use?null:"drama-ad-kit-state";
(function(){if(!ST_KEY)return;try{var r=JSON.parse(localStorage.getItem("drama-ad-kit-state")||"null");if(r&&typeof r==="object")adoptST(r);else{var s=parseInt(localStorage.getItem("drama-ad-kit-step"),10);if(s>0)ST.step=Math.min(KIT_STEPS,s+1);var c=JSON.parse(localStorage.getItem("drama-ad-kit-checks")||"{}");if(c&&typeof c==="object")ST.checks=c}}catch(e){}})();
function adoptST(r){ST.step=Math.min(KIT_STEPS,Math.max(0,parseInt(r.step,10)||0));if(r.v!==2&&ST.step>0)ST.step=Math.min(KIT_STEPS,ST.step+1);ST.v=2;ST.checks=r.checks&&typeof r.checks==="object"?r.checks:{};ST.scripts=Array.isArray(r.scripts)?r.scripts.slice(0,60):[];ST.log=Array.isArray(r.log)?r.log.slice(0,40):[];ST.current=String(r.current||"");var pr=r.profile&&typeof r.profile==="object"?r.profile:{};ST.profile={name:String(pr.name||"").slice(0,40),title:String(pr.title||"").slice(0,40),pic:okPic(pr.pic)?pr.pic:""};ST.planData=r.planData&&typeof r.planData==="object"?r.planData:null;ST.wz=r.wz;ST.work=r.work&&typeof r.work==="object"&&Array.isArray(r.work.sheets)&&Array.isArray(r.work.clips)?r.work:null;ST.hf=r.hf&&typeof r.hf==="object"&&isFinite(Number(r.hf.bal))?{bal:Number(r.hf.bal),day:Number(r.hf.day)||0,week:Number(r.hf.week)||0,at:String(r.hf.at||"")}:null}
function okPic(p){return typeof p==="string"&&p.length<24000&&p.indexOf("data:image/jpeg;base64,")===0}
function saveST(){try{if(ST_KEY)localStorage.setItem(ST_KEY,JSON.stringify(ST))}catch(e){}stSubs.forEach(function(f){f()});if(window.kitSync)window.kitSync()}
function onST(f){stSubs.push(f)}
function logAct(text){ST.log.unshift({t:new Date().toISOString(),a:String(text).slice(0,140)});ST.log=ST.log.slice(0,40)}
function ago(iso){var d=(Date.now()-new Date(iso).getTime())/1000;if(!(d>=0))return "";if(d<90)return "just now";if(d<3600)return Math.round(d/60)+" min ago";if(d<86400)return Math.round(d/3600)+" h ago";return Math.round(d/86400)+" d ago"}
