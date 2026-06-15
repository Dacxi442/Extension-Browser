# SafeSurf Guardian 🛡️

SafeSurf Guardian is a privacy-first, highly efficient Google Chrome extension designed to block explicit and adult content from loading in your browser.

## Why is it necessary?
Most ad-blockers and content blockers rely entirely on a single method: DNS or static domain blocking. While effective, they easily fail when new adult sites are registered or when sites use deceptive URLs. SafeSurf Guardian solves this by employing a **Hybrid Intelligence** approach with three layers of defense:

1. **Massive Static Blocklist**: Uses Chrome's highly optimized `declarativeNetRequest` API to instantly block over 160,000 known adware, malware, and adult domains without slowing down your browser.
2. **URL Keyword Filtering**: Blocks any web request before it resolves if the URL contains explicit keywords.
3. **Real-time Content Scanner**: A lightweight script injected into every page that runs *locally* on your machine. It scans the page title, hidden metadata, and body text for explicit terms. If a site bypasses the first two layers, the scanner calculates a "bad word score" and instantly blocks the page from rendering.

**100% Private**: Your browsing data never leaves your device. All URL matching and content scanning happens entirely on your local machine. No history is collected, and no servers are contacted.

## Features
- ⚡ **Zero-Latency Blocking**: Powered by Manifest V3's `declarativeNetRequest`.
- 🧠 **Smart Content Scanner**: Catches unlisted sites by analyzing page text.
- 🎨 **Premium UI**: Sleek dark-mode popup to easily manage the extension.
- ✅ **Custom Allowlist**: Easily whitelist safe domains that get falsely flagged.
- ⏸️ **Pause/Resume Toggle**: Disable protection globally with a single click.

## How to Install and Run
Because this extension is not yet published on the Chrome Web Store, you must load it manually in "Developer Mode".

1. Download or clone this repository to your computer.
2. Open Google Chrome and navigate to `chrome://extensions/`
3. Toggle **Developer mode** ON (in the top right corner).
4. Click the **Load unpacked** button (in the top left corner).
5. Select the folder containing this repository (the folder with `manifest.json`).
6. Pin the extension to your toolbar for easy access!

## How to Update the Static Blocklist
The massive static blocklist is sourced from community-driven repositories (StevenBlack). If you want to fetch the absolute latest domains, you can regenerate the rules:

1. Ensure you have [Node.js](https://nodejs.org/) installed on your machine.
2. Open your terminal and navigate to the `blocklist generator` folder:
   ```bash
   cd "blocklist generator"
   ```
3. Install the required dependencies:
   ```bash
   npm install
   ```
4. Run the generator script:
   ```bash
   node generateRules.js
   ```
5. The script will fetch the latest 160k+ domains, chunk them into 6 JSON files, and place them in the root directory.
6. Go to `chrome://extensions/` and click the **Reload** icon on the SafeSurf Guardian extension box to apply the new rules.

## License
MIT License
