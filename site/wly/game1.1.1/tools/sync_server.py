# -*- coding: utf-8 -*-
"""
发布前从线上同步排行榜/记录数据（V1.1.1）。

用法：
    python tools/sync_server.py            # 下载并覆盖本地 record.txt（先备份 record.txt.bak）
    python tools/sync_server.py --dry      # 只下载查看，不改本地文件

说明：
  * 优先读取 https://hzou.fucku.top/wly/game/api.php?action=state 返回的 record；
    若 api.php 尚不存在则回退读取 record.txt。
  * 账号与种子在服务器的 accounts_data.php 里，本脚本无法也不应该覆盖它们。
    发布时只上传程序文件与 record.txt，保留线上的 accounts_data.php、A/audio、A/voice_manifest.json。
  * 手动修改过的线上 record.txt 也以此为准。
"""
import sys
import urllib.request
import datetime
import os
import io

BASE = "https://hzou.fucku.top/wly/game/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = os.path.join(ROOT, "record.txt")


def fetch(url, timeout=20):
    req = urllib.request.Request(url + ("&" if "?" in url else "?") + "t=" + str(int(datetime.datetime.now().timestamp())))
    req.add_header("User-Agent", "ShennongGameSync/1.1.1")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8")


def main():
    dry = "--dry" in sys.argv
    text = None
    try:
        import json
        raw = fetch(BASE + "api.php?action=state")
        j = json.loads(raw)
        if j.get("ok") and isinstance(j.get("record"), str):
            text = j["record"]
            print("已从 api.php?action=state 读取全服 record（%d 字符）" % len(text))
    except Exception as e:
        print("api.php 不可用（%s），回退 record.txt" % e)
    if not text:
        try:
            text = fetch(BASE + "record.txt")
            print("已从线上 record.txt 读取（%d 字符）" % len(text))
        except Exception as e:
            print("线上同步失败：", e)
            return 1
    if "[无尽榜]" not in text or "[挑战榜]" not in text:
        print("抓到的内容不像 record.txt，放弃覆盖。")
        return 1
    print("\n---- 线上记录预览 ----")
    print("\n".join(text.splitlines()[:30]))
    if dry:
        print("\n(dry-run，不写入)")
        return 0
    if os.path.isfile(TARGET):
        with io.open(TARGET, "rb") as f:
            old = f.read()
        with io.open(TARGET + ".bak", "wb") as f:
            f.write(old)
    with io.open(TARGET, "w", encoding="utf-8", newline="\n") as f:
        f.write(text if text.endswith("\n") else text + "\n")
    print("\n已写入本地 record.txt（旧文件备份为 record.txt.bak）")
    print("提示：发布时不要把线上 accounts_data.php / A/audio / A/voice_manifest.json 覆盖掉。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
