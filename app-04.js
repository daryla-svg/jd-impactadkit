
(function(){
  var $=function(i){return document.getElementById(i)};
  var boxes=[].slice.call(document.querySelectorAll("#todo input"));
  function count(){var n=0;boxes.forEach(function(b){b.checked=!!ST.checks[b.id];if(b.checked)n++});$("done").textContent=n}
  boxes.forEach(function(b){b.addEventListener("change",function(){ST.checks[b.id]=b.checked;var n=boxes.filter(function(x){return x.checked}).length;if(n===boxes.length)logAct("Completed the handoff checklist");saveST()})});
  onST(count);count();
})();
