import fetch from 'node-fetch';
import fs from 'fs/promises';

// URL of adult blocklist (StevenBlack hosts porn alternate)
const BLOCKLIST_URL = 'https://raw.githubusercontent.com/StevenBlack/hosts/master/alternates/porn/hosts';
const CHUNK_SIZE = 30000;

async function fetchHosts(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  const text = await res.text();
  return text.split('\n');
}

function parseDomains(lines) {
  const domains = new Set();
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    // Expected format: "0.0.0.0 domain.com"
    const parts = trimmed.split(/\s+/);
    const domain = parts[1] || parts[0];
    if (domain && !domain.includes('localhost') && !domain.includes(':')) {
      domains.add(domain.trim());
    }
  }
  return Array.from(domains);
}

function buildRules(domains, startId) {
  return domains.map((domain, index) => ({
    id: startId + index,
    priority: 1,
    action: { type: 'block' },
    condition: {
      urlFilter: `||${domain}`,
      resourceTypes: ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other']
    }
  }));
}

async function main() {
  console.log('Fetching hosts file...');
  const lines = await fetchHosts(BLOCKLIST_URL);
  console.log(`Fetched ${lines.length} lines.`);

  console.log('Parsing domains...');
  const domains = parseDomains(lines);
  console.log(`Extracted ${domains.length} unique domains.`);

  const numChunks = Math.ceil(domains.length / CHUNK_SIZE);
  console.log(`Splitting into ${numChunks} chunks of max ${CHUNK_SIZE} rules.`);

  for (let i = 0; i < numChunks; i++) {
    const chunk = domains.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
    // Start ID ensures no overlap in rule IDs across files. Start at 1.
    const rules = buildRules(chunk, (i * CHUNK_SIZE) + 1);
    
    // Write directly to the root of the extension folder
    const filename = `../rules_${i + 1}.json`;
    await fs.writeFile(filename, JSON.stringify(rules, null, 2));
    console.log(`Generated ${filename} with ${rules.length} rules.`);
  }
  
  console.log('All chunked rules generated successfully.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
