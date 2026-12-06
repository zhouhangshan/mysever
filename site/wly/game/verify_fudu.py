import sys
from docx import Document
sys.stdout.reconfigure(encoding="utf-8")

d = Document("屎记-复读列传（第一季大纲）.docx")
chars = 0
h1 = []
h2 = []
for p in d.paragraphs:
    chars += len(p.text)
    if p.style.name == "Heading 1":
        h1.append(p.text)
    elif p.style.name == "Heading 2":
        h2.append(p.text)
tbl_chars = 0
for t in d.tables:
    for row in t.rows:
        for c in row.cells:
            tbl_chars += len(c.text)
print("paragraphs:", len(d.paragraphs), "tables:", len(d.tables))
print("body chars:", chars, "table chars:", tbl_chars, "total:", chars + tbl_chars)
print("\n=== H1 ===")
for x in h1:
    print(" ", x)
print("\n=== H2 count:", len(h2))
for x in h2:
    print("   -", x)
