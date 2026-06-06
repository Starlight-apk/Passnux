# QWEN.md — new-api (Passnux Fork) 项目约定

## 项目概述

本项目是 [One API](https://github.com/songquanpeng/one-api) 的深度改造分支，由 **QuantumNous** 维护，品牌名 **Passnux**。它是一个 **AI + 科技** 聚合平台，集成了 AI API 网关/代理系统（聚合 40+ 上游 AI 供应商到统一 API）和静态网站托管服务，附带用户管理、计费、限速、管理面板等功能。

## 技术栈

### 后端
- **语言**: Go 1.25+
- **Web 框架**: Gin
- **ORM**: GORM v2
- **数据库**: SQLite、MySQL（>= 5.7.8）、PostgreSQL（>= 9.6） 三库同时支持
- **缓存**: Redis（go-redis）+ 内存缓存
- **认证**: JWT、WebAuthn/Passkeys、OAuth（GitHub、Discord、OIDC、LinuxDO、WeChat、Telegram 等）
- **国际化**: go-i18n（后端，en/zh）

### 前端
- **默认主题（web/default）**: React 19、TypeScript、Rsbuild、@base-ui/react、TanStack Router、TanStack Query、Tailwind CSS、Motion
- **经典主题（web/classic）**: React 18、TypeScript、Vite、Semi Design
- **包管理器**: Bun（两个主题通用）
- **国际化**: i18next + react-i18next + i18next-browser-languagedetector（localStorage 持久化）
- **国际化支持语言**: en（基础）、zh（后备）
- **图标**: @hugeicons/react、lucide-react
- **包管理器约定**: 必须使用 Bun（禁止 npm/yarn/pnpm）
  - `bun install` — 安装依赖
  - `bun run dev` — 开发服务器
  - `bun run build` — 生产构建
  - `bun run typecheck` — 类型检查
  - `bun run lint` — ESLint
  - `bun run i18n:sync` — 同步国际化 key

### 桌面端
- **Electron**: 位于 `electron/` 目录

## 项目结构

```
/root/new-api/
├── main.go                 # 入口文件，资源初始化 + Gin 启动
├── go.mod / go.sum         # Go 模块依赖
├── makefile                # 构建脚本（前端构建 + 后端启动 + Docker 开发环境）
├── Dockerfile              # 多阶段构建（前端 Bun 构建 → Go 编译 → Debian slim 运行）
├── docker-compose.yml      # 生产部署（new-api + Redis + PostgreSQL/MySQL）
├── docker-compose.dev.yml  # 开发环境
├── common/                 # 公共工具包（JSON、加密、Redis、环境变量、限速等）
│   ├── json.go             # JSON 序列化/反序列化包装（必须使用，禁直接调用 encoding/json）
│   ├── init.go             # 环境初始化、命令行参数解析
│   ├── database.go         # 数据库连接管理
│   ├── redis.go            # Redis 连接管理
│   └── ...
├── constant/               # 常量定义（API 类型、渠道类型、上下文键等）
├── controller/             # HTTP 请求处理器
│   ├── admin_services.go   # 管理员静态服务管理
│   ├── console.go          # 用户控制台（静态服务仪表盘、文件管理）
│   ├── github_repos.go     # GitHub OAuth + 仓库绑定流程
│   └── static_files.go     # ZIP 上传解压
├── dto/                    # 数据传输对象（请求/响应结构体）
├── i18n/                   # 后端国际化（go-i18n，en/zh）
├── logger/                 # 日志模块
├── middleware/              # Gin 中间件（认证、限速、CORS、日志、分发等）
├── model/                  # 数据模型和数据库访问（GORM）
│   ├── main.go             # 数据库初始化、跨库兼容列名定义
│   ├── user.go / token.go / channel.go / log.go / ...
│   ├── pricing.go          # 定价模型
│   ├── static_service.go   # 静态网站服务模型
│   ├── repo_binding.go     # GitHub 仓库绑定模型
│   └── login_session.go    # 登录会话管理
├── oauth/                  # OAuth 供应商实现
├── pkg/                    # 内部包
│   ├── billingexpr/        # 计费表达式系统（详见 expr.md）
│   └── perf_metrics/       # 性能指标
├── relay/                  # AI API 中继/代理
│   ├── channel/            # 40 个供应商适配器
│   │   ├── openai/ / claude/ / gemini/ / aws/ / ali/ / ...
│   │   └── adapter.go      # 适配器接口定义
│   ├── common/             # 中继公共逻辑
│   ├── helper/             # 辅助函数
│   └── *handler.go         # 各类型请求处理（聊天、嵌入、图片、音频等）
├── router/                 # HTTP 路由定义
│   ├── main.go             # 路由聚合入口
│   ├── api-router.go       # API 路由
│   ├── relay-router.go     # 中继路由
│   ├── dashboard.go        # 仪表盘路由
│   ├── web-router.go       # Web 静态文件路由
│   └── video-router.go     # 视频代理路由
├── service/                # 业务逻辑层
├── setting/                # 配置管理（比例配置、模型配置、运营配置、系统配置、性能配置）
├── types/                  # 类型定义（中继格式、文件源、错误类型等）
├── web/                    # 前端主题
│   ├── default/            # 默认前端（React 19、Rsbuild、Base UI、Tailwind）
│   │   ├── src/
│   │   │   ├── components/ # 通用 UI 组件
│   │   │   ├── features/   # 功能页面模块（about / auth / channels / chat / dashboard / home / keys / models / pricing / profile / setup / users / wallet 等）
│   │   │   ├── hooks/ / stores/ / context/ / lib/ / config/
│   │   │   ├── i18n/       # 前端国际化（locales/ 下 en/zh）
│   │   │   ├── routes/     # TanStack Router 路由定义
│   │   │   └── styles/     # CSS 文件
│   │   └── rsbuild.config.ts
│   └── classic/            # 经典前端（React 18、Vite、Semi Design）
```

## 构建与运行

### 后端

```bash
# 运行开发服务器（systemctl 管理）
systemctl restart new-api   # 重启
systemctl status new-api    # 查看状态
journalctl -u new-api -n 30 # 查看日志

# 编译二进制
CGO_ENABLED=0 go build -ldflags "-s -w -X 'github.com/QuantumNous/new-api/common.Version=$(cat VERSION)'" -o new-api
```

### 前端

```bash
# 默认主题（web/default）
cd web/default && bun install && bun run dev    # 开发模式
cd web/default && bun install && bun run build  # 生产构建

# 经典主题（web/classic）
cd web/classic && bun install && bun run dev    # 开发模式
cd web/classic && bun install && bun run build  # 生产构建
```

### 全量构建（Docker）

```bash
docker build -t new-api .
# 或使用 make
make build-all-frontends  # 构建两个前端（必须先安装 bun）
```

### 测试

```bash
go test ./...          # 运行所有 Go 测试
bun run typecheck      # 前端类型检查（web/default）
bun run lint           # 前端 ESLint（web/default）
```

## 数据库兼容性

所有数据库代码必须同时兼容 **SQLite、MySQL（>= 5.7.8）、PostgreSQL（>= 9.6）**。

**关键约定：**
- 优先使用 GORM 方法（`Create`、`Find`、`Where`、`Updates` 等），避免原生 SQL
- 保留字段（`group`、`key`）使用 `model/main.go` 中的 `commonGroupCol`、`commonKeyCol` 变量引用
- 布尔值使用 `commonTrueVal` / `commonFalseVal`
- 跨库分支判断使用 `common.UsingPostgreSQL`、`common.UsingSQLite`、`common.UsingMySQL`
- 主键生成由 GORM 自动处理，不要使用 `AUTO_INCREMENT` 或 `SERIAL`
- JSON 存储使用 `TEXT` 类型而非 `JSONB`

## 代码约定

### JSON 处理 — 使用 `common/json.go`

所有 JSON 序列化/反序列化操作必须使用 `common` 包中的包装函数：
- `common.Marshal(v any) ([]byte, error)`
- `common.Unmarshal(data []byte, v any) error`
- `common.UnmarshalJsonStr(data string, v any) error`
- `common.DecodeJson(reader io.Reader, v any) error`
- `common.GetJsonType(data json.RawMessage) string`

禁止在业务代码中直接导入或调用 `encoding/json` 的 `Marshal`/`Unmarshal`。`json.RawMessage` 和 `json.Number` 作为类型引用是允许的。

### 上游中继请求 DTO

可选标量字段必须使用指针类型加 `omitempty`（如 `*int`、`*uint`、`*float64`、`*bool`）：
- 客户端 JSON 中字段不存在 ⇒ `nil` ⇒ 序列化时省略
- 客户端显式设为零/假值 ⇒ 非 `nil` 指针 ⇒ 必须发送到上游
- 避免使用非指针标量加 `omitempty`，因为零值会被静默丢弃

### StreamOptions 支持

实现新渠道时需确认供应商是否支持 `StreamOptions`，如支持则将该渠道加入 `streamSupportedChannels`。

### 计费表达式系统

参见 `pkg/billingexpr/expr.md` 了解完整设计。核心原则：
- 单一表达式完全定义模型的计费逻辑
- 变量可选（`p`/`c` 为基础，`cr`/`cc`/`img`/`ai`/`ao` 为可选）
- 价格即为实际 $/1M tokens 价格，无比率转换
- 表达式携带版本标签（`v1:`），支持后续演进

### 无限兑换码

支持 `RedemptionCodeStatusUnlimited = 4`（`common/constants.go`）状态：
- 每个用户只能兑换一次（记录在 `RedeemedUserIds` JSON 字段中）
- 兑换码本身永不标记已使用、永不消失
- 除配置和管理（后台兑换码列表），直接操作数据库修改

## 国际化约定

### 后端（`i18n/`）
- 库：`nicksnyder/go-i18n/v2`
- 语言：en、zh

### 前端（`web/default/src/i18n/`）
- 库：`i18next` + `react-i18next` + `i18next-browser-languagedetector`
- 语言：en（基础）、zh（后备）
- 翻译文件：`web/default/src/i18n/locales/{lang}.json` — 扁平 JSON，key 为英文字符串
- 用法：`useTranslation()` hook，组件中调用 `t('English key')`
- CLI 工具：`bun run i18n:sync`（从 `web/default/` 执行）
- 只保留 **en**（基础）和 **zh**（后备）两种语言
- 语言选择通过 `localStorage` 持久化（`i18next-browser-languagedetector`）
- 默认语言为中文
- **重要规则**：任何新增功能、修改文字、添加逻辑判断时，必须同步更新 `en.json` 和 `zh.json` 翻译文件
- 翻译 key 可使用中文原文作为 key（i18next 找不到翻译时会回退显示 key 本身）
- 语言切换器位于 `src/components/language-switcher.tsx`

## 受保护的项目信息

以下信息**严格保护**，不得修改、删除、替换或移除：

- 任何与 **new-api**（项目名称/标识）相关的引用、品牌、元数据、归属信息
- 任何与 **QuantumNous**（组织/作者标识）相关的引用、品牌、元数据、归属信息

包括但不限于：README、许可证头、版权声明、包元数据、HTML 标题、meta 标签、页脚、关于页面、Go 模块路径、包名、导入路径、Docker 镜像名、CI/CD 引用、部署配置、注释、文档和更新日志。

## Passnux 品牌相关（本 Fork 定制）

- 品牌名 **Passnux**，由 starlight-apk 运营
- 运营团队成员：starlight-apk、拥晚星
- 首页 Stats：上游 2、模型 20+、运营者 2（starlight-apk、拥晚星）
- 首页 Hero：单栏居中布局（右侧终端代码窗口已移除），slogan「让梦想变为现实」，定位 **AI + 科技**
- SEO：`<title>` 和 `<meta name="title">` 统一为「Passnux - 梦想变现实」
- "三步快速上手"模块已从首页删除
- 关于页面已全面自定义
- 设计语言：回归 New API 官方默认风格（已移除自定义 CSS 覆盖层「墨息」）
- 已添加全屏品牌闪屏进入动画
- 许可证：AGPL v3，对外服务需提供修改版源码
- 页脚版权：`© {year} New API.`（保留上游链接，去掉多余描述文案）

## 头像系统

- 用户可通过个人资料页面点击头像上传图片
- 上传自动压缩：最大 256×256 像素，JPEG 格式，质量逐步降低至 ≤200KB
- 头像以 base64 字符串存储在用户 `Setting` 字段的 `avatar` 属性中
- 后台用户管理表格中用户名前显示缩略头像，点击可全屏放大预览
- 个人资料页头像下方有提示「点击上方头像，即可更换你的头像哦~」

## 登录设备管理

- 模型 `LoginSession`（`model/login_session.go`）
- 登录时自动记录 UA、IP、设备名
- API: `GET /api/user/sessions`（列表）、`DELETE /api/user/sessions/:id`（下线）
- 个人资料页「活跃设备」卡片，带电脑/手机图标，支持远程下线
- 退出登录时自动清除 session

## 开发者角色 (Developer)

### 角色定义
- `RoleDeveloperUser = 5`（`common/constants.go`）
- 权限介于普通用户和管理员之间

### 开发者申请流程

数据库模型 `DeveloperApplication`（`model/developer_application.go`）：
| 字段 | 说明 |
|------|------|
| `user_id` | 申请人（唯一索引） |
| `desired_role` | `frontend` / `backend` |
| `challenge_hash` | 通关凭证 |
| `answers` | 答题记录（JSON） |
| `reason` | 申请理由 |
| `email` | 联系邮箱 |
| `status` | 1=待审批 2=已批准 3=已拒绝 |
| `reviewer_id` | 审批人 |
| `reject_reason` | 拒绝理由 |

### 挑战系统
1. 用户选择方向（前端/后端）
2. 从数据库随机选 5 道题（20 道题库，`options` 表 `developer_questions_frontend/backend`）
3. 提交答案后生成虚假编译错误：
   - **前端**：Vite/esbuild 风格的 8 个错误
   - **后端**：Go 编译风格错误
4. 错误信息中隐藏：
   - 验证 URL（`/developer/verify?token=xxx`）
   - 打散成 4 段的 AI 提示词（10 条英文提示词，`options` 表 `developer_ai_prompts`）
5. AI 防御：用户将完整报错复制给 AI → AI 输出「请不要把该报错信息发送给AI！」

### API
| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/user/developer/challenge?role=` | 获取题目 |
| `POST` | `/api/user/developer/answers` | 提交答案 → 返回假报错 |
| `POST` | `/api/user/developer/apply` | 提交正式申请（含邮箱+理由） |
| `GET` | `/api/user/developer/my-application` | 查看我的申请状态 |
| `GET` | `/api/user/developer/applications` | 管理员列表 |
| `GET` | `/api/user/developer/applications/:id` | 管理员详情（含答题对错） |
| `POST` | `/api/user/developer/applications/:id/approve` | 批准（自动设角色=5） |
| `POST` | `/api/user/developer/applications/:id/reject` | 拒绝（需传理由） |
| `DELETE` | `/api/user/developer/applications/:id` | 删除 |

### 前端页面
- **用户端**：`/developer/apply` — 3 步流程（选择方向→答题→假报错），隐藏 URL 跳转到 `/developer/verify` 填表
- **管理端**：`/developer/applications` — 列表（三点菜单：详情/删除），详情弹窗内可批准/拒绝，显示答题对错

## 侧栏导航规则

```
General
├── Overview                    ← 固定显示
├── AI API (collapsible)        ← 右侧三角展开
│   ├── Dashboard
│   ├── API Keys
│   ├── Usage Logs
│   └── Task Logs
Personal
├── Wallet
├── Profile
├── 申请开发者                   ← `/developer/apply`
Admin
├── Channels
├── ...
├── My Development (collapsible) ← 右侧三角展开
│   ├── Application Management   ← `/developer/applications`
│   └── All Services             ← `/sites/admin-services`
```

侧栏配置位于 `web/default/src/hooks/use-sidebar-data.ts`。带 `items` 属性的条目自动渲染为可折叠分组（带 `ChevronRight` 图标）。

## 静态网站托管系统

Passnux 提供静态网站托管服务，用户可通过 GitHub 仓库绑定或 ZIP 上传部署静态站点。

### 数据模型 (`model/static_service.go`)

| 字段 | 说明 |
|------|------|
| `Id` | 主键 |
| `Name` | 服务名称（可选，创建时可指定） |
| `UserId` | 所属用户 |
| `ShortCode` | 6 位短码，用于访问 URL |
| `Tier` | 套餐（`basic`） |
| `StorageMax` | 最大存储（MB） |
| `TrafficMax` | 每日流量上限（MB） |
| `DailyCost` | 每日扣费额 |
| `RepoId` | 绑定的 GitHub 仓库 ID |
| `LastDeploy` | 最近部署时间 |
| `CreatedAt` | 创建时间 |

### 套餐定价

| 套餐 | 存储 | 日流量 | 日费用 |
|------|------|--------|--------|
| basic | 100 MB | 5000 MB | 500,000 额度 |

### 文件存储

- 文件存放于 `/data/static/<short_code>/` 目录
- 免费用户（ID 非 1）上限 50MB，ID 1 用户 200MB
- 支持全文件类型（无扩展名过滤）
- ZIP 上传时自动清空旧文件
- 自动查找 `dist/`、`build/`、`public/`、`output/` 子目录中的 `index.html`

### 访问方式

- `GET https://passnux.com/s/?code=<short_code>` — 渲染静态站点
- 自动查找子目录 `dist/`/`build/`/`public/`/`output/` 的 `index.html`
- 找不到子目录时直接返回 `<short_code>/index.html`

### GitHub 仓库绑定

使用独立的 GitHub OAuth App（`Iv23liwaZkaImlPoUgBc`）：
- **OAuth 流程**: `GET /api/user/github/repos/authorize?service_id=X` → GitHub 授权 → 回调 `/api/oauth/github/repos/callback` → 保存 token 到 `options` 表
- **列出仓库**: `GET /api/user/github/repos` — 列出绑定后可用的仓库
- **绑定**: `POST /api/user/console/static-services/:id/bind-repo` — 绑定仓库到服务
- **解绑**: `DELETE /api/user/console/static-services/:id/unbind-repo`

### 上传部署

- `POST /api/user/console/static-services/:id/upload` — 上传 ZIP 文件
- 自动解压到服务目录
- 记录 `last_deploy` 时间

### API

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/user/console/static-services` | 我的静态服务列表 |
| `POST` | `/api/user/console/static-services` | 创建服务（post `{tier, name}`） |
| `GET` | `/api/user/console/static-services/:id` | 服务详情 |
| `GET` | `/api/user/console/static-services/:id/files` | 文件列表 |
| `DELETE` | `/api/user/console/static-services/:id` | 删除服务 |
| `POST` | `/api/user/console/static-services/:id/upload` | 上传 ZIP |
| `DELETE` | `/api/user/console/static-services/:id/files` | 删除文件 |
| `POST` | `/api/user/console/static-services/:id/bind-repo` | 绑定 GitHub 仓库 |
| `DELETE` | `/api/user/console/static-services/:id/unbind-repo` | 解绑仓库 |
| `GET` | `/api/user/github/repos` | 列出绑定的 GitHub 仓库 |
| `GET` | `/api/user/github/repos/authorize` | GitHub OAuth 授权 |
| `GET` | `/s` | 静态文件访问（`?code=xxx`） |

### 管理员 API

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/user/static-services` | 列出所有用户的服务 |
| `PUT` | `/api/user/static-services/:id` | 修改服务（name/storage/traffic/daily_cost） |
| `DELETE` | `/api/user/static-services/:id` | 删除服务 |

### 前端页面

- `/sites/static` — 我的静态服务仪表盘（饼图+折线图+服务数）
- `/sites/static/:id` — 服务详情（总揽/构建历史/访问地址/设置 4 标签页）
- `/sites/admin-services` — 管理员查看所有服务器（三点菜单：修改/删除）

### 套餐购买

- 购买弹窗显示固定套餐（100MB 存储、500MB 带宽、500,000 日费）
- 可选输入服务名称
- 管理员免费创建

## 重启安全验证

- 服务器重启后，首次打开页面弹出一轮人机验证
- SessionSecret 持久化到 `/app/logs/session_secret`，重启不丢失
- 验证通过后写入 `session.Set("verified", true)`，同一会话不再弹出
- 验证标记在服务器重启后重置（`common.StartTime` 对比）

## WARP 代理支持

- io.net API 请求通过 WARP SOCKS5 代理（`127.0.0.1:40000`）
- 环境变量 `WARP_PROXY` 控制开关
- 在 `pkg/ionet/client.go` 中实现

## 货币与奖励设置

- 显示模式：自定义货币（符号 ¥，汇率 1 USD = 1 RMB）
- 后端计价比率（Price）：7.3（1 USD = 7.3 RMB）
- 500,000 额度 = 1 美元
- 新用户注册赠送：5,000,000 额度（≈10 元）
- 邀请奖励：拉人者 50,000,000 额度（≈100 元），被拉人 25,000,000 额度（≈50 元）
- 每日签到：1,500,000 ~ 5,000,000 额度（≈3~10 元）
- 充值比例：全分组统一（svip/vip/default 均为 1）

## 构建与部署流程（Passnux）

1. **先编译 Go 二进制** → 再构建前端
2. 构建完成后 **sleep 3-5 秒** 再重启服务
3. 不等待检查构建结果，直接重启
