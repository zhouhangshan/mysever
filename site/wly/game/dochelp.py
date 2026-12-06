# -*- coding: utf-8 -*-
"""Helpers for building the 复读列传 outline docx."""
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement


def _set_eastasia(style_or_run, name):
    rPr = style_or_run.get_or_add_rPr() if hasattr(style_or_run, "get_or_add_rPr") else None


def style_font(style, name, size, bold=False, color=None, italic=False):
    style.font.name = name
    style.font.size = Pt(size)
    style.font.bold = bold
    style.font.italic = italic
    if color is not None:
        style.font.color.rgb = RGBColor(*color)
    rPr = style.element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    for attr in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"):
        rFonts.set(qn(attr), name)


def add_bottom_border(paragraph_or_style_element, color="B7B7B7", sz="6"):
    pPr = paragraph_or_style_element.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), sz)
    bottom.set(qn("w:space"), "6")
    bottom.set(qn("w:color"), color)
    pBdr.append(bottom)
    pPr.append(pBdr)


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)


def cell_margins(table, top=80, bottom=80, left=140, right=140):
    tblPr = table._tbl.tblPr
    mar = OxmlElement("w:tblCellMar")
    for tag, val in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        el = OxmlElement(f"w:{tag}")
        el.set(qn("w:w"), str(val))
        el.set(qn("w:type"), "dxa")
        mar.append(el)
    tblPr.append(mar)


class Builder:
    def __init__(self, tight=False):
        self.tight = tight
        self.body_after = 2 if tight else 3
        self.body_line = 1.42 if tight else 1.55
        self.doc = Document()
        self._setup()

    def _setup(self):
        d = self.doc
        sec = d.sections[0]
        sec.page_width = Cm(21.0)
        sec.page_height = Cm(29.7)
        sec.top_margin = Cm(2.4)
        sec.bottom_margin = Cm(2.2)
        sec.left_margin = Cm(2.8)
        sec.right_margin = Cm(2.8)

        style_font(d.styles["Normal"], "宋体", 10.5)
        pf = d.styles["Normal"].paragraph_format
        pf.line_spacing = self.body_line
        pf.space_before = Pt(0)
        pf.space_after = Pt(self.body_after)

        style_font(d.styles["Title"], "黑体", 26, bold=True, color=(0x1A, 0x1A, 0x1A))
        style_font(d.styles["Heading 1"], "黑体", 16, bold=True, color=(0x1A, 0x1A, 0x1A))
        style_font(d.styles["Heading 2"], "黑体", 12.5, bold=True, color=(0x33, 0x33, 0x33))
        style_font(d.styles["Heading 3"], "黑体", 11, bold=True, color=(0x44, 0x44, 0x44))
        for h, before, after in (("Heading 1", 22, 10), ("Heading 2", 14, 6), ("Heading 3", 10, 4)):
            p = d.styles[h].paragraph_format
            p.space_before = Pt(before)
            p.space_after = Pt(after)
            p.keep_with_next = True

        add_bottom_border(d.styles["Heading 1"].element)

        # 内置 Title 样式自带下边框，去掉，避免标题与副标题之间多一道线
        tpPr = d.styles["Title"].element.get_or_add_pPr()
        for pBdr in tpPr.findall(qn("w:pBdr")):
            tpPr.remove(pBdr)

        for n in ("List Bullet", "List Number"):
            try:
                style_font(d.styles[n], "宋体", 10.5)
            except KeyError:
                pass

    # ---------- blocks ----------
    def title(self, text):
        p = self.doc.add_paragraph(text, style="Title")
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(2)
        return p

    def subtitle(self, text, size=11.5, color=(0x66, 0x66, 0x66), bold=False, space=4):
        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        style_font_r(r, "楷体", size, bold=bold, color=color)
        p.paragraph_format.space_after = Pt(space)
        return p

    def h1(self, text):
        return self.doc.add_heading(text, level=1)

    def h2(self, text):
        return self.doc.add_heading(text, level=2)

    def h3(self, text):
        return self.doc.add_heading(text, level=3)

    def p(self, text, indent=True, size=10.5, color=None, bold=False, space_after=None):
        par = self.doc.add_paragraph()
        r = par.add_run(text)
        r.font.name = "宋体"
        r.font.size = Pt(size)
        r.bold = bold
        if color:
            r.font.color.rgb = RGBColor(*color)
        par.paragraph_format.first_line_indent = Pt(size * 2)
        if not indent:
            par.paragraph_format.first_line_indent = Pt(0)
        par.paragraph_format.line_spacing = self.body_line
        par.paragraph_format.space_after = Pt(
            self.body_after if space_after is None else space_after)
        return par

    def lead(self, text):
        """楷体导语/梗概段。"""
        par = self.doc.add_paragraph()
        r = par.add_run(text)
        style_font_r(r, "楷体", 11, color=(0x22, 0x22, 0x22))
        par.paragraph_format.first_line_indent = Pt(22)
        par.paragraph_format.line_spacing = 1.5
        par.paragraph_format.space_before = Pt(4)
        par.paragraph_format.space_after = Pt(6)
        return par

    def dialogue(self, lines, size=10.5):
        for line in lines:
            par = self.doc.add_paragraph()
            r = par.add_run(line)
            r.font.name = "宋体"
            r.font.size = Pt(size)
            par.paragraph_format.left_indent = Pt(24)
            par.paragraph_format.first_line_indent = Pt(0)
            par.paragraph_format.space_after = Pt(1)
            par.paragraph_format.line_spacing = 1.35

    def bullet(self, text, size=10.5):
        par = self.doc.add_paragraph(style="List Bullet")
        r = par.add_run(text)
        r.font.name = "宋体"
        r.font.size = Pt(size)
        par.paragraph_format.left_indent = Pt(24)
        par.paragraph_format.first_line_indent = Pt(0)
        par.paragraph_format.space_after = Pt(1)
        par.paragraph_format.line_spacing = 1.4
        return par

    def num(self, text, size=10.5):
        par = self.doc.add_paragraph(style="List Number")
        r = par.add_run(text)
        r.font.name = "宋体"
        r.font.size = Pt(size)
        par.paragraph_format.left_indent = Pt(24)
        par.paragraph_format.first_line_indent = Pt(0)
        par.paragraph_format.space_after = Pt(1)
        par.paragraph_format.line_spacing = 1.4
        return par

    def card(self, lines, fill="F2F2F2", title=None, size=9.5):
        """单格表格卡片：清单/账单/信息条。"""
        table = self.doc.add_table(rows=1, cols=1)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = True
        row = table.rows[0]
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
        cell = table.cell(0, 0)
        shade(cell, fill)
        cell_margins(table)
        first = True
        if title:
            par = cell.paragraphs[0]
            r = par.add_run(title)
            style_font_r(r, "黑体", size + 0.5, bold=True)
            par.paragraph_format.space_after = Pt(3)
            first = False
        for line in lines:
            if first:
                par = cell.paragraphs[0]
                first = False
            else:
                par = cell.add_paragraph()
            r = par.add_run(line)
            style_font_r(r, "楷体", size)
            par.paragraph_format.space_after = Pt(0)
            par.paragraph_format.line_spacing = 1.3
        # spacing after table
        sp = self.doc.add_paragraph()
        sp.paragraph_format.space_after = Pt(2)
        for r in sp.runs:
            r.font.size = Pt(2)
        return table

    def table(self, header, rows, widths=None, fill="E7E6E6", size=9.5):
        table = self.doc.add_table(rows=1, cols=len(header))
        table.style = "Table Grid"
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell_margins(table, top=60, bottom=60, left=100, right=100)
        hdr = table.rows[0].cells
        for i, h in enumerate(header):
            shade(hdr[i], fill)
            par = hdr[i].paragraphs[0]
            r = par.add_run(h)
            style_font_r(r, "黑体", size, bold=True)
            par.paragraph_format.space_after = Pt(0)
            par.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for row in rows:
            cells = table.add_row().cells
            for i, val in enumerate(row):
                par = cells[i].paragraphs[0]
                r = par.add_run(val)
                style_font_r(r, "宋体", size)
                par.paragraph_format.space_after = Pt(0)
                par.paragraph_format.line_spacing = 1.25
        if widths:
            total = float(sum(widths))
            scale = 15.2 / total
            widths = [w * scale for w in widths]
            table.autofit = False
            tblPr = table._tbl.tblPr
            layout = OxmlElement("w:tblLayout")
            layout.set(qn("w:type"), "fixed")
            tblPr.append(layout)
            for row in table.rows:
                for i, w in enumerate(widths):
                    row.cells[i].width = Cm(w)
        # 行不跨页；首行作表头重复
        for row in table.rows:
            trPr = row._tr.get_or_add_trPr()
            trPr.append(OxmlElement("w:cantSplit"))
        trPr = table.rows[0]._tr.get_or_add_trPr()
        trPr.append(OxmlElement("w:tblHeader"))
        sp = self.doc.add_paragraph()
        sp.paragraph_format.space_after = Pt(2)
        return table

    def quote(self, text, size=10):
        par = self.doc.add_paragraph()
        r = par.add_run(text)
        style_font_r(r, "楷体", size, color=(0x55, 0x55, 0x55))
        par.paragraph_format.left_indent = Pt(28)
        par.paragraph_format.right_indent = Pt(14)
        par.paragraph_format.first_line_indent = Pt(0)
        par.paragraph_format.space_before = Pt(2)
        par.paragraph_format.space_after = Pt(6)
        return par

    def rule(self):
        par = self.doc.add_paragraph()
        add_bottom_border(par._p, color="D9D9D9", sz="6")
        par.paragraph_format.space_after = Pt(6)
        return par

    def page_break(self):
        self.doc.add_page_break()

    def footer_pagenum(self):
        sec = self.doc.sections[0]
        p = sec.footer.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r0 = p.add_run("· ")
        style_font_r(r0, "宋体", 9, color=(0x99, 0x99, 0x99))
        fld = OxmlElement("w:fldSimple")
        fld.set(qn("w:instr"), "PAGE")
        r = OxmlElement("w:r")
        t = OxmlElement("w:t")
        t.text = "1"
        r.append(t)
        fld.append(r)
        p._p.append(fld)
        r1 = p.add_run(" ·")
        style_font_r(r1, "宋体", 9, color=(0x99, 0x99, 0x99))

    def save(self, path):
        self.doc.save(path)


def style_font_r(run, name, size, bold=False, color=None):
    run.font.name = name
    run.font.size = Pt(size)
    run.bold = bold
    if color:
        run.font.color.rgb = RGBColor(*color)
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    for attr in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"):
        rFonts.set(qn(attr), name)
