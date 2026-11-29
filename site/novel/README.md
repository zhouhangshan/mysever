# 起源小说网 · Origin Novels

一套**不依赖数据库**的轻量小说站：PHP 8 + JSON 注册表 + 静态 HTML 阅读页。
前台可静态浏览（无 PHP 时 `index.html` 仍可用），后台为 `admin/index.php`。

站长：@HansonZou ｜ 返回主站：https://zhouhangshan.github.io

---

## 一、目录结构

```
qiyuan-novel/
├── index.php                 前台首页（动态渲染，读 data/novels.json）
├── index.html                前台首页静态版（后台每次改动自动重建）
├── about.php / about.html    关于页（动态 / 静态）
├── admin/index.php           管理后台（登录、增删改小说、章节管理）
├── lib/
│   ├── config.php            站点常量、密码、session 启动
│   ├── functions.php         读写 JSON、章节解析、静态页与 ZIP 生成
│   ├── theme.php             页面骨架与前台各页模板
│   └── .htaccess             禁止直接访问
├── assets/
│   ├── css/style.css         统一设计系统（前台 + 后台）
│   ├── js/site.js            搜索筛选、阅读进度、拖拽上传、批量选择
│   └── favicon.svg
├── data/
│   ├── novels.json           小说注册表（唯一数据源）
│   └── .htaccess             禁止直接访问
└── novels/
    └── <小说名>/
        ├── cover.jpg         封面（可选）
        ├── txt/              章节正文（第 n 章-章节名.txt）
        ├── html/             chapter-<n>.html 静态阅读页 + index.html 目录页
        └── download/<小说名>.zip  整本打包（自动重建）
```

每本小说一个独立文件夹，**TXT 与 HTML 严格分放在 `txt/` 和 `html/` 两个子目录**。

---

## 二、后台密码

| 密码 | 身份 | 权限 |
|---|---|---|
| `123456` | 普通管理员 | 可进入后台，但进入每本小说需再输入该书**独立密码** |
| `081107` | 超级管理员 | 跳过所有独立密码，可直接管理全部书目 |

创建小说时**必须**设置 8 位以上的独立密码，它只用于「谁能编辑这本书」，与上面两个登录密码互不影响。
独立密码以 `password_hash()`（bcrypt）存储，不落明文。

---

## 三、章节文件规范

- 文件名必须是 `第 n 章-章节名.txt`，`n` 为正整数（阿拉伯数字），章节名长度不限。
- 文件内容只写正文，**不要再写章节名**。
- 支持一次多选批量上传，乱序上传也会按章节号从小到大自动排序。
- 同章号重复上传会覆盖旧文件；章节页、目录页、ZIP 会同步重建。
- 空行分隔的段落会渲染成 `<p>`，相邻单行会合并为一段。
- 文件名不合规的文件会被拒绝，并在页面顶部给出提示。

---

## 四、部署

1. 需要 PHP 8.0+，扩展 `zip`、`mbstring`、`json`（打包、中文处理必需）。
2. 把整个目录放到站点根目录，确保 `data/`、`novels/` 可写：

```bash
chmod -R 775 data novels
```

3. 站点根指向本目录即可访问 `/`；后台入口 `/admin/`。
4. Apache 下 `data/`、`lib/` 的 `.htaccess`（`Require all denied`）需要开启 `AllowOverride`。
   Nginx 请自行加规则：

```nginx
location ~ ^/(data|lib)/ { deny all; }
```

5. 上传大章节时按需调整（默认 2M 会挡住长章节）：

```ini
upload_max_filesize = 32M
post_max_size = 64M
max_file_uploads = 200
```

---

## 五、静态版同步机制

后台任何写操作（新建 / 编辑 / 删除 / 传章 / 删章 / 改状态 / 换封面）都会：

1. 更新 `data/novels.json`；
2. 重建该书 `html/` 下的阅读页与目录页；
3. 重新打包 `download/<小说名>.zip`；
4. 重建根目录 `index.html` 与 `about.html`。

所以首页小说列表永远与后台一致；即使 PHP 不可用，静态首页也能正常展示。

---

## 六、已内置示例

| 小说 | 作者 | 分类 | 状态 | 章节 |
|---|---|---|---|---|
| 星海拾遗 | 林间 | 科幻 | 连载中 | 4 章（1/2/3/10，用于验证排序） |
| 长夜将明 | 沈砚 | 悬疑 | 连载中 | 1 章 |

示例小说用于演示结构与排版，上线前可在后台「删除整本小说」清空，再上传自己的作品。
