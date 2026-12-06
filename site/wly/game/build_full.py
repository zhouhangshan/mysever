# -*- coding: utf-8 -*-
import sys
from dochelp import Builder
import text1, text2, text3, text4

sys.stdout.reconfigure(encoding="utf-8")

b = Builder(tight=True)
b.footer_pagenum()

b.title("屎记·复读列传")
b.subtitle("第 一 季", size=15, color=(0x33, 0x33, 0x33), bold=True, space=6)
b.subtitle("二十个床位，六个活人，一万亩后山，五分钟", size=11, color=(0x77, 0x77, 0x77), space=16)

b.lead("五个被大学退学的抽象生物，复读进福水中学，在二十个床位、一万零八百亩后山和一台比秦始皇还老的空调之间，试图证明自己除了会亏钱，还会考试。")
b.p("——结果他们证明了两件事：他们确实还会考试；以及，福中比他们更抽象。", indent=True)

b.h2("本季人物")
b.table(
    ["人物", "身份", "一句话"],
    [
        ["泰阁", "226 班劳动委员、201 寝室长（自封）", "唯一的正常人，负责算账和收拾烂摊子"],
        ["封蓝", "201 宿舍“财务”、宇宙首富、自称清官", "全国第一大贪官，四次元口袋持有者"],
        ["黄车", "226 班嘉豪代表", "天下第一剑，冰红茶终身会员，右手常年骨折"],
        ["乌珠", "226 班数学课代表", "闭眼是天才，睡着是莽夫"],
        ["神农", "226 班生物课代表", "水稻之神（自称），实际产量零"],
        ["霍华", "226 班班长、201 宿舍第六人", "王大的鹰犬，自由王国的国王，火华的同位体"],
        ["王大", "226 班班主任、数学老师", "王打／王封的同位体，永远有理"],
        ["杰合鸟", "226 班同学", "宇宙第一绿豆生产大户，嘴臭"],
        ["胜喵", "226 班同学", "coke 信徒，健忘，会蒸汽，超光速后嗜睡三十小时"],
        ["郝严", "宿管教官", "人形扣分器"],
    ],
    widths=[1.9, 6.4, 7.4])

b.p("本故事纯属虚构。如有雷同，说明你们学校也这样。")

b.page_break()

text1.build(b)
b.page_break()
text2.build(b)
b.page_break()
text3.build(b)
b.page_break()
text4.build(b)

out = "屎记-复读列传（第一季）.docx"
b.save(out)
print("saved", out)
