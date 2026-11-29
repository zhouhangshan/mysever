<?php
declare(strict_types=1);

/* ------------------------------------------------------------------
 * 起源小说网 · 页面模板（首页 / 目录 / 阅读 / 关于 / 后台外壳）
 * ---------------------------------------------------------------- */

function page_shell(string $title, string $body, string $base = '', string $home = 'index.php', string $about = 'about.php', string $bodyClass = ''): string
{
    $css = $base . 'assets/css/style.css';
    $js  = $base . 'assets/js/site.js';
    $fav = $base . 'assets/favicon.svg';

    return '<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f4ff">
<title>' . h($title) . '</title>
<meta name="description" content="' . h(SITE_NAME . ' · ' . SITE_TAGLINE) . '">
<link rel="icon" href="' . $fav . '" type="image/svg+xml">
<link rel="stylesheet" href="' . $css . '">
</head>
<body class="' . h($bodyClass) . '">
' . site_header($base, $home, $about) . '
' . $body . '
' . site_footer($base, $home, $about) . '
<script src="' . $js . '" defer></script>
</body>
</html>';
}

function site_header(string $base, string $home, string $about): string
{
    return '<header class="site-header" id="top">
  <div class="wrap header-inner">
    <a class="brand" href="' . $base . $home . '">
      <span class="brand-mark">起</span>
      <span class="brand-text">
        <strong>' . SITE_NAME . '</strong>
        <small>' . SITE_EN . '</small>
      </span>
    </a>
    <nav class="header-nav">
      <a class="nav-link" href="' . $base . $home . '#library">书库</a>
      <a class="nav-link" href="' . $base . $about . '">关于</a>
      <a class="btn btn-ghost btn-sm" href="' . MAIN_SITE . '" target="_blank" rel="noopener">
        <span class="btn-arrow">↩</span> 返回主站
      </a>
    </nav>
  </div>
</header>';
}

function site_footer(string $base, string $home, string $about): string
{
    return '<footer class="site-footer">
  <div class="wrap footer-inner">
    <div class="footer-left">
      <span class="footer-dot"></span>
      <span>© ' . SITE_YEAR . ' ' . SITE_NAME . ' · 站长 ' . SITE_ADMIN . '</span>
    </div>
    <div class="footer-links">
      <a href="' . $base . $home . '">首页</a>
      <a href="' . $base . $about . '">关于</a>
      <a href="' . $base . 'admin/index.php">管理后台</a>
      <a href="' . MAIN_SITE . '" target="_blank" rel="noopener">主站</a>
    </div>
  </div>
</footer>';
}

/* ------------------------------- 首页 ------------------------------- */

function render_home_body(array $novels, string $home = 'index.php', string $about = 'about.php'): string
{
    $totalChapters = 0;
    $cats = [];
    foreach ($novels as $n) {
        $totalChapters += novel_stats($n);
        $c = trim((string) ($n['category'] ?? ''));
        if ($c !== '') {
            $cats[$c] = ($cats[$c] ?? 0) + 1;
        }
    }
    ksort($cats);

    $chips = '<button class="chip is-active" type="button" data-cat="*">全部<span class="chip-count">' . count($novels) . '</span></button>';
    foreach ($cats as $c => $cnt) {
        $chips .= '<button class="chip" type="button" data-cat="' . h($c) . '">' . h($c) . '<span class="chip-count">' . $cnt . '</span></button>';
    }

    $cards = '';
    foreach ($novels as $n) {
        $cards .= novel_card($n);
    }
    if ($cards === '') {
        $cards = '<div class="empty-state">
        <div class="empty-orb">✦</div>
        <h3>书库还空着</h3>
        <p>登录后台，上传第一本属于你的小说吧。</p>
        <a class="btn btn-primary" href="admin/index.php">进入后台</a>
      </div>';
    }

    return '<main class="page-home">
  <section class="hero">
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <span class="eyebrow"><i class="spark"></i> ' . SITE_EN . ' · SINCE ' . SITE_YEAR . '</span>
        <h1 class="hero-title">把喜欢的故事<br><span class="grad-text">安放在星海里</span></h1>
        <p class="hero-sub">' . SITE_TAGLINE . '。这里收藏原创长篇与短章，<br>每一本都有独立密码，安静地等你翻开。</p>
        <div class="hero-stats">
          <div class="stat"><span class="stat-num">' . count($novels) . '</span><span class="stat-label">本小说</span></div>
          <div class="stat-sep"></div>
          <div class="stat"><span class="stat-num">' . $totalChapters . '</span><span class="stat-label">个章节</span></div>
          <div class="stat-sep"></div>
          <div class="stat"><span class="stat-num">' . count($cats) . '</span><span class="stat-label">个分类</span></div>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orb orb-a"></div>
        <div class="orb orb-b"></div>
        <div class="floating-book">
          <div class="fb-page"></div>
          <div class="fb-page fb-page-2"></div>
          <div class="fb-spine"></div>
          <div class="fb-star">✦</div>
        </div>
      </div>
    </div>
  </section>

  <section class="library wrap" id="library">
    <div class="section-head">
      <div>
        <h2 class="section-title">全部书库</h2>
        <p class="section-sub">按分类筛选，或直接搜索书名与作者</p>
      </div>
      <div class="search-box">
        <span class="search-icon">⌕</span>
        <input id="novelSearch" type="search" placeholder="搜索书名 / 作者 / 分类…" autocomplete="off">
      </div>
    </div>

    <div class="chip-row" id="categoryChips">' . $chips . '</div>

    <div class="novel-grid" id="novelGrid">
      ' . $cards . '
    </div>

    <p class="no-result" id="noResult" hidden>没有找到匹配的小说，换个关键词试试～</p>
  </section>
</main>';
}

function novel_card(array $n): string
{
    $slug = (string) $n['slug'];
    $href = 'novels/' . rawurlencode($slug) . '/html/index.html';
    $cover = trim((string) ($n['cover'] ?? ''));
    $title = (string) ($n['title'] ?? '未命名');
    $author = (string) ($n['author'] ?? '佚名');
    $cat = trim((string) ($n['category'] ?? ''));
    $cnt = novel_stats($n);
    $status = (string) ($n['status'] ?? 'ongoing');

    $coverHtml = $cover !== ''
        ? '<img src="novels/' . rawurlencode($slug) . '/' . rawurlencode($cover) . '" alt="' . h($title) . ' 封面" loading="lazy">'
        : '<div class="cover-fallback"><span>' . h(mb_substr($title, 0, 1, 'UTF-8')) . '</span><i>' . SITE_EN . '</i></div>';

    return '<article class="novel-card" data-title="' . h($title) . '" data-author="' . h($author) . '" data-cat="' . h($cat) . '">
      <a class="novel-cover" href="' . $href . '">
        ' . $coverHtml . '
        <span class="status-pill ' . status_class($status) . '">' . status_label($status) . '</span>
      </a>
      <div class="novel-body">
        <h3 class="novel-title"><a href="' . $href . '">' . h($title) . '</a></h3>
        <p class="novel-author">' . h($author) . '</p>
        <div class="novel-meta">
          ' . ($cat !== '' ? '<span class="tag">' . h($cat) . '</span>' : '') . '
          <span class="mono">' . $cnt . ' 章</span>
        </div>
      </div>
    </article>';
}

/* ------------------------------ 目录页 ------------------------------ */

function render_catalog_body(array $novel, array $chapters): string
{
    $slug = (string) $novel['slug'];
    $title = (string) $novel['title'];
    $author = (string) $novel['author'];
    $desc = trim((string) ($novel['desc'] ?? ''));
    $cat = trim((string) ($novel['category'] ?? ''));
    $date = (string) ($novel['date'] ?? '');
    $status = (string) ($novel['status'] ?? 'ongoing');
    $cover = trim((string) ($novel['cover'] ?? ''));

    $coverHtml = $cover !== ''
        ? '<img src="../' . rawurlencode($cover) . '" alt="' . h($title) . ' 封面">'
        : '<div class="cover-fallback"><span>' . h(mb_substr($title, 0, 1, 'UTF-8')) . '</span><i>' . SITE_EN . '</i></div>';

    $list = '';
    foreach ($chapters as $c) {
        $list .= '<a class="chapter-item" href="chapter-' . $c['n'] . '.html">
          <span class="ch-no">第 ' . $c['n'] . ' 章</span>
          <span class="ch-title">' . h($c['title']) . '</span>
          <span class="ch-arrow">→</span>
        </a>';
    }
    if ($list === '') {
        $list = '<div class="empty-inline">还没有章节，作者正在赶稿中…</div>';
    }

    $zip = '../download/' . rawurlencode($slug) . '.zip';
    $hasZip = is_file(APP_ROOT . '/novels/' . $slug . '/download/' . $slug . '.zip');

    return '<main class="page-catalog">
  <div class="wrap">
    <nav class="crumb"><a href="../../../index.html">书库</a><span>/</span><em>' . h($title) . '</em></nav>

    <section class="catalog-hero">
      <div class="catalog-cover">
        ' . $coverHtml . '
        <span class="status-pill ' . status_class($status) . '">' . status_label($status) . '</span>
      </div>
      <div class="catalog-info">
        <span class="eyebrow"><i class="spark"></i> ' . ($cat !== '' ? h($cat) : '原创小说') . '</span>
        <h1 class="catalog-title">' . h($title) . '</h1>
        <p class="catalog-author">作者 <strong>' . h($author) . '</strong></p>
        ' . ($desc !== '' ? '<p class="catalog-desc">' . nl2br(h($desc)) . '</p>' : '') . '
        <div class="catalog-badges">
          <span class="badge"><label>开本日期</label><span class="mono">' . fmt_date($date) . '</span></span>
          <span class="badge"><label>章节</label><span class="mono">' . count($chapters) . '</span></span>
          <span class="badge"><label>状态</label><span>' . status_label($status) . '</span></span>
        </div>
        <div class="catalog-actions">
          ' . ($hasZip ? '<a class="btn btn-primary" href="' . $zip . '" download><span class="btn-icon">⤓</span> 整本下载 ZIP</a>' : '<span class="btn btn-primary is-disabled">暂无可下载章节</span>') . '
          ' . ($chapters ? '<a class="btn btn-soft" href="chapter-' . $chapters[0]['n'] . '.html">从第一章开始读</a>' : '') . '
        </div>
      </div>
    </section>

    <section class="chapter-panel">
      <div class="chapter-panel-head">
        <h2>章节目录</h2>
        <span class="mono muted">共 ' . count($chapters) . ' 章 · 按章节序号排列</span>
      </div>
      <div class="chapter-list">
        ' . $list . '
      </div>
    </section>
  </div>
</main>';
}

/* ------------------------------ 阅读页 ------------------------------ */

function render_chapter_body(array $novel, array $ch, ?array $prev, ?array $next, int $total, int $pos): string
{
    $slug = (string) $novel['slug'];
    $title = (string) $novel['title'];
    $text = chapter_text($slug, (string) $ch['file']);

    $prevBtn = $prev
        ? '<a class="read-nav-btn" href="chapter-' . $prev['n'] . '.html"><span class="rnb-dir">← 上一章</span><span class="rnb-title">' . h($prev['title']) . '</span></a>'
        : '<span class="read-nav-btn is-disabled"><span class="rnb-dir">← 上一章</span><span class="rnb-title">已是首章</span></span>';
    $nextBtn = $next
        ? '<a class="read-nav-btn" href="chapter-' . $next['n'] . '.html"><span class="rnb-dir">下一章 →</span><span class="rnb-title">' . h($next['title']) . '</span></a>'
        : '<span class="read-nav-btn is-disabled"><span class="rnb-dir">下一章 →</span><span class="rnb-title">' . ($novel['status'] === 'finished' ? '已是终章' : '作者连载中') . '</span></span>';

    return '<main class="page-reader">
  <div class="reader-progress"><span id="readerBar"></span></div>
  <div class="reader-shell">
    <div class="reader-topbar">
      <a class="reader-back" href="index.html">← 目录</a>
      <span class="reader-book">' . h($title) . '</span>
      <span class="reader-pos mono">' . $pos . '/' . $total . '</span>
    </div>

    <article class="reader-paper">
      <header class="reader-head">
        <span class="chapter-eyebrow">第 ' . $ch['n'] . ' 章</span>
        <h1 class="chapter-title">' . h($ch['title']) . '</h1>
        <div class="reader-meta mono">' . h($title) . ' · ' . status_label((string) $novel['status']) . ' · ' . number_format(mb_strlen($text, 'UTF-8')) . ' 字</div>
      </header>

      <div class="reader-content" id="readerContent">
        ' . text_to_paragraphs($text) . '
      </div>

      <nav class="reader-nav">
        ' . $prevBtn . '
        ' . $nextBtn . '
      </nav>
    </article>

    <div class="reader-foot">
      <a class="btn btn-soft btn-sm" href="index.html">⌂ 返回目录</a>
      <a class="btn btn-ghost btn-sm" href="../../../index.html">回到书库</a>
    </div>
  </div>
</main>';
}

/* ------------------------------ 关于页 ------------------------------ */

function render_about_body(): string
{
    return '<main class="page-about">
  <div class="wrap about-wrap">
    <section class="about-card">
      <span class="eyebrow"><i class="spark"></i> ABOUT · 关于本站</span>
      <h1 class="about-title">' . SITE_NAME . '</h1>
      <p class="about-lead">' . SITE_TAGLINE . '。这里是一个安静的原创小说角落：没有弹窗广告，没有推荐算法，只有作者与故事，以及愿意翻开它们的你。</p>

      <div class="about-grid">
        <div class="about-block">
          <h3>站长</h3>
          <p class="about-strong">' . SITE_ADMIN . '</p>
          <p class="about-text">本站由 ' . SITE_ADMIN . ' 独立搭建与维护，负责内容收录、页面设计与技术实现。</p>
        </div>
        <div class="about-block">
          <h3>阅读方式</h3>
          <p class="about-text">每本小说均生成独立的静态阅读页，支持按章节顺序浏览，并可在目录页一键下载整本 TXT 压缩包。</p>
        </div>
        <div class="about-block">
          <h3>内容与权限</h3>
          <p class="about-text">每本小说设有独立密码，仅作者与授权管理员可编辑；超级管理员可统一管理全部书目。</p>
        </div>
        <div class="about-block">
          <h3>技术栈</h3>
          <p class="about-text mono">PHP 8 · 原生静态生成 · 文件型存储 · 无数据库依赖，可直接置于任意静态/PHP 空间。</p>
        </div>
      </div>

      <div class="about-actions">
        <a class="btn btn-primary" href="' . MAIN_SITE . '" target="_blank" rel="noopener">返回主站</a>
        <a class="btn btn-soft" href="index.html">去逛书库</a>
      </div>
    </section>

    <section class="about-note">
      <p>本站所有小说文本版权归各自作者所有，仅供阅读，未经授权请勿转载。</p>
    </section>
  </div>
</main>';
}
