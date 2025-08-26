
#!/usr/bin/env node
import minimist from 'minimist';
import chalk from 'chalk';
import fs from 'fs';
import YAML from 'yaml';
import { runSuite } from '../src/runner.js';

const args = minimist(process.argv.slice(2));
const cmd = args._[0] || 'help';

switch (cmd) {
  case 'help':
  default:
    console.log(chalk.cyan(`
api-smoke CLI

用法：
  api-smoke init                    生成示例配置 api-smoke.yml
  api-smoke run [-f file] [--bail]  执行测试套件，失败返回非 0

示例：
  api-smoke run -f api-smoke.yml
  api-smoke run -f api-smoke.stg.yml --bail
`));
    process.exit(0);
  case 'init': {
    const sample = {
      tests: [
        {
          name: "GitHub API reachable",
          url: "https://api.github.com",
          method: "GET",
          headers: { "User-Agent": "api-smoke" },
          expect: { status: 200, time_lt_ms: 3000 }
        },
        {
          name: "JSONPlaceholder todo",
          url: "https://jsonplaceholder.typicode.com/todos/1",
          method: "GET",
          expect: {
            status: 200,
            json: [
              { path: "id", op: "eq", value: 1 },
              { path: "title", op: "exists" }
            ]
          }
        }
      ]
    };
    fs.writeFileSync('api-smoke.yml', YAML.stringify(sample));
    console.log(chalk.green('已生成 api-smoke.yml 示例。'));
    break;
  }
  case 'run': {
    const file = args.f || args.file || 'api-smoke.yml';
    const bail = !!args.bail;
    runSuite({ file, bail }).then(r => {
      const summary = `${r.ok ? '✅' : '❌'} ${r.total - r.failed}/${r.total} 通过`;
      console.log(chalk[r.ok ? 'green' : 'red'](summary));
      for (const it of r.results) {
        const tag = it.ok ? chalk.green('PASS') : chalk.red('FAIL');
        console.log(`${tag} ${it.name} (${it.ms ?? '-'}ms)`);
        if (!it.ok) it.errors.forEach(e => console.log('  -', e));
      }
      process.exit(r.ok ? 0 : 2);
    }).catch(e => {
      console.error(chalk.red(String(e)));
      process.exit(1);
    });
    break;
  }
}
