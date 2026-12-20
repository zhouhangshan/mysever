/* =========================================================================
 * 神农大战绿豆 · 角色（对话立绘 / 图鉴人物）
 * ========================================================================= */
(function (SG) {
  'use strict';

  const C = {
    taige: {
      name: '泰阁', title: '226 班劳动委员 · 201 寝室长（自封）',
      img: 'assets/img/taige.jpg', color: '#4a90d9', side: 'left',
      quote: '这个要赔多少钱？',
      desc: '唯一的正常人。算账役、吐槽役、收拾烂摊子的那个人。别人打架他算赔偿，别人睡觉他算电费。',
      proc: { skin: '#e8b98d', hair: '#2f2a26', style: 'short', cloth: '#2e4f7a', accent: '#f0c040' },
    },
    shennong: {
      name: '神农', title: '水稻之神（自称）· 生物课代表',
      img: 'assets/img/shennong.jpg', color: '#5fa832', side: 'left',
      quote: '我要种水稻！',
      desc: '水稻、烤鸡、KFC、地契，四者得一可以卖命。他能在任何地方种水稻，包括厕所和后山坟头。',
      proc: { skin: '#d9a06a', hair: '#6b4a2a', style: 'wild', cloth: '#4e7d2c', accent: '#d9f07a' },
    },
    wuzhu: {
      name: '乌珠', title: '珠战军大帅 · 数学课代表',
      img: 'assets/img/wuzhu.jpg', color: '#5b6fd8', side: 'right',
      quote: 'zzzzzz',
      desc: '醒着是数学天才，睡着是物理拆迁。闭着眼也能考第一，王大查了三次，确认不是作弊。',
      proc: { skin: '#c98f5e', hair: '#2b3a63', style: 'wild', cloth: '#33436e', accent: '#9fb4ff' },
    },
    huangche: {
      name: '黄车', title: '天下第一剑（自封）· 嘉豪代表',
      img: 'assets/img/huangche.jpg', color: '#e0a33a', side: 'right',
      quote: '我 chua！',
      desc: '右手第 47 次骨折，冰红茶终身会员，嘴上永远 10:0。输不起，但说话算话。',
      proc: { skin: '#d9a06a', hair: '#c96a3a', style: 'spiky', cloth: '#f0d9a0', accent: '#c0392b' },
    },
    fenglan: {
      name: '封蓝', title: '肆泠肆军师 · 全国第一大贪官',
      img: null, color: '#3fae8f', side: 'left',
      quote: '这都是人民的资产。',
      desc: '四次元口袋里装着一头活野猪、二十八份伪造文件和一箱胰岛素。遇到巨额公款会肚子疼。',
      proc: { skin: '#e8b98d', hair: '#1f1e1c', style: 'slick', cloth: '#2e6b5a', accent: '#c9a227', accessory: 'chain' },
    },
    huohua: {
      name: '霍华', title: '226 班班长 · 自由王国国王',
      img: null, color: '#c9a227', side: 'right',
      quote: '豪！',
      desc: '王大的鹰犬，但为了放假敢造反。黄金马桶、破损圣杯、究极糖之气蛹、自由王国领域，四件套齐全。',
      proc: { skin: '#f0c19a', hair: '#141414', style: 'short', cloth: '#f2e2b0', accent: '#ffd166', accessory: 'crown' },
    },
    wangda: {
      name: '王大', title: '226 班班主任 · 数学老师',
      img: null, color: '#6b6b6b', side: 'right',
      quote: '你们不行。',
      desc: '王打／王封的同位体。无论 226 班考好考坏，结论永远指向“你们不行”。王大不需要弧光，王大是圆的。',
      proc: { skin: '#d8a97e', hair: '#3a3a3a', style: 'slick', cloth: '#3b3b46', accent: '#8a8a99', accessory: 'glasses' },
    },
    jieheniao: {
      name: '杰合鸟', title: '宇宙第一绿豆生产大户',
      img: null, color: '#6fae3f', side: 'right',
      quote: '你个乐子！',
      desc: '身价够买下十个银河系。他种绿豆种出了十个银河系，然后拿着账本来找福中要债。',
      proc: { skin: '#9fd06a', hair: '#3f7a24', style: 'bean', cloth: '#3c6b22', accent: '#ffd166', accessory: 'monocle' },
    },
    shengmiao: {
      name: '胜喵', title: '226 班同学 · coke 信徒',
      img: null, color: '#d94f4f', side: 'left',
      quote: '是胜喵！！！',
      desc: '记不住人名。第一次见到他的人会不由自主喊“胜哥牛B！”。体内热量极高，会喷蒸汽。',
      proc: { skin: '#f3d3b0', hair: '#c0392b', style: 'cat', cloth: '#c0392b', accent: '#e74c3c', accessory: 'coke' },
    },
    haoyan: {
      name: '郝严', title: '宿管教官 · 人形扣分器',
      img: null, color: '#7a7a7a', side: 'right',
      quote: '跑不完就加跑。',
      desc: '扣分理由能写三页，且每条都有出处。“被子不是豆腐块，是豆腐脑。扣十分。”',
      proc: { skin: '#c98f5e', hair: '#1c1c1c', style: 'buzz', cloth: '#4a4a3a', accent: '#9c9c7c', accessory: 'whistle' },
    },
    doushao: {
      name: '抖勺张', title: '食堂打饭阿姨',
      img: null, color: '#c9a66b', side: 'left',
      quote: '孩子，多吃点。',
      desc: '手一抖，半勺没了。但从不承认。她掌管着福中三块五的全套餐。',
      proc: { skin: '#e8c19a', hair: '#5a4a3a', style: 'bun', cloth: '#f2ede0', accent: '#8fbf8f', accessory: 'ladle' },
    },
    doctor: {
      name: '绿豆博士', title: '王大基金的终极作品 · 最终 Boss',
      img: null, color: '#4f8f2c', side: 'right',
      quote: '结论：你们不行。',
      desc: '用历届复读生的执念、绿豆、试卷和一根避雷针长成。它的论文实验对象是 226 班全体，对照组是历届复读生。',
      proc: { skin: '#a8d97a', hair: '#f4f4f4', style: 'wild', cloth: '#eef4ee', accent: '#8aa88a', accessory: 'glasses', expression: 'grin' },
    },
    narrator: {
      name: '旁白', title: '', img: null, color: '#888', side: 'none', quote: '', desc: '',
      proc: null,
    },
  };

  const ALIAS = {
    '泰阁': 'taige', '泰哥': 'taige', '泰': 'taige',
    '神农': 'shennong', '老农': 'shennong', '农神': 'shennong', '神农氏': 'shennong',
    '乌珠': 'wuzhu', '珠帅': 'wuzhu', '珠': 'wuzhu',
    '黄车': 'huangche', '车哥': 'huangche', '黄': 'huangche',
    '封蓝': 'fenglan', '蓝哥': 'fenglan', '封': 'fenglan',
    '霍华': 'huohua', '火华': 'huohua', '班长': 'huohua', '霍': 'huohua',
    '王大': 'wangda', '王老师': 'wangda', '班主任': 'wangda', '王': 'wangda',
    '杰合鸟': 'jieheniao', '合鸟': 'jieheniao', '杰合': 'jieheniao',
    '胜喵': 'shengmiao', '胜哥': 'shengmiao', '胜喵喵': 'shengmiao',
    '郝严': 'haoyan', '教官': 'haoyan', '郝': 'haoyan',
    '抖勺张': 'doushao', '张阿姨': 'doushao', '阿姨': 'doushao',
    '绿豆博士': 'doctor', '博士': 'doctor',
    '旁白': 'narrator', '系统': 'narrator', '字幕': 'narrator',
  };

  SG.CHARS = C;
  SG.CHAR_ALIAS = ALIAS;
  SG.charOf = function (name) {
    const key = ALIAS[name.trim()];
    return key ? C[key] : null;
  };
})(window.SG);
