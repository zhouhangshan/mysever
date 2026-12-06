import sys, os
from docx import Document

sys.stdout.reconfigure(encoding='utf-8')

base = r"C:\Users\86183\WPSDrive\1577973858\WPS云盘\屎记"
f = "屎记-黄车列传.docx"
p = os.path.join(base, f)
print("FILE:", f)
d = Document(p)
for para in d.paragraphs:
    t = para.text.strip()
    if t:
        print(t)
for ti, tbl in enumerate(d.tables):
    print(f"--- TABLE {ti+1} ---")
    for row in tbl.rows:
        cells = [c.text.strip().replace("\n", " / ") for c in row.cells]
        print(" | ".join(cells))
