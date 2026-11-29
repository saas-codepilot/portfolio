const fs = require('fs');
const { execSync } = require('child_process');

async function main() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '52985743b097b02f1a99ab0f93790dbd';
  const token = process.env.CLOUDFLARE_API_TOKEN || '';
  const log = {
    hasToken: Boolean(token),
    envKeys: Object.keys(process.env).filter(k => /CF|CLOUDFLARE|WRANGLER|WORKERS/i.test(k)),
    subdomainAttempts: [],
    pagesAttempt: null
  };

  if (token) {
    const candidates = ['hannanmustafa', 'hannan-mustafa', 'hannan-portfolio', 'hannanmustafadev'];
    for (const sub of candidates) {
      try {
        const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ subdomain: sub })
        });
        const data = await res.json();
        log.subdomainAttempts.push({ sub, status: res.status, success: data.success, result: data.result, errors: data.errors });
        if (data.success) break;
      } catch (e) {
        log.subdomainAttempts.push({ sub, error: String(e) });
      }
    }
  }

  fs.writeFileSync('cf-domain-info.json', JSON.stringify(log, null, 2));
}

main().catch(() => {}).finally(() => process.exit(0));
