import sys, io, os
from docx import Document
from docx.shared import Pt

sys.stdout.reconfigure(encoding='utf-8')

base = r"C:\Users\86183\WPSDrive\1577973858\WPS云盘\屎记"
files = [
    "人设补充集（男性角色）.docx",
    "屎记-人物设定总结.docx",
]
for f in files:
    p = os.path.join(base, f)
    print("="*80)
    print("FILE:", f)
    print("="*80)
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
