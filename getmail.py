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
# 同时监听多个邮箱（同一个 QQ 邮箱授权码）；邮件混合处理，不区分来源
ACCOUNTS = [
    "1945581557@qq.com",
    "zhouhangshan@foxmail.com",
]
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
class Account:
    """单个邮箱账号的连接与会话状态。"""

    def __init__(self, email):
        self.email = email
        self.conn = None
        self.validity = ""
        self.count = 0

    def connect(self):
        ctx = ssl.create_default_context()
        conn = imaplib.IMAP4_SSL(IMAP_HOST, IMAP_PORT, ssl_context=ctx, timeout=60)
        conn.login(self.email, AUTH_CODE)
        typ, data = conn.select(MAILBOX, readonly=True)
        if typ != "OK":
            raise RuntimeError(f"选择邮箱 {MAILBOX} 失败: {data}")
        typ, v = conn.response("UIDVALIDITY")
        self.validity = v[0].decode() if v and v[0] else ""
        self.count = int((data[0] or b"0").decode())
        self.conn = conn
        return self

    @property
    def state_key(self):
        return f"{self.email}|{self.validity}"

    def close(self):
        try:
            if self.conn is not None:
                self.conn.logout()
        except Exception:
            pass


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


def list_recent(acct, days):
    """返回该账号最近 N 天的邮件（按时间倒序）。"""
    since = datetime.now() - timedelta(days=days)
    uids = uid_search_since(acct.conn, since)
    mails = fetch_mails(acct.conn, uids)
    cutoff = since
    precise = []
    for m in mails:
        try:
            dt = datetime.strptime(m["date"], "%Y-%m-%d %H:%M:%S")
            if dt >= cutoff:
                precise.append(m)
        except Exception:
            precise.append(m)
    precise.sort(key=lambda x: x["date"], reverse=True)
    return precise


def init_baseline(acct, state):
    """首次见到该账号时，把当前最新 UID 记为已读基线。"""
    if acct.state_key in state:
        return
    typ, data = acct.conn.uid("SEARCH", None, "ALL")
    all_uids = data[0].split() if typ == "OK" and data and data[0] else []
    last_uid = max((int(u) for u in all_uids if u.isdigit()), default=0)
    state[acct.state_key] = last_uid
    save_state(state)


def poll_new(acct, state):
    """检查该账号是否有更新的邮件，返回新邮件列表（按 UID 升序）。"""
    last_uid = int(state.get(acct.state_key, 0))
    typ, data = acct.conn.uid("SEARCH", None, "UID", f"{last_uid + 1}:*")
    new_uids = []
    if typ == "OK" and data and data[0]:
        for u in data[0].split():
            if u.isdigit() and int(u) > last_uid:
                new_uids.append(u)
    if not new_uids:
        return []
    mails = fetch_mails(acct.conn, new_uids)
    state[acct.state_key] = max(int(u) for u in new_uids)
    save_state(state)
    return mails


def watch(accounts, state, interval):
    """多账号实时监听：每轮轮询所有账号，合并去重后统一打印。"""
    log(f"开始实时监听 {len(accounts)} 个邮箱（每 {interval} 秒检查一次），"
        f"收到新邮件将打印内容。按 Ctrl+C 退出。")
    while True:
        new_mails = []
        seen = set()
        for acct in accounts:
            try:
                for m in poll_new(acct, state):
                    # QQ 与 Foxmail 可能同步同一封邮件，按 UID 去重
                    if m["uid"] not in seen:
                        seen.add(m["uid"])
                        new_mails.append(m)
            except (imaplib.IMAP4.abort, OSError, ssl.SSLError) as e:
                log(f"{acct.email} 连接异常: {e}，尝试重连…")
                acct.close()
                try:
                    acct.connect()
                except Exception as e2:
                    log(f"{acct.email} 重连失败: {e2}")
        new_mails.sort(key=lambda x: x["date"])
        for idx, m in enumerate(new_mails, 1):
            print()
            log(f"收到新邮件（{idx}/{len(new_mails)}）")
            print_mail(idx, m, prefix="新邮件 ")
        time.sleep(interval)


def main():
    ap = argparse.ArgumentParser(description="读取 QQ 邮箱最近邮件并实时监听新邮件")
    ap.add_argument("--days", type=int, default=1, help="列出最近 N 天邮件，默认 1")
    ap.add_argument("--interval", type=int, default=10, help="监听轮询间隔秒数，默认 10")
    ap.add_argument("--init", "--no-watch", dest="init", action="store_true",
                    help="只列出最近邮件，不进入实时监听")
    args = ap.parse_args()

    signal.signal(signal.SIGINT, lambda *a: (print("\n已停止监听。"), sys.exit(0)))

    if not ACCOUNTS:
        log("未配置邮箱账号（ACCOUNTS 为空）")
        return 1

    state = load_state()
    accounts = []
    for email in ACCOUNTS:
        acct = Account(email)
        try:
            acct.connect()
        except imaplib.IMAP4.error as e:
            log(f"{email} 登录失败: {e}（请检查 IMAP 是否已开启、授权码是否有效）")
            continue
        except Exception as e:
            log(f"{email} 连接 imap.qq.com 失败: {e}")
            continue
        log(f"登录成功: {email}，收件箱共 {acct.count} 封邮件")
        accounts.append(acct)

    if not accounts:
        log("没有可用账号，退出。")
        return 1

    # 最近 N 天邮件：各账号结果合并，按时间倒序统一编号
    all_recent = []
    for acct in accounts:
        try:
            all_recent.extend(list_recent(acct, args.days))
        except (imaplib.IMAP4.abort, OSError, ssl.SSLError) as e:
            log(f"{acct.email} 拉取最近邮件失败: {e}")
    all_recent.sort(key=lambda x: x["date"], reverse=True)
    log(f"符合最近 {args.days} 天的邮件共 {len(all_recent)} 封")
    for i, m in enumerate(all_recent, 1):
        print_mail(i, m)

    if args.init:
        for acct in accounts:
            acct.close()
        return 0

    for acct in accounts:
        init_baseline(acct, state)

    try:
        watch(accounts, state, args.interval)
    finally:
        for acct in accounts:
            acct.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
