render(); keepOn(); cloudInit(function(){ render(); });
// 断网时照常存在本机，恢复网络后再同步
window.addEventListener('online',function(){ if(Cloud.db){ Cloud.busy=false; cloudPush(); } });
// 主屏幕版：整套文件存在手机里，没网也能打开
if('serviceWorker' in navigator&&!window.claude&&(location.protocol==='https:'||location.hostname==='localhost')){
  var SW=navigator.serviceWorker,hadSW=!!SW.controller,newSW=false;
  SW.register('sw.js').then(function(r){ document.addEventListener('visibilitychange',function(){ if(document.hidden) return; if(newSW&&!S.run&&document.getElementById('sheet').hidden){ location.reload(); return; } r.update().catch(function(){}); }); }).catch(function(){});
  SW.addEventListener('controllerchange',function(){ if(hadSW) newSW=true; else { hadSW=true; toast('已可离线使用'); } });
}
if(!window.claude&&navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(function(){});
