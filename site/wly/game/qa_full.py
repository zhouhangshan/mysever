import sys, re
from docx import Document
sys.stdout.reconfigure(encoding="utf-8")

path = "屎记-复读列传（第一季）.docx"
d = Document(path)
texts = [p.text for p in d.paragraphs]
for t in d.tables:
    for row in t.rows:
        for c in row.cells:
            for p in c.paragraphs:
                texts.append(p.text)
all_text = "\n".join(texts)

print("total chars:", len(all_text))
print("paras:", len(d.paragraphs))

checks = [
    "201", "20 楼第 1 间", "十张上下铺", "六个活人", "强哥", "公元前 221 年", "比瓷砖都厚",
    "闪光弹", "C4", "不要半夜跳街舞", "霍华", "火华", "自由王国", "黄金马桶", "破损圣杯",
    "亦亦乐乎", "沾水", "孵化", "6:30——6:40", "雷打不动", "10800", "王大相对论", "水分大",
    "教学事故", "电击", "希沃", "猪仔派对", "疯狂野猪王", "嘉豪", "扣分", "一千公里",
    "绿豆", "你个乐子", "coke", "胜喵", "胜哥牛B", "1 mol", "物化生", "杰合鸟",
    "一百亿名", "十个银河系", "宇宙监狱", "古戈尔", "清官", "宇宙热寂", "宇宙反贪局",
    "八千亿艘", "25 小时", "下期预告", "逐鹿班", "限制之王", "圣杯战争", "第三季",
]
missing = [c for c in checks if c not in all_text]
print("missing:", missing if missing else "none")

# 结构
for p in d.paragraphs:
    if p.style.name == "Heading 1":
        print(" H1:", p.text)
