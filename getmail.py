#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
QQ 邮箱信息读取工具（仅依赖 Python 标准库）

用法：
    python3 getmail.py              # 列出最近 1 天邮件 + 实时监听新邮件
    python3 getmail.py --init       # 只列出最近 1 天邮件后退出
    python3 getmail.py --days 3     # 列出最近 3 天邮件
    python3 getmail.py --no-watch   # 同 --init
    python3 getmail.py --interval 15  # 监听轮询间隔（秒）

说明：
    首次运行会在脚本同目录生成 .getmail_state.json，记录上次已读的 UID，
    之后重启监听不会把旧邮件重复打印。删除该文件即可从"当前最新"重新开始。
"""

import argparse
import json
import os
import re
import signal
import ssl
import sys
import time
from datetime import datetime, timedelta, timezone
from email import policy
from email.header import decode_header, make_header
from email.parser import BytesParser
from email.utils import parsedate_to_datetime, parseaddr

import imaplib

# ---------------- 配置 ----------------
EMAIL = "1945581557@qq.com"
AUTH_CODE = "eoledzltruencbaj"
IMAP_HOST = "imap.qq.com"
IMAP_PORT = 993
MAILBOX = "INBOX"

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
STATE_FILE = os.path.join(SCRIPT_DIR, ".getmail_state.json")

FETCH_BATCH = 50          # 每次 FETCH 的邮件数量
MAX_BODY_CHARS = 2000     # 控制台正文截断长度
# --------------------------------------


def now_str():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def log(msg):
    print(f"[{now_str()}] {msg}", flush=True)


def decode_mime(value):
    if value is None:
        return ""
    try:
        return str(make_header(decode_header(value)))
    except Exception:
        return str(value)


def clean_text(text):
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def html_to_text(html):
    html = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", html)
    html = re.sub(r"(?i)<br\s*/?>", "\n", html)
    html = re.sub(r"(?i)</(p|div|tr|li|h[1-6])>", "\n", html)
    html = re.sub(r"<[^>]+>", " ", html)
    html = re.sub(r"&nbsp;", " ", html)
    html = re.sub(r"&lt;", "<", html)
    html = re.sub(r"&gt;", ">", html)
    html = re.sub(r"&amp;", "&", html)
    html = re.sub(r"&quot;", '"', html)
    html = re.sub(r"[ \t]{2,}", " ", html)
    return clean_text(html)


def extract_body(msg):
    """返回纯文本正文；无纯文本时从 HTML 提取。"""
    plain_parts, html_parts, attachments = [], [], []
    for part in msg.walk():
        ctype = part.get_content_type()
        disp = (part.get("Content-Disposition") or "").lower()
        filename = part.get_filename()
        if "attachment" in disp or filename:
            attachments.append(decode_mime(filename) or ctype)
            continue
        if ctype == "text/plain":
            try:
                plain_parts.append(part.get_content())
            except Exception:
                pass
        elif ctype == "text/html":
            try:
                html_parts.append(part.get_content())
            except Exception:
                pass
    if plain_parts:
        body = clean_text("\n".join(plain_parts))
    elif html_parts:
        body = html_to_text("\n".join(html_parts))
    else:
        body = clean_text(msg.get_payload() if isinstance(msg.get_payload(), str) else "")
    return body, attachments


def parse_mail(uid, raw_bytes):
    msg = BytesParser(policy=policy.default).parsebytes(raw_bytes)

    subject = decode_mime(msg.get("Subject")) or "(无主题)"
    from_name, from_addr = parseaddr(decode_mime(msg.get("From")))
    sender = f"{from_name} <{from_addr}>" if from_name else (from_addr or "(未知发件人)")
    to_addr = decode_mime(msg.get("To")) or ""
    date_hdr = msg.get("Date")
    try:
        dt = parsedate_to_datetime(date_hdr).astimezone() if date_hdr else None
        date_str = dt.strftime("%Y-%m-%d %H:%M:%S") if dt else "(无日期)"
    except Exception:
        date_str = date_hdr or "(日期解析失败)"

    body, attachments = extract_body(msg)
    truncated = len(body) > MAX_BODY_CHARS
    if truncated:
        body = body[:MAX_BODY_CHARS] + f"\n...（正文已截断，共 {len(body)} 字符）"

    return {
        "uid": str(uid),
        "subject": subject,
        "from": sender,
        "to": to_addr,
        "date": date_str,
        "body": body or "(无正文内容)",
        "truncated": truncated,
        "attachments": attachments,
    }


def print_mail(index, mail, prefix=""):
    print("=" * 70)
    print(f"{prefix}#{index}  UID: {mail['uid']}")
    print(f"时间: {mail['date']}")
    print(f"发件: {mail['from']}")
    if mail["to"]:
        print(f"收件: {mail['to']}")
    print(f"主题: {mail['subject']}")
    if mail["attachments"]:
        print(f"附件({len(mail['attachments'])}): {', '.join(mail['attachments'])}")
    print("-" * 70)
    print(mail["body"])
    print("=" * 70, flush=True)


# ---------------- 状态文件 ----------------
def load_state():
    if not os.path.exists(STATE_FILE):
        return {}
    try:
        with open(STATE_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def save_state(state):
    tmp = STATE_FILE + ".tmp"
    try:
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(state, f, ensure_ascii=False, indent=2)
        os.replace(tmp, STATE_FILE)
    except Exception as e:
        log(f"保存状态文件失败: {e}")


# ---------------- IMAP ----------------
def connect():
    ctx = ssl.create_default_context()
    conn = imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT, ssl_context=ctx, timeout=60)
    conn.login(EMAIL, AUTH_CODE)
    typ, data = conn.select(MAILBOX, readonly=True)
    if typ != "OK":
        raise RuntimeError(f"选择邮箱 {MAILBOX} 失败: {data}")
    typ, data = conn.response("UIDVALIDITY")
    validity = data[0].decode() if data and data[0] else ""
    count = int(data_count(conn))
    return conn, validity, count


def data_count(conn):
    typ, data = conn.select(MAILBOX, readonly=True)
    return (data[0] or b"0").decode()


def uid_search_since(conn, since_date):
    typ, data = conn.uid("SEARCH", None, "SINCE", since_date.strftime("%d-%b-%Y"))
    if typ != "OK" or not data or not data[0]:
        return []
    return data[0].split()


def fetch_mails(conn, uids):
    """按 UID 批量抓取并解析，按 UID 升序返回。"""
    results = []
    for i in range(0, len(uids), FETCH_BATCH):
        batch = uids[i:i + FETCH_BATCH]
        uid_set = b",".join(batch).decode()
        typ, data = conn.uid("FETCH", uid_set, "(UID BODY.PEEK[])")
        if typ != "OK":
            continue
        for item in data:
            if isinstance(item, tuple) and len(item) == 2:
                m = re.match(rb"(\d+)\s+\(UID\s+(\d+)", item[0])
                uid = m.group(2) if m else b"?"
                try:
                    results.append(parse_mail(uid.decode(), item[1]))
                except Exception as e:
                    log(f"解析邮件 UID={uid} 失败: {e}")
    results.sort(key=lambda x: int(x["uid"]) if x["uid"].isdigit() else 0)
    return results


def list_recent(conn, days):
    since = datetime.now() - timedelta(days=days)
    uids = uid_search_since(conn, since)
    log(f"最近 {days} 天共 {len(uids)} 封邮件（IMAP SINCE {since.strftime('%Y-%m-%d')}）")
    mails = fetch_mails(conn, uids)
    # 精确过滤：IMAP SINCE 只精确到日期
    cutoff = since
    precise = []
    for m in mails:
        try:
            dt = datetime.strptime(m["date"], "%Y-%m-%d %H:%M:%S")
            if dt >= cutoff:
                precise.append(m)
        except Exception:
            precise.append(m)
    return precise


def watch(conn, state, validity, interval):
    """实时监听：轮询 UID SEARCH UNSEEN 与最新 UID。"""
    key = f"{EMAIL}|{validity}"
    last_uid = int(state.get(key, 0))
    if last_uid == 0:
        typ, data = conn.uid("SEARCH", None, "ALL")
        all_uids = data[0].split() if typ == "OK" and data and data[0] else []
        last_uid = int(all_uids[-1]) if all_uids else 0
        state[key] = last_uid
        save_state(state)

    log(f"开始实时监听（每 {interval} 秒检查一次），收到新邮件将打印内容。按 Ctrl+C 退出。")
    failures = 0
    while True:
        try:
            typ, data = conn.uid("SEARCH", None, "UID", f"{last_uid + 1}:*")
            new_uids = []
            if typ == "OK" and data and data[0]:
                for u in data[0].split():
                    if u.isdigit() and int(u) > last_uid:
                        new_uids.append(u)
            # UID SEARCH n:* 在无新邮件时可能返回最后一封，过滤掉即可
            if new_uids:
                mails = fetch_mails(conn, new_uids)
                for idx, m in enumerate(mails, 1):
                    print()
                    log(f"收到新邮件（{idx}/{len(mails)}）")
                    print_mail(idx, m, prefix="新邮件 ")
                last_uid = max(int(u) for u in new_uids)
                state[key] = last_uid
                save_state(state)
            # 保持连接活跃
            conn.noop()
            failures = 0
        except (imaplib.IMAP4.abort, OSError, ssl.SSLError) as e:
            failures += 1
            log(f"连接异常({failures}): {e}，5 秒后重连…")
            time.sleep(5)
            try:
                conn, validity, _ = connect()
                key = f"{EMAIL}|{validity}"
                last_uid = int(state.get(key, last_uid))
            except Exception as e2:
                log(f"重连失败: {e2}")
                time.sleep(max(interval, 10))
        time.sleep(interval)


def main():
    ap = argparse.ArgumentParser(description="读取 QQ 邮箱最近邮件并实时监听新邮件")
    ap.add_argument("--days", type=int, default=1, help="列出最近 N 天邮件，默认 1")
    ap.add_argument("--interval", type=int, default=10, help="监听轮询间隔秒数，默认 10")
    ap.add_argument("--init", "--no-watch", dest="init", action="store_true",
                    help="只列出最近邮件，不进入实时监听")
    args = ap.parse_args()

    signal.signal(signal.SIGINT, lambda *a: (print("\n已停止监听。"), sys.exit(0)))

    state = load_state()
    try:
        conn, validity, count = connect()
    except imaplib.IMAP4.error as e:
        log(f"登录失败: {e}（请检查是否已在 QQ 邮箱设置中开启 IMAP 服务，授权码是否有效）")
        return 1
    except Exception as e:
        log(f"连接 imap.qq.com 失败: {e}")
        return 1

    log(f"登录成功: {EMAIL}，收件箱共 {count} 封邮件")

    mails = list_recent(conn, args.days)
    log(f"符合最近 {args.days} 天的邮件: {len(mails)} 封")
    for i, m in enumerate(mails, 1):
        print_mail(i, m)

    if args.init:
        conn.logout()
        return 0

    try:
        watch(conn, state, validity, args.interval)
    finally:
        try:
            conn.logout()
        except Exception:
            pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
