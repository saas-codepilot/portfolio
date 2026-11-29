const fs = require('fs');

async function main() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '52985743b097b02f1a99ab0f93790dbd';
  const token = process.env.CLOUDFLARE_API_TOKEN || '';
  const log = {};

  if (token) {
    // 1. Check current account subdomain
    const getSub = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()).catch(e => ({ err: String(e) }));
    log.currentSubdomain = getSub;

    // 2. If no subdomain or if we need to set hannanmustafa, ensure it exists
    if (!getSub?.result?.subdomain) {
      const putSub = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ subdomain: 'hannanmustafa' })
      }).then(r => r.json()).catch(e => ({ err: String(e) }));
      log.putSubdomain = putSub;
    }

    // 3. Explicitly enable workers.dev route on the 'portfolio' worker
    const enableSub = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/portfolio/subdomain`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true, previews_enabled: true })
    }).then(r => r.json()).catch(e => ({ err: String(e) }));
    log.enableWorkerSubdomain = enableSub;
  }

  fs.writeFileSync('cf-domain-info.json', JSON.stringify(log, null, 2));
}

main().catch(() => {}).finally(() => process.exit(0));
