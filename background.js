chrome.runtime.onInstalled.addListener(() => {
  console.log("SafeSurf Guardian installed and ready.");
  chrome.storage.local.set({ extensionEnabled: true, allowlist: [] });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "toggleExtension") {
    const enabled = request.enabled;
    const rulesetIds = ["blocklist_1", "blocklist_2", "blocklist_3", "blocklist_4", "blocklist_5", "blocklist_6", "keyword_rules"];
    
    if (enabled) {
      chrome.declarativeNetRequest.updateEnabledRulesets({
        enableRulesetIds: rulesetIds,
        disableRulesetIds: []
      }).then(() => {
        chrome.storage.local.set({ extensionEnabled: true });
        sendResponse({ success: true });
      });
    } else {
      chrome.declarativeNetRequest.updateEnabledRulesets({
        enableRulesetIds: [],
        disableRulesetIds: rulesetIds
      }).then(() => {
        chrome.storage.local.set({ extensionEnabled: false });
        sendResponse({ success: true });
      });
    }
    return true;
  }
  
  if (request.action === "addAllowlist") {
    const domain = request.domain;
    chrome.storage.local.get(['allowlist'], (result) => {
      const allowlist = result.allowlist || [];
      if (!allowlist.includes(domain)) {
        allowlist.push(domain);
        
        // Rule ID needs to be a unique integer >= 1
        const ruleId = Math.floor(Math.random() * 1000000) + 1000; 
        
        const newRule = {
          id: ruleId,
          priority: 2, // Higher than static block rules (priority 1)
          action: { type: "allow" },
          condition: {
            urlFilter: `||${domain}`,
            resourceTypes: ["main_frame", "sub_frame", "stylesheet", "script", "image", "font", "object", "xmlhttprequest", "ping", "csp_report", "media", "websocket", "other"]
          }
        };
        
        chrome.declarativeNetRequest.updateDynamicRules({
          addRules: [newRule]
        }).then(() => {
          chrome.storage.local.set({ 
            allowlist: allowlist,
            [`rule_${domain}`]: ruleId
          });
          sendResponse({ success: true, allowlist });
        });
      } else {
        sendResponse({ success: true, allowlist });
      }
    });
    return true;
  }

  if (request.action === "removeAllowlist") {
    const domain = request.domain;
    chrome.storage.local.get(['allowlist', `rule_${domain}`], (result) => {
      let allowlist = result.allowlist || [];
      const ruleId = result[`rule_${domain}`];
      
      allowlist = allowlist.filter(d => d !== domain);
      
      if (ruleId) {
        chrome.declarativeNetRequest.updateDynamicRules({
          removeRuleIds: [ruleId]
        }).then(() => {
          chrome.storage.local.set({ allowlist: allowlist });
          chrome.storage.local.remove(`rule_${domain}`);
          sendResponse({ success: true, allowlist });
        });
      } else {
        chrome.storage.local.set({ allowlist: allowlist });
        sendResponse({ success: true, allowlist });
      }
    });
    return true;
  }
  
  if (request.action === "getState") {
    chrome.storage.local.get(['extensionEnabled', 'allowlist'], (result) => {
      sendResponse({
        extensionEnabled: result.extensionEnabled !== false, // default true
        allowlist: result.allowlist || []
      });
    });
    return true;
  }
});
