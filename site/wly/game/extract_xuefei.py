import sys, os
from docx import Document

sys.stdout.reconfigure(encoding='utf-8')

base = r"C:\Users\86183\WPSDrive\1577973858\WPS云盘\屎记"
for f in ["屎记学费列传1.docx", "屎记学费列传2.docx"]:
    out = os.path.splitext(f)[0] + ".txt"
    p = os.path.join(base, f)
    d = Document(p)
    lines = []
    for para in d.paragraphs:
        t = para.text.strip()
        if t:
            lines.append(t)
    for ti, tbl in enumerate(d.tables):
        lines.append(f"--- TABLE {ti+1} ---")
        for row in tbl.rows:
            cells = [c.text.strip().replace("\n", " / ") for c in row.cells]
            lines.append(" | ".join(cells))
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))
    print(f, "->", out, len(lines), "blocks,", sum(len(x) for x in lines), "chars")
