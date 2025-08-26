
# api-smoke 🔥

一个**小而强**的 API 冒烟测试 CLI：用 YAML 描述接口，用一条命令跑通核心链路。支持断言 **状态码**、**JSON 字段**、**响应时延**，失败返回非 0，天然适配 CI。

## 安装
```bash
npm i -D api-smoke
# 或直接使用 npx
npx api-smoke --help
```

## 快速开始
```bash
npx api-smoke init        # 生成示例配置 api-smoke.yml
npx api-smoke run         # 直接运行
npx api-smoke run -f api-smoke.stg.yml --bail  # 失败即停止
```

### 配置（api-smoke.yml）
```yaml
tests:
  - name: GitHub API reachable
    url: https://api.github.com
    method: GET
    headers:
      User-Agent: api-smoke
    expect:
      status: 200
      time_lt_ms: 3000

  - name: JSONPlaceholder todo
    url: https://jsonplaceholder.typicode.com/todos/1
    method: GET
    expect:
      status: 200
      json:
        - { path: id, op: eq, value: 1 }
        - { path: title, op: exists }
```

**断言语法**：
- `status`：期望的 HTTP 状态码  
- `time_lt_ms`：响应时延需小于 N 毫秒  
- `json`（数组）：对 JSON 响应进行字段断言：
  - `op: eq` —— 等于某值  
  - `op: exists` —— 字段存在  
  - `op: contains` —— 字符串包含子串  

## 输出示例
```
✅ 2/2 通过
PASS GitHub API reachable (512ms)
PASS JSONPlaceholder todo (143ms)
```

## GitHub Actions
```yaml
name: api-smoke
on: [push, pull_request]
jobs:
  smoke:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm i -D api-smoke
      - run: npx api-smoke run -f api-smoke.yml
```
> 建议在不同环境（dev/stg/prod）放多份 yaml，PR 阶段跑 dev/stg 冒烟。

## 许可
MIT
