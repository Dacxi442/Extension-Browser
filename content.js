(function() {
  let hasBlocked = false;

  function checkAndBlock() {
    if (hasBlocked) return;

    chrome.runtime.sendMessage({ action: "getState" }, (state) => {
      if (!state || state.extensionEnabled === false) return;
      
      const currentHost = window.location.hostname.replace(/^www\./, '');
      if (state.allowlist && state.allowlist.includes(currentHost)) return;

      const keywords = [
        "porn", "xxx", "nsfw", "sex", "erotica", "xvideos", "pornhub", 
        "redtube", "youporn", "xhamster", "onlyfans", "rule34", "hentai", 
        "camgirls", "stripchat", "chaturbate", "nude", "milf", "incest", 
        "bdsm", "fetish", "blowjob", "handjob", "slut", "escort", "orgasm"
      ];

      // Safe terms to reduce false positives
      const safeContexts = ["gender", "education", "biology", "health", "science", "medical", "policy", "law"];

      let score = 0;
      
      // 1. Check meta tags (instant block if explicit adult rating)
      const metaTags = document.getElementsByTagName('meta');
      for (let meta of metaTags) {
        if ((meta.name && meta.name.toLowerCase() === 'rating' && meta.content.toLowerCase().includes('adult')) ||
            (meta.name && meta.name.toLowerCase() === 'rating' && meta.content.toLowerCase().includes('rta-5042'))) {
          score += 100;
        }
      }

      // 2. Check Title
      const title = document.title.toLowerCase();
      keywords.forEach(kw => {
        if (new RegExp(`\\b${kw}\\b`).test(title)) score += 5;
      });

      // 3. Check Body Text
      const bodyText = document.body ? document.body.innerText.toLowerCase() : "";
      if (bodyText) {
        keywords.forEach(kw => {
          const matches = bodyText.match(new RegExp(`\\b${kw}\\b`, 'g'));
          if (matches) score += matches.length;
        });

        // Reduce score if it's an educational context
        safeContexts.forEach(kw => {
          if (bodyText.includes(kw)) score -= 2;
        });
      }

      // 4. Action
      if (score >= 5) {
        blockPage();
      }
    });
  }

  function blockPage() {
    hasBlocked = true;
    window.stop();

    document.documentElement.innerHTML = `
      <head>
        <title>Blocked by SafeSurf Guardian</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            background-color: #0f172a;
            color: #f8fafc;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            text-align: center;
          }
          .container {
            max-width: 500px;
            padding: 40px;
            background-color: #1e293b;
            border-radius: 16px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.5);
            border: 1px solid #334155;
          }
          .icon {
            font-size: 64px;
            margin-bottom: 20px;
          }
          h1 {
            color: #ef4444;
            margin-top: 0;
          }
          p {
            color: #94a3b8;
            line-height: 1.6;
          }
          .back-btn {
            display: inline-block;
            margin-top: 20px;
            padding: 12px 24px;
            background-color: #3b82f6;
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            transition: background-color 0.2s;
            cursor: pointer;
            border: none;
          }
          .back-btn:hover {
            background-color: #2563eb;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">🛡️</div>
          <h1>Access Blocked</h1>
          <p>SafeSurf Guardian has detected explicit or inappropriate content on this page and prevented it from loading.</p>
          <button class="back-btn" onclick="window.history.back()">Go Back</button>
        </div>
      </body>
    `;
  }

  // Run checks
  checkAndBlock();
  document.addEventListener('DOMContentLoaded', checkAndBlock);
  
  // Periodically check for SPAs
  setInterval(checkAndBlock, 3000);
})();
