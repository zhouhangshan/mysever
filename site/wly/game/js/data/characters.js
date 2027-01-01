/* =========================================================================
 * 神农大战绿豆 · 角色（对话立绘 / 图鉴人物）
 * V2.0.0：胜喵接入“胜喵头像.jpg”；绿豆博士明确为杰合鸟的外号，二者同一人并共用杰合鸟头像。
 * ========================================================================= */
(function (SG) {
  'use strict';

  const C = {
    taige: {
      name: '泰阁', title: '201 宿舍长（自封）· 仁德之盾改造者',
      img: 'assets/img/taige.jpg', color: '#4a90d9', side: 'left',
      quote: '这个要赔多少钱？',
      desc: '唯一的正常人。算账、吐槽、收拾烂摊子。曾为学费搬砖、在光之国看过监狱；如今把“仁猿之盾”改写成“仁德之盾”，锅盖背面全是使用条款。',
      proc: { skin: '#e8b98d', hair: '#2f2a26', style: 'short', cloth: '#2e4f7a', accent: '#f0c040' },
    },
    shennong: {
      name: '神农', title: '水稻之神（自称）· 稻三培育者',
      img: 'assets/img/shennong.jpg', color: '#5fa832', side: 'left',
      quote: '有太阳就能种。',
      desc: '水稻、烤鸡、KFC、地契，四者得一可以卖命。他能在任何地方种水稻：鞋垫、窗台、后山、电击桌。一号试验稻被电出了穗，二号被黄车当成了剑靶，三号“稻三”已经学会自己选技能了。',
      proc: { skin: '#d9a06a', hair: '#6b4a2a', style: 'wild', cloth: '#4e7d2c', accent: '#d9f07a' },
    },
    wuzhu: {
      name: '乌珠', title: '珠战军大帅 · 闭眼数学课代表',
      img: 'assets/img/wuzhu.jpg', color: '#5b6fd8', side: 'right',
      quote: 'zzzzzz',
      desc: '醒着是数学天才，睡着是物理拆迁。闭着眼能考第一、能跑一千公里、能避开食堂里一切会动的东西。王大查了三次，确认不是作弊。',
      proc: { skin: '#c98f5e', hair: '#2b3a63', style: 'wild', cloth: '#33436e', accent: '#9fb4ff' },
    },
    huangche: {
      name: '黄车', title: '天下第一剑（自封）· 冰红茶终身会员',
      img: 'assets/img/huangche.jpg', color: '#e0a33a', side: 'right',
      quote: '10:0，我说的。',
      desc: '右手第 47 次骨折，仍坚持用左手喝冰红茶。从大糖长安被三顾茅庐请进肆泠肆，如今在福中负责“豪”。输不起，但说话算话（仅限冰红茶）。',
      proc: { skin: '#d9a06a', hair: '#c96a3a', style: 'spiky', cloth: '#f0d9a0', accent: '#c0392b' },
    },
    fenglan: {
      name: '封蓝', title: '肆泠肆军师 · 全宇宙首富（书里写的）',
      img: 'assets/img/fenglan.jpg', color: '#3fae8f', side: 'left',
      quote: '这都是人民的资产。',
      desc: '四次元口袋里装着活野猪、工业吸尘器、火箭背包和一箱胰岛素。曾把光之国国库搬成助学基金；一听说附近有巨额公款就会肚子疼、眼睛发蓝。',
      proc: { skin: '#e8b98d', hair: '#1f1e1c', style: 'slick', cloth: '#2e6b5a', accent: '#c9a227', accessory: 'chain' },
    },
    huohua: {
      name: '霍华', title: '226 班班长 · 王大的心腹 · 自由王国国王',
      img: 'assets/img/huohua.jpg', color: '#c9a227', side: 'right',
      quote: '同学们好，我是你们的班长霍华。',
      desc: '一念神魔：左脸是班长，右脸是“自由王国全员放假”。装备闪光班牌、C4 闹钟和究极糖之气蛹；越电越精神，越跑步越兴奋，自称“嘉豪基本礼仪”的制定者。',
      proc: { skin: '#f0c19a', hair: '#141414', style: 'short', cloth: '#f2e2b0', accent: '#ffd166', accessory: 'crown' },
    },
    wangda: {
      name: '王大', title: '226 班班主任 · 数学老师 · 双标相对论提出者',
      img: 'assets/img/wangda.jpg', color: '#6b6b6b', side: 'right',
      quote: '你们不行。',
      desc: '无论 226 班考好考坏，结论永远指向“你们不行”。头像是一只戴红围巾的企鹅——据说是他唯一不双标的东西。',
      proc: { skin: '#d8a97e', hair: '#3a3a3a', style: 'slick', cloth: '#3b3b46', accent: '#8a8a99', accessory: 'glasses' },
    },
    jieheniao: {
      name: '杰合鸟', title: '226 班同学 · 宇宙第一绿豆生产大户 · 外号“绿豆博士”',
      img: 'assets/img/jieheniao.jpg', color: '#6fae3f', side: 'right',
      quote: '你个乐子！',
      desc: '随手能买下十个银河系（含包装袋），在福中坐你后桌，午饭只喝绿豆粥。他的“绿豆宇宙”今年计划收购福中食堂和后山，目前正在被神农和五个复读生反复拦下。另一个名号是“绿豆博士”——白天当同学和首富，晚上去宇宙反贪局兼职审计员。',
      proc: { skin: '#9fd06a', hair: '#3f7a24', style: 'bean', cloth: '#3c6b22', accent: '#ffd166', accessory: 'monocle' },
    },
    shengmiao: {
      name: '胜喵', title: '226 班同学 · coke 信徒',
      img: 'assets/img/shengmiao.jpg', color: '#d94f4f', side: 'left',
      quote: '是胜喵！！！',
      desc: '记不住人名，但记得每一株水稻的位置。第一次见面的人会不由自主喊“胜哥牛B！”，然后被他纠正。体内热量极高，会喷蒸汽、把可乐煮沸，也会把自己煮成猫干。',
      proc: { skin: '#f3d3b0', hair: '#c0392b', style: 'cat', cloth: '#c0392b', accent: '#e74c3c', accessory: 'coke' },
    },
    doctor: {
      name: '绿豆博士', title: '杰合鸟的外号 · 宇宙反贪局先遣审计员 · 最终 Boss',
      img: 'assets/img/jieheniao.jpg', color: '#6fae3f', side: 'right',
      aliasOf: 'jieheniao',
      quote: '查账，或者被查。',
      desc: '和杰合鸟是同一个人的两个名号：在福中叫杰合鸟，在宇宙反贪局叫绿豆博士。带着一根避雷针、六摩尔试卷和满肚子查封令；论文题目是《论 226 班为什么不行》，据说他的笔能把任何账本写成“查无此蓝”。',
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
