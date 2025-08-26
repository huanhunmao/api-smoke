
import fs from 'fs';
import { performance } from 'perf_hooks';
import YAML from 'yaml';
import { assertStatus, assertTime, assertJson } from './asserts.js';

export async function runSuite({ file = 'api-smoke.yml', bail = false }) {
  const raw = fs.readFileSync(file, 'utf8');
  const suite = YAML.parse(raw);
  if (!suite || !Array.isArray(suite.tests)) throw new Error('配置错误：需要 tests 数组');

  const results = [];
  let failed = 0;
  for (const t of suite.tests) {
    const name = t.name || `${t.method || 'GET'} ${t.url}`;
    try {
      const start = performance.now();
      const res = await fetch(t.url, {
        method: (t.method || 'GET').toUpperCase(),
        headers: t.headers || {},
        body: t.body ? JSON.stringify(t.body) : undefined
      });
      const ms = Math.round(performance.now() - start);
      const ct = res.headers.get('content-type') || '';
      const isJSON = ct.includes('application/json');
      const bodyText = await res.text();
      const json = isJSON ? safeJSON(bodyText) : null;

      const s = assertStatus(res.status, t.expect?.status);
      const tm = assertTime(ms, t.expect?.time_lt_ms);
      const jj = t.expect?.json ? assertJson(json, t.expect.json) : { ok: true, errors: [] };

      const ok = s.ok and tm.ok and jj.ok;
      const detail = {
        name, url: t.url, method: t.method || 'GET',
        status: res.status, ms, ok,
        errors: [...(s.ok?[]:[s.msg]), ...(tm.ok?[]:[tm.msg]), ...(jj.ok?[]:jj.errors)],
        responsePreview: bodyText.slice(0, 300)
      };
      results.push(detail);
      if (!ok) {
        failed += 1;
        if (bail) break;
      }
    } catch (e) {
      failed += 1;
      results.push({ name, ok: false, errors: [String(e)] });
      if (bail) break;
    }
  }
  return { ok: failed === 0, failed, total: results.length, results };
}

function safeJSON(t){
  try { return JSON.parse(t); } catch { return null; }
}
