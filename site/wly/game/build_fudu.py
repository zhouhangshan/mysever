# -*- coding: utf-8 -*-
import sys
from dochelp import Builder
import content1, content2, content3, content4

sys.stdout.reconfigure(encoding="utf-8")

b = Builder()
b.footer_pagenum()
content1.build(b)
content2.build(b)
content3.build(b)
content4.build(b)

out = "屎记-复读列传（第一季大纲）.docx"
b.save(out)
print("saved", out)
