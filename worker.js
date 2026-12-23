chrome.action.onClicked.addListener(async tab=>{
  try{if(await chrome.tabs.sendMessage(tab.id,{op:'toggle'}))return}catch{}
  chrome.tabs.create({url:'https://www.bilibili.com/#shipin-bili'});
});
