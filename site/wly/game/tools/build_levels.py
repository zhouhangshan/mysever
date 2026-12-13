# -*- coding: utf-8 -*-
"""
把 levels/*/level_config.json 和 opera.dj 打包进 js/levels/manifest.js
—— 双击 index.html（file://）时浏览器不允许 fetch 本地文件，所以需要内嵌。
改完关卡后运行：  python tools/build_levels.py
"""
import json
import os
import sys
import io

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LEVELS_DIR = os.path.join(ROOT, "levels")
OUT = os.path.join(ROOT, "js", "levels", "manifest.js")


def main():
    folders = sorted([d for d in os.listdir(LEVELS_DIR)
                      if os.path.isdir(os.path.join(LEVELS_DIR, d))])
    items = []
    problems = []
    for folder in folders:
        p = os.path.join(LEVELS_DIR, folder)
        cfg_path = os.path.join(p, "level_config.json")
        if not os.path.isfile(cfg_path):
            problems.append("%s 缺少 level_config.json" % folder)
            continue
        with io.open(cfg_path, "r", encoding="utf-8") as f:
            try:
                cfg = json.load(f)
            except Exception as e:
                problems.append("%s 配置 JSON 解析失败：%s" % (folder, e))
                continue
        opera_path = os.path.join(p, "opera.dj")
        script = ""
        if os.path.isfile(opera_path):
            with io.open(opera_path, "r", encoding="utf-8") as f:
                script = f.read()
        else:
            problems.append("%s 缺少 opera.dj" % folder)

        # 校验剧本段落
        cfg["_script"] = script
        cfg["_folder"] = folder
        items.append(cfg)

        # 简单一致性检查
        dlg = cfg.get("dialog") or {}
        parsed = parse_sections(script)
        for key in ("intro", "win", "lose"):
            name = dlg.get(key)
            if name and name not in parsed:
                problems.append("%s: 剧本缺少段落「%s」" % (folder, name))
        for b in dlg.get("beats") or []:
            sec = b.get("section")
            if sec and sec not in parsed:
                problems.append("%s: 剧本缺少段落「%s」" % (folder, sec))

    items.sort(key=lambda x: x.get("index", 0))

    js = []
    js.append("/* 自动生成，请勿手改。源文件：levels 下各关的 level_config.json 与 opera.dj")
    js.append("   重新生成：python tools/build_levels.py */")
    js.append("window.SG_LEVELS = " + json.dumps(items, ensure_ascii=False, indent=1) + ";")
    js.append("window.SG_LEVEL_FOLDERS = " + json.dumps(folders, ensure_ascii=False, indent=1) + ";")
    data = "\n".join(js)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with io.open(OUT, "w", encoding="utf-8") as f:
        f.write(data)

    print("已生成 %s（%d 关，%.1f KB）" % (os.path.relpath(OUT, ROOT), len(items), len(data) / 1024))
    if problems:
        print("\n发现问题：")
        for pr in problems:
            print("  ! " + pr)
        sys.exit(0)
    print("校验通过：配置与剧本段落一致。")


def parse_sections(text):
    names = set()
    for line in text.replace("\r\n", "\n").split("\n"):
        t = line.strip()
        if t.startswith("===") and t.endswith("==="):
            name = t.strip("=").strip()
            if name:
                names.add(name)
    return names


if __name__ == "__main__":
    main()
