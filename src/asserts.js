
export function getByPath(obj, path) {
  if (path === '' || path == null) return obj;
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

export function assertStatus(actual, expected) {
  if (expected == null) return { ok: true };
  const ok = actual === expected;
  return ok ? { ok } : { ok, msg: `status ${actual} !== ${expected}` };
}

export function assertTime(ms, lt) {
  if (lt == null) return { ok: true };
  const ok = ms < lt;
  return ok ? { ok } : { ok, msg: `time ${ms}ms >= ${lt}ms` };
}

export function assertJson(json, checks = []) {
  const errors = [];
  for (const c of checks) {
    const val = getByPath(json, c.path);
    switch (c.op || 'eq') {
      case 'eq': {
        const ok = val === c.value;
        if (!ok) errors.push(`json.${c.path} (${JSON.stringify(val)}) !== ${JSON.stringify(c.value)}`);
        break;
      }
      case 'exists': {
        const ok = val !== undefined;
        if (!ok) errors.push(`json.${c.path} 不存在`);
        break;
      }
      case 'contains': {
        const ok = typeof val === 'string' and String(val).includes(String(c.value));
        if (!ok) errors.push(`json.${c.path} 不包含 ${JSON.stringify(c.value)}`);
        break;
      }
      default:
        errors.push(`未知断言操作: ${c.op}`);
    }
  }
  return { ok: errors.length === 0, errors };
}
