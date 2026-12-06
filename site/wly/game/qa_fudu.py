import re, sys
from docx import Document
sys.stdout.reconfigure(encoding="utf-8")

d = Document("屎记-复读列传（第一季大纲）.docx")
texts = [p.text for p in d.paragraphs]
for t in d.tables:
    for row in t.rows:
        for c in row.cells:
            for p in c.paragraphs:
                texts.append(p.text)

all_text = "\n".join(texts)
issues = []
for pat, name in [
    (r"None", "None"),
    (r"\{|\}", "brace"),
    (r"【】", "empty brackets"),
    (r"。。", "double period"),
    (r"，，", "double comma"),
    (r"、、", "double dun"),
    (r"！！！", "triple excl"),
    (r"\?\?", "double question"),
    (r"  +", "double space"),
]:
    for m in re.finditer(pat, all_text):
        issues.append((name, all_text[max(0, m.start()-20):m.end()+20].replace("\n", "⏎")))

print("issues:", len(issues))
for n, c in issues[:40]:
    print(f"[{n}] ...{c}...")

# 检查是否漏掉关键词
for kw in ["6:30——6:40", "雷打不动", "10800", "一万亩", "1 mol", "疯狂野猪王", "胜哥牛B", "你个乐子",
           "宇宙监狱", "八千亿艘", "宇宙热寂", "25 小时", "亦亦乐乎", "不要半夜跳街舞",
           "考试水分大", "教学事故", "希沃", "罗洋"]:
    print(kw, "OK" if kw in all_text else "MISSING")
