const fs = require('fs');
const { execSync } = require('child_process');

async function main() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '52985743b097b02f1a99ab0f93790dbd';
  const token = process.env.CLOUDFLARE_API_TOKEN || '';
  const log = {
    subdomainResults: [],
    pagesResults: []
  };

  if (token) {
    // 1. Try updating workers.dev subdomain with override query param or DELETE + PUT
    try {
      const r1 = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain?override_existing_subdomain=true`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ subdomain: 'hannanmustafa' })
      });
      const d1 = await r1.json();
      log.subdomainResults.push({ step: 'put_override', status: r1.status, data: d1 });

      if (!d1.success) {
        const rDel = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const dDel = await rDel.text();
        log.subdomainResults.push({ step: 'delete', status: rDel.status, body: dDel.slice(0, 200) });

        const r2 = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ subdomain: 'hannanmustafa' })
        });
        const d2 = await r2.json();
        log.subdomainResults.push({ step: 'put_after_delete', status: r2.status, data: d2 });
      }
    } catch (e) {
      log.subdomainResults.push({ error: String(e) });
    }

    // 2. Also create & deploy Cloudflare Pages project 'hannanmustafa' -> https://hannanmustafa.pages.dev
    for (const projName of ['hannanmustafa', 'hannan-mustafa']) {
      try {
        const pRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: projName, production_branch: 'main' })
        });
        const pData = await pRes.json();
        log.pagesResults.push({ step: 'create_' + projName, status: pRes.status, success: pData.success, subdomain: pData.result?.subdomain, errors: pData.errors });

        if (pData.success || (pData.errors && pData.errors[0]?.code === 8000002)) {
          const out = execSync(`npx wrangler pages deploy . --project-name=${projName} --branch=main`, {
            encoding: 'utf8',
            timeout: 45000,
            env: { ...process.env, CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: accountId }
          });
          log.pagesResults.push({ step: 'deploy_' + projName, output: out.slice(-400) });
          break;
        }
      } catch (e) {
        log.pagesResults.push({ step: 'err_' + projName, error: String(e).slice(0, 400) });
      }
    }
  }

  fs.writeFileSync('cf-domain-info.json', JSON.stringify(log, null, 2));
}

main().catch(() => {}).finally(() => process.exit(0));
