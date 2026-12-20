/* 自动生成，请勿手改。源文件：levels 下各关的 level_config.json 与 opera.dj
   重新生成：python tools/build_levels.py */
window.SG_LEVELS = [
 {
  "id": "L01",
  "index": 1,
  "chapter": "第一幕 · 报到日",
  "title": "校门安检",
  "subtitle": "液体不能带入",
  "scene": "gate",
  "weather": "clear",
  "bgm": "school",
  "difficulty": 1,
  "hpScale": 0.7,
  "dmgScale": 0.6,
  "speedScale": 0.9,
  "tagline": "福中的横幅挂了三层，安检门是新装的——专门为这一届装的。",
  "brief": "第一批冲过来的是最普通的绿豆兵，皮薄、走得像在散步。\n它们想先抢走你的校门，再抢走你的水稻。",
  "enemies": [
   "mung_grunt"
  ],
  "seeds": [
   "rice_shooter",
   "rice_wall"
  ],
  "startSun": 150,
  "sunFirst": 5,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": null,
  "waves": [
   {
    "t": 9,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 28,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 50,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_grunt",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 70,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": 0
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": 4
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 48,
     "section": "中段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 50,
   "score": 120
  },
  "rareBoss": true,
  "_script": "# 《神农大战绿豆》L01 · 校门安检\n# 第一幕 · 报到日 ｜ 场景 gate ｜ 敌人 mung_grunt ｜ 中段 t=48\n# 原著场景 1-2：三层横幅 / 安检门 / 三箱冰红茶 / 鞋垫 / 心脏 / 野猪\n# 本关任务：交代绿豆军团的来路，让神农第一次把水稻种进福中\n\n=== 开场 ===\n@bg bus\n@bgm school\n旁白：大巴颠了四个小时，停在福中门口。车上三十七个复读生，一句话都没说。\n泰阁：他们为什么不说话？\n封蓝：因为他们在算学费。算出来，就不说话了。\n神农（从塑料袋里抬头）：我的鸭蛋快孵出来了。\n泰阁：先别出来。先过安检。\n@bg gate\n旁白：福中的校门很气派。气派到横幅挂了三层。\n泰阁：最上面那层写着“你们还有一次机会”。\n封蓝：中间那层写着“严禁携带水稻、烤鸡、冰红茶、玩偶、四次元口袋”。\n泰阁：最下面那层是 2019 届张同学。照片被风吹掉一半，只剩一个下巴。\n@sfx bell\n泰阁：安检门是新装的，说是专门为这一届装的。后来才知道，是专门为我们五个装的。\n旁白：黄车被拦下。他包里有三箱冰红茶。\n安检员：液体不能带入。\n黄车：那我喝完。\n旁白：第一箱，他打了个嗝。第二箱，他开始冒汗。第三箱，脸变成了冰红茶的颜色。\n安检员（沉默很久）：……你可以进去了。\n旁白：神农被拦下。他鞋里种着水稻。\n安检员：这是植物。\n神农：这是我的鞋垫。\n安检员：鞋垫为什么会长叶子？\n神农：因为我有脚气。\n@wait 0.6\n旁白：安检员沉默三秒，放行。接着是乌珠，他背包里有个叶瞬光。\n安检员：玩偶不能带入，容易分心。\n乌珠（把玩偶塞进衣服）：这是我的心脏。\n安检员：……你的心脏会眨眼？\n乌珠：它比较活泼。\n旁白：轮到封蓝。安检门响了。不是“嘀”，是防空警报。\n安检员（脸色变了）：你带了什么？\n封蓝：一点随身物品。\n封蓝（往外掏）：火箭背包、女仆装、胰岛素、伪造文件，还有一头活着的野猪。\n@sfx pig\n安检员：这是“一点”？\n封蓝（递纸）：《本人患有随身空间依赖症证明》。三个章。\n安检员（看了三遍）：这个章……是真的？\n封蓝：您可以拿去验。\n安检员：……进去吧。\n泰阁：那野猪呢？\n封蓝（把野猪塞回口袋）：野猪是晚餐。\n旁白：校门外的地面开始发绿。一片，又一片。\n系统：警告。绿豆军团接近，目标是福中校门。\n封蓝：杰合鸟的，宇宙第一绿豆生产大户。他要拔了福中的水稻，改种绿豆。\n神农（蹲下）：那不行。\n旁白：神农从鞋里拔出一株水稻，插进校门的门缝。\n神农：这是我在这里种下的第一株。\n@battle\n\n=== 中段 ===\n@shake\n旁白：校门外的绿豆兵停了一下。它们在等一个声音。\n杰合鸟（远处大喊）：你个乐子！\n神农（抬头）：杰合鸟。\n杰合鸟（远处）：种水稻的，你连校门都守不住！\n神农：校门也是土！\n杰合鸟：福中以后改种绿豆！\n神农：绿豆是杂粮！\n杰合鸟：杂粮才健康！\n泰阁：他们是在吵架，还是在打仗？\n封蓝：先吵架。吵输了才打。\n旁白：天上开始掉东西。一只，两只，三只。\n泰阁：天上掉烤鸡了。\n封蓝：那不是烤鸡，那是军费。捡。\n@sfx pig\n旁白：封蓝口袋里的野猪哼了一声，像是听懂了。\n神农：烤鸡归我，水稻归你们。\n泰阁：我们是来复读的，不是来送命的。\n@battle\n\n=== 胜利 ===\n旁白：绿豆兵退了。校门口剩下一地绿豆，和一株水稻。\n泰阁（掏计算器）：校门维修、横幅重挂、安检门校准、医务室洗胃。\n封蓝：医务室不用赔。黄车是自己喝的。\n泰阁：那野猪的草料呢？\n封蓝：野猪不吃草料。它吃冰红茶。\n泰阁：总共多少？\n封蓝：不用赔。\n泰阁：为什么？\n封蓝（翻本子）：我给它记成“损耗”。\n泰阁：损耗谁承担？\n封蓝：学校。这都是人民的资产，学校也是人民的，等于没人赔。\n泰阁：你把我算进去了吗？\n封蓝：算了。算在“损耗”里。\n\n=== 失败 ===\n@bgm sad\n旁白：校门失守。绿豆兵涌进来，像一锅煮开的绿豆汤。\n神农（跪在地上）：我的水稻……\n泰阁：那是天灾。\n神农：什么天灾？\n泰阁：你。\n旁白：封蓝在旁边，把这一笔也记成了“损耗”。\n",
  "_folder": "L01_gate"
 },
 {
  "id": "L02",
  "index": 2,
  "chapter": "第一幕 · 报到日",
  "title": "201 宿舍",
  "subtitle": "二十个床位，六个活人",
  "scene": "dorm",
  "weather": "clear",
  "bgm": "school",
  "difficulty": 1,
  "hpScale": 0.8,
  "dmgScale": 0.7,
  "speedScale": 0.95,
  "tagline": "空调的铭牌上写着公元前 221 年。它吐的是热气，现在是九月。",
  "brief": "铁锅绿豆把锅盖顶在头上，普通稻粒打上去会叮一声弹开。\n它走得慢，但很抗揍——用城墙拖住它，用加农炮轰它。",
  "enemies": [
   "mung_grunt",
   "mung_pot"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon"
  ],
  "startSun": 125,
  "sunFirst": 5,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": null,
  "waves": [
   {
    "t": 9,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 26,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 44,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 66,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_grunt",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 88,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 42,
     "section": "中段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 50,
   "score": 150
  },
  "rareBoss": true,
  "_script": "# 《神农大战绿豆》L02 · 201 宿舍\n# 第一幕 · 报到日 ｜ 场景 dorm ｜ 敌人 mung_grunt / mung_pot ｜ 中段 t=42\n# 原著场景 1-4 / 1-5：爬二十层 / 公元前 221 年的空调 / 强哥 / 厕所写字 / 霍华登场 / 扣分单\n# 梗：限载五人（不含行李）、骨头、灰也是土、危险与更危险、扣完了扣下个月的\n\n=== 开场 ===\n@bg dorm\n@bgm school\n旁白：从校门到宿舍楼，要穿过四百米的斜坡。福中人管它叫丝绸之路。\n泰阁：限载 5 人。我们正好 5 个。\n封蓝（指小字）：不含行李。\n泰阁：那我们的行李算几个人？\n封蓝（看了看野猪）：大概十七个。\n旁白：于是五个人爬了二十层。黄车在第十二层扶了一下栏杆。\n黄车：这一下扶得很值。栏杆比我的手结实。\n泰阁（掏本子）：右手，第 47 次，还没好。记上。\n旁白：201 的门牌下面写着“20 楼第 1 间”。再下面还有一行手写的“也是最后一间”。\n泰阁（推门）：……\n旁白：五个人在门口站了八秒，没说话。\n泰阁（抬头）：这空调，铭牌上写着公元前 221 年。\n封蓝：出厂日期，还是保修截止日期？\n泰阁：都不是。那是它的年龄。\n旁白：遥控器是一卷竹简。二十七根竹条，从零下四十度到九十九度。\n泰阁（按下 26）：它在制热。\n封蓝：现在是九月。\n泰阁：它可能记错了朝代。\n旁白：黄车没参与。他仰头看着天花板。\n黄车：蟑螂。\n旁白：蟑螂排成一列，正在行军。领头那只，触角上系着红绳。\n乌珠：它们在军训。\n神农：领头那只叫什么？\n霍华（从门口探头）：强哥。它在这里住了六年，比我们都久。\n黄车：它记得我的名字吗？\n霍华：它给每一届都起外号。它说，你叫“骨头”。\n黄车：为什么？\n霍华：因为你右手骨折。\n旁白：黄车沉默三秒，宣布从今天起住上铺。\n旁白：神农没参与。他蹲在厕所门口，往里看。\n神农：这里的灰，比瓷砖都厚。\n泰阁：这是厕所。\n神农（在灰上写）：水稻。\n泰阁：这是灰，不是土。\n神农：灰也是土。\n@wait 0.5\n旁白：上铺的床板刻着“危险”两个字。下铺刻着“更危险”三个字。\n封蓝（念床沿）：别信王大的“最后一题”。\n泰阁：下面还有一句。“如果你看到这句话，快跑。”\n封蓝：再下面还有更新的。“跑不掉。我试过。——2023 届”\n@sfx thunder\n@shake\n旁白：半夜十一点。熄灯。楼道里有脚步声。很轻，很密，像有人在数瓷砖。\n神农（抱着水稻坐起来）：它们来了。\n封蓝：谁？\n神农：抢土的。\n@battle\n\n=== 中段 ===\n@flash\n旁白：灯灭了，又亮了。门口站着一个人，一米八高，肩宽也是一米八。\n霍华（张开双臂）：欢迎来到 201！我是你们的班长，霍华。\n泰阁：你怎么进来的？\n霍华：班长进宿舍不需要敲门。这是我自己规定的。\n@sfx magic\n霍华：这是我的黄金马桶。纯金的，能滑行。\n黄车：马桶为什么要滑行？\n霍华：为了在查寝的时候，滑到床底下。\n泰阁：查寝的人看不见吗？\n霍华：他不敢看。太贵了。\n霍华（举杯）：这是我的破损圣杯。缺口是我自己磕的。\n封蓝（掏出胰岛素）：备用。你太甜了。\n系统（广播）：6:30——6:40 必须进行英语听写！雷打不动！！！\n霍华（跳起来喊）：豪！自由王国万岁！\n泰阁：现在才十一点半。\n霍华：提前量。福中的时间，永远比你早。\n神农：那我的水稻，是不是也该提前长？\n@battle\n\n=== 胜利 ===\n旁白：绿豆退了。郝严站在门口，手里拿着本子和笔。\n郝严：201 宿舍，开学第一天，违规八项。\n泰阁：八项？我们才刚住进来。\n郝严：所以只有八项。\n郝严（念）：私自接电，二十。床上种植水稻，二十。半夜喧哗，二十。\n郝严：睡姿不符合规范，十分。蟑螂超过住宿人数，十分。\n郝严：被子不是豆腐块，是豆腐脑。十分。\n郝严：拖鞋角度偏差三度，五分。牙刷头朝左，五分。\n泰阁：一百分？满分多少？\n郝严：一百。\n泰阁：那我们负多少？\n郝严：零。因为你们已经扣完了。\n泰阁：扣完了还扣？\n郝严：扣完了扣下个月的。\n\n=== 失败 ===\n@bgm sad\n旁白：绿豆涌上二十楼。它们不坐电梯，它们走楼梯。\n泰阁：宿舍失守了。\n封蓝：损失多少？\n泰阁（翻本子）：一百分，加二十年。\n神农：我的水稻还在。\n泰阁：它长在厕所的灰里。\n神农：所以它是野生的。\n",
  "_folder": "L02_dorm"
 },
 {
  "id": "L03",
  "index": 3,
  "chapter": "第二幕 · 福中早餐",
  "title": "沾水的馒头",
  "subtitle": "三块五，全套餐",
  "scene": "canteen",
  "weather": "clear",
  "bgm": "school",
  "difficulty": 2,
  "hpScale": 0.9,
  "dmgScale": 0.8,
  "speedScale": 1.0,
  "tagline": "今日早餐：双色馒头、会动的鸭蛋、不白的白粥。价格三块五。",
  "brief": "抖勺张的勺一抖，半勺就没了；绿豆军团的队伍一抖，铁锅就多了一排。\n冰红茶藤能把它们冻得走不动路——记得先冻后打。",
  "enemies": [
   "mung_grunt",
   "mung_pot"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine"
  ],
  "startSun": 100,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": null,
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_grunt",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 78,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": 2
     }
    ]
   },
   {
    "t": 98,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 56,
     "section": "中段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 50,
   "score": 180
  },
  "rareBoss": true,
  "_script": "# 《神农大战绿豆》L03 · 沾水的馒头\n# 第二幕 · 福中早餐 ｜ 场景 canteen ｜ 敌人 mung_grunt / mung_pot ｜ 中段 t=56\n# 原著场景 2-1 / 2-2：三块五全套餐 / 冰红茶配馒头 / 抖勺张 / 遗志 / 6:26 广播\n# 梗：按重量卖所以沾水、用脸吃、一干一湿一甜一咸、我吃的不是水稻是它的遗志\n\n=== 开场 ===\n@bg canteen\n@bgm school\n旁白：六点整。食堂一层已经爆满。队伍从窗口排到门口，又从门口排到操场。\n泰阁（看餐盘）：三块五，全套餐。\n封蓝：三块五，是我这个月的全部生活费。\n旁白：双色馒头、一颗鸭蛋、一碗白粥、一杯豆浆。白粥不白，豆浆不是豆浆。\n泰阁：这个馒头为什么是湿的？\n封蓝：因为按重量卖。\n泰阁：按重量卖，为什么要沾水？\n封蓝：因为水也按重量卖。\n旁白：那颗鸭蛋的蛋壳上有一道裂纹。裂纹里伸出一只小鸡的嘴。\n神农（贴耳朵）：活的。它在叫。\n泰阁：它叫什么？\n神农：它叫妈妈。\n泰阁：你是它妈妈？\n神农：我是它爸爸。水稻是它妈妈。\n旁白：乌珠脸埋在粥碗里，睡着了。\n泰阁（把他捞起来）：乌珠，吃饭。\n乌珠（睁眼）：我在用脸吃。粥会自己进来。\n旁白：泰阁看了看碗，确认粥确实少了一点。他决定不深究。\n旁白：黄车左手馒头，右手冰红茶。\n泰阁：你在吃什么？\n黄车：冰红茶配馒头。一干一湿，一甜一咸。\n泰阁：这个馒头是馊的。\n黄车：正好。一正一邪。这叫阴阳调和。\n泰阁：你会食物中毒。\n封蓝：冰红茶可以杀菌。\n泰阁：你这是在以毒攻毒。\n旁白：三分钟后，黄车吃完了整盘。三十分钟后，他在教室里吐了。\n@sfx slap\n旁白：打饭窗口后面，抖勺张的手一抖。半勺土豆烧肉，变成了半勺土豆。\n抖勺张（慈祥）：孩子，多吃点。\n泰阁：她抖了。\n封蓝：是勺子先动的手。\n旁白：神农端着米饭，闻了闻，尝了一口，热泪盈眶。\n泰阁：你怎么了？\n神农：是我的水稻。\n泰阁：你怎么知道？\n神农：我种的水稻，有一种悲伤的味道。\n泰阁：水稻为什么悲伤？\n神农：它被我种死了，还要被你们吃。\n泰阁：那你还吃？\n神农：我吃的不是水稻，是它的遗志。\n旁白：食堂门口传来整齐的脚步声。很脆，像在嚼豆子。\n封蓝：绿豆。\n泰阁：它们来干什么？\n封蓝：抢早饭。福中的早饭，值得抢。\n@battle\n\n=== 中段 ===\n@shake\n旁白：绿豆兵撞翻了第一张餐桌。稀粥洒了一地。\n神农（爬上餐桌）：都让开。\n泰阁：你要干什么？\n神农：种水稻。\n泰阁：这是餐桌！\n神农：餐桌也是土。\n泰阁：这是不锈钢。\n神农：不锈钢也是土。烧过的那种。\n旁白：神农把一株水稻插进餐盘的米饭里。\n@sfx magic\n神农：米饭是熟的，水稻是活的。它需要一个榜样。\n泰阁：榜样？\n神农：看着同胞被吃，它会愤怒。\n旁白：那株水稻抖了一下。然后，它开始长。\n封蓝：它真的愤怒了。\n泰阁：……这不符合生物学。\n@battle\n\n=== 胜利 ===\n@sfx bell\n系统：6:30——6:40 英语听写，雷打不动。还有四分钟。\n泰阁：几点了？\n封蓝：6:26。\n泰阁：我们值日。\n封蓝：清洁区在哪？\n泰阁（翻值日表背面）：学校后山。\n神农：后山多大？\n泰阁：一万零八百亩。\n旁白：全桌安静。\n黄车：……五分钟？\n泰阁：四分五十九秒。跑。\n旁白：六个人从食堂冲出去。抖勺张在后面喊，孩子，多吃点。\n旁白：她把勺子抖了一下。半勺粥，落在了地上。\n\n=== 失败 ===\n@bgm sad\n旁白：早饭没了。餐盘空了，粥洒了，馒头被啃成了绿豆的形状。\n泰阁：损失多少？\n封蓝：三块五。\n泰阁：才三块五？\n封蓝：乘以六百人。\n泰阁（掏计算器）：……\n神农：我的水稻还在。它长在餐桌上。\n",
  "_folder": "L03_breakfast"
 },
 {
  "id": "L04",
  "index": 4,
  "chapter": "第二幕 · 福中早餐",
  "title": "一万零八百亩",
  "subtitle": "多出来的八百亩，是复读生用脚底板量出来的",
  "scene": "backhill",
  "weather": "clear",
  "bgm": "school",
  "difficulty": 2,
  "hpScale": 1.0,
  "dmgScale": 0.85,
  "speedScale": 1.0,
  "tagline": "后山有野猪、有体育器材室，还有历届复读生留下的东西。",
  "brief": "绿豆亡灵从坟头里爬出来，皮薄但快得离谱。\n注意第 6 列：那里是枯草，绿豆踩上去会更快。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave"
  ],
  "startSun": 100,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": {
   "id": "undead_path",
   "title": "绿豆亡灵之道",
   "col": 5,
   "short": "第 6 列变成枯草色，绿豆移速 +30%",
   "guide": "后山埋着历届复读生。这一列草枯了，绿豆踩上去会快 30%——\n把城墙修在它右边，别让它们冲进空地。"
  },
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 26,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 44,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 64,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 86,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 108,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 60,
     "section": "中段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 60,
   "score": 220
  },
  "rareBoss": true,
  "_script": "# 《神农大战绿豆》L04 · 一万零八百亩\n# 第二幕 · 后山清洁区 ｜ 场景 backhill ｜ 敌人含 mung_ghost / mung_runner ｜ 中段 t=60\n# 机制：第 6 列是枯草（绿豆亡灵之道），亡灵从坟头爬出来\n# 原著场景 2-3：五分钟扫一万亩 / 吸尘器 / 剑气 / 稻灌十三枪 / 乌珠跑流 / 泰阁扫四遍\n# 梗：怎么扫都多出八百亩、多出来的八百亩是复读生用脚底板量出来的、坟头也是土\n\n=== 开场 ===\n@bg backhill\n@bgm school\n旁白：值日表背面的字，墨迹还没干。今日清洁区，学校后山。\n泰阁：一万零八百亩。五分钟。\n封蓝：四分五十九秒。\n黄车：十分钟扫一万零八百亩，不可能。\n乌珠（睁眼）：可能。跑步的是脚，不是数学。\n旁白：后山上有野猪，有体育器材室，还有 236 班正在上的体育课。\n泰阁：分五路，一人两千一百六十亩。\n封蓝：我用科技。\n黄车：我用剑。\n神农：我用枪。\n乌珠：我用跑。\n霍华：我用班长的方式，以身作则，从一平方米开始。\n泰阁：我们五个扫一万零八百亩，你扫一平方米？\n霍华：对。这叫分工。\n旁白：封蓝按下吸尘器的开关，半座山不见了。三秒后他往外掏东西。\n旁白：落叶不要，石头不要，还有一只野猪，不肯走。\n旁白：236 班的篮球架少了一个筐。体育老师要求赔偿两千，封蓝赔了。\n旁白：黄车骑上扫把，进入空中型。\n黄车：我 chua！\n旁白：剑气扫过，落叶粉碎。山下的垃圾全被吸了上来。\n黄车（落在山顶）：扫得真干净。\n泰阁（在山下喊）：你把山下的垃圾全吸上来了！\n黄车：这叫集中处理。\n旁白：神农唤出水稻神枪。一根绑着水稻的拖把。\n神农：稻灌十三枪！\n旁白：第一枪扫落叶，第二枪挑石头，第三枪插进土里。第四到第十二枪，他忘了。\n旁白：第十三枪，他对着空地，郑重地插下一株水稻。\n泰阁：我们应该扫地。\n神农：种水稻也是扫地。扫的是心灵的地。\n旁白：乌珠睡着了。他四肢着地，双击前进键，跑出一条三米宽的清理带。\n旁白：他撞翻体育器材室，也撞飞了一个正在写生的美术生。\n旁白：美术生爬起来，看着自己被撞歪的画。这，这也是一种艺术。\n旁白：泰阁没有科技，没有剑，没有枪。他只有一把扫帚。\n旁白：他从东边扫到西边，又从西边扫到东边。他扫了四遍。\n旁白：山腰上有坟，坟边堆着历届复读生的遗物。\n旁白：没有屏幕的电视、没有轮子的自行车、一摞“赠予有缘人”的错题本。\n旁白：碑上刻着名字，和同一句话——别看了，看也没用。\n泰阁：多出来的八百亩，是他们用脚底板量出来的。\n封蓝：用脚底板？\n泰阁：他们没跑完。他们走完了。\n@sfx thunder\n@shake\n旁白：坟头的土动了。一株绿豆，从第一块碑的后面长了出来。\n封蓝：杰合鸟把绿豆种到坟里了。\n神农：那不行。\n@battle\n\n=== 中段 ===\n@bgm tense\n@shake\n旁白：坟头一个接一个裂开。里面爬出来的不是人，是绿豆。\n泰阁：它们连坟都占了。\n封蓝：杰合鸟的逻辑是，死人不会抗议。\n神农（走过去）：这里适合种水稻。\n泰阁：这是坟地。\n神农：坟头也是土。\n泰阁：这是别人的坟！\n神农：种出来的水稻，他们也有一份。\n旁白：神农从口袋里掏出一只烤鸡，放在第一块碑前。\n@sfx magic\n旁白：鸡油滴进土里。土松了。一株水稻从碑脚下顶了出来。\n封蓝：烤鸡祭祀法。\n泰阁：这个记在赔偿里吗？\n封蓝：记在“祭品”里。祭品不用赔。\n旁白：那株水稻长得很快。它长在绿豆的必经之路上。\n@battle\n\n=== 胜利 ===\n@bgm school\n旁白：六点二十九分五十八秒。五个人站在山顶上。\n泰阁：还有两秒。\n封蓝：来得及吗？\n泰阁：来不及。\n黄车：那还跑吗？\n泰阁：跑。因为不跑更来不及。\n旁白：他们冲下山。霍华四肢着地第一个到，黄车骑扫把第二个。\n泰阁（站在教室门口，喘）：扫完了。\n封蓝：多出来的八百亩呢？\n泰阁：量不完。每年都有人来，每年都多八百亩。\n封蓝：那这八百亩算谁的？\n泰阁：算他们的。也算我们的。\n\n=== 失败 ===\n@bgm sad\n旁白：五分钟到了。后山还剩一万零七百九十九亩。\n泰阁：我们扫了什么？\n封蓝：扫了霍华那一平方米。\n神农：我的水稻还在。\n泰阁：它在坟头。\n神农：所以它有人陪。\n",
  "_folder": "L04_backhill"
 },
 {
  "id": "L05",
  "index": 5,
  "chapter": "第三幕 · 直播班",
  "title": "电击清醒装置",
  "subtitle": "与同类班级差这么多！",
  "scene": "classroom",
  "weather": "clear",
  "bgm": "tense",
  "difficulty": 3,
  "hpScale": 1.05,
  "dmgScale": 0.9,
  "speedScale": 1.0,
  "tagline": "希沃白板、电击桌、防逃跑门锁，以及一个永远指向“你们不行”的投影仪。",
  "brief": "电击桌每隔一阵就会放电，整行水稻会被电得短暂罢工。\n把不同种类的水稻分散摆，别让一行全被电趴下。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun"
  ],
  "startSun": 100,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": {
   "id": "shock_desk",
   "title": "电击清醒装置",
   "interval": 14,
   "short": "每隔一会儿，随机一行被电击，该行水稻短暂罢工",
   "guide": "电击桌是王大装的。每 14 秒随机电一行，被电的水稻会僵直 1.5 秒、掉一点血。\n把关键火力分散到不同行。"
  },
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 80,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 102,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 45,
     "section": "中段"
    },
    {
     "t": 88,
     "section": "后段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 60,
   "score": 260
  },
  "rareBoss": true,
  "_script": "# 《神农大战绿豆》L05 · 电击清醒装置\n# 第三幕 · 直播班 ｜ 场景 classroom ｜ 敌人含 mung_ghost / mung_runner ｜ 中段 t=45 ／ 后段 t=88\n# 机制：电击桌每 14 秒随机电一行，该行水稻短暂罢工\n# 原著场景 3-1 ~ 3-5：王大相对论 / 掐麦配音 / 电击桌 / 防窥白板 / 十二个事故\n# 梗：这个要赔多少钱、你奶奶的、八百八十八万支票、这株水稻说明了什么、十二个事故的纪录\n\n=== 开场 ===\n@bg classroom\n@bgm tense\n旁白：226 班和 236 班，都是直播班，也是福中永恒的比较对象。\n王大（站在讲台上）：这次 226 班平均分比 236 班高 0.5 分。但是！考试水分大。\n泰阁（小声）：上次 236 班高 0.5 分，他说这是教学事故。\n王大：这次 236 班比 226 班高 0.5 分！这是教学事故！和同类班级差这么多！\n泰阁：……一样。\n封蓝：两个班都考砸呢？\n王大：我早说过，你们不行。\n泰阁（在笔记本上写）：王大相对论。任何输入，输出都是“你们不行”。\n乌珠（睁眼）：我证明过。这叫王大全等定理。\n乌珠：只要王大在场，结论自动成立。不需要过程。\n@sfx bell\n旁白：直播课开始。屏幕那头的老师在成都，一千公里外。\n旁白：王大按下静音键。老师的嘴一张一合，像一只被掐住脖子的鸭子。\n王大：同学们，自己配音。泰阁，你来。\n泰阁（站起来）：同学们，我们来看这道题……这个要赔多少钱？\n旁白：全班笑了。王大没笑。\n王大：神农。\n神农（站起来）：水稻！\n王大：……坐下。乌珠。\n乌珠（睡着）：你奶奶的。\n旁白：全班死寂。老师的口型明显是在说，同学们听懂了吗。\n霍华（小声）：他说，你们这届是我带过最差的。\n旁白：每张桌板下面都装着一个黑盒子。红外线探头，正对着脸。\n封蓝：闭眼超过三秒，电击。安全范围是王大定的。\n泰阁：科学定的。\n封蓝：科学没有说话。\n旁白：第一波电击。五个人，五种反应。\n旁白：泰阁的笔飞上天花板，黄车头发竖起来，封蓝掏出螺丝刀，神农头顶长出两根水稻。\n乌珠被电了三十七次。第三十八次，装置过载，烧了。\n王大（走过来）：谁的装置坏了？\n乌珠（睁眼）：它先动的手。我在长身体。\n王大：……赔。\n旁白：乌珠掏出一张支票拍在桌上。面额八百八十八万。王大沉默，收下了。\n旁白：希沃白板开始反光。学生看不见内容，只能看见自己的脸。\n泰阁（站起来）：我站起来才能看见。\n王大：那就别看。\n旁白：封蓝戴上偏振眼镜，看见了白板背后的墙。黄车用瓶底，看见了自己。\n旁白：神农蹲在讲台下面，从下往上画。他画了一株水稻。\n@sfx magic\n旁白：远端老师以为那是自己画的，讲了半节课《这株水稻说明了什么》。\n旁白：这时候，教室的灯灭了。整栋楼跳闸。\n封蓝（在黑暗里）：我把电击装置改装成了充电宝。功率有点大。\n@flash\n旁白：黑暗里，走廊上响起很多只脚。很快，很密。\n系统：警告。绿豆军团已进入教学楼。\n神农：它们在等黑。\n@battle\n\n=== 中段 ===\n@flash\n旁白：灯亮了。白板重启，画面停在一个登录界面。一颗圆滚滚的猪仔，正在欢迎他们回来。\n泰阁：《猪仔派对》。\n王大（走上讲台）：这是谁干的？\n黄车（举手）：是我。我刚才按了一下。\n王大：你按了什么？\n黄车：回车。\n旁白：王大关掉投影仪，又打开。还是猪仔。他再关，再开。还是猪仔。\n王大（转头）：霍华。\n霍华：我在调试。\n王大：你调出来的是游戏。\n霍华：这是教学软件。\n王大：什么教学软件叫猪仔派对？\n霍华：……体育课。\n旁白：就在这时候，第一排的绿豆撞开了前门。\n封蓝：后门锁了，窗户焊死了。昨天焊的。\n泰阁：王大说，这是防止学生想不开。\n王大：这是防止学生想开。\n@battle\n\n=== 后段 ===\n@shake\n旁白：事故一个接一个，像打点。\n旁白：泰阁站起来关投影仪。投影仪掉下来，砸在他头上。\n旁白：黄车去扶他，右手二次骨折。神农用试卷给他包扎。\n旁白：试卷上的稻种发芽了。泰阁头顶一株水稻，上完了后半节课。\n旁白：投影仪被修好了。它投出来的第一行字，是“你们不行”。\n乌珠被吵醒，睁开眼。全班安静。\n乌珠：继续。\n旁白：全班继续。\n旁白：下课铃响。王大站在门口，手里拿着扣分单，已经写满了一页。\n泰阁（头顶水稻）：老师，扣多少？\n王大：这一页，你自己看。\n@battle\n\n=== 胜利 ===\n旁白：扣分单上写着十二行。第一行是“单节课事故十二起”。\n王大：你们这一节课，创造了福中建校以来单节课事故数量的最高纪录。\n霍华：多少？\n王大：十二。\n霍华：之前的纪录是多少？\n王大：五。上一个 226 班创的。\n霍华：他们人呢？\n王大：走了。\n旁白：霍华沉默了。他忽然明白，那十张空床是留给谁的。\n泰阁：那这张单子，记成什么？\n封蓝：记成“损耗”。\n泰阁：谁损耗？\n封蓝：上一个 226 班。\n\n=== 失败 ===\n@bgm sad\n旁白：白板还停在《猪仔派对》的登录界面。教室已经空了。\n泰阁：我们守住了什么？\n封蓝：守住了后门。窗户是焊的，门是锁的。\n泰阁：那绿豆是从哪进来的？\n封蓝：前门。\n封蓝：这单记成“损耗”吗？\n泰阁：记了。记在我们头上。\n",
  "_folder": "L05_classroom"
 },
 {
  "id": "L06",
  "index": 6,
  "chapter": "第四幕 · 大课间",
  "title": "十分钟一千公里",
  "subtitle": "跑不完就加跑",
  "scene": "track",
  "weather": "clear",
  "bgm": "tense",
  "difficulty": 3,
  "hpScale": 1.0,
  "dmgScale": 0.9,
  "speedScale": 1.0,
  "tagline": "大课间十分钟，跑一千公里。一分钟内集合完毕，迟到加跑。",
  "brief": "郝严的哨子一响，全场绿豆会开始冲刺。\n冲刺只有三秒，但那三秒足够它们冲到你脸上——提前把城墙修厚。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun",
   "boar_rider",
   "rice_gundam",
   "rice_base",
   "rice_harvest",
   "rice_sky",
   "rice_panda",
   "rice_cat",
   "rice_ergui",
   "rice_eater",
   "rice_charm",
   "gift_surprise",
   "gift_prank",
   "rende_shield",
   "rice_energy",
   "rice_big",
   "mung_pet",
   "rice_sniper",
   "rice_twin",
   "rice_frost",
   "rice_thunder",
   "rice_flame",
   "rice_melee",
   "rice_mortar",
   "rice_gravity",
   "rice_bank",
   "rice_lighthouse",
   "rice_armor",
   "rice_spring",
   "rice_stun",
   "rice_poison",
   "rice_root",
   "rice_barrage",
   "rice_idol"
  ],
  "startSun": 100,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": {
   "id": "drill_run",
   "title": "跑操催命鼓",
   "interval": 18,
   "short": "哨声一响，全场绿豆冲刺 3 秒",
   "guide": "郝严的哨子随时会响。哨响后 1 秒，全场绿豆移速 ×2，持续 3 秒。\n听到“跑操”就准备挨打，或者提前上冰红茶藤减速。"
  },
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_runner",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 78,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 98,
    "name": "第五波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 118,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 55,
     "section": "中段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 70,
   "score": 300
  },
  "rareBoss": true,
  "_script": "# 《神农大战绿豆》L06 · 十分钟一千公里\n# 第四幕 · 大课间 ｜ 场景 track ｜ 敌人含 mung_ghost / mung_runner ｜ 中段 t=55\n# 机制：跑操催命鼓，哨响后全场绿豆冲刺 3 秒\n# 原著场景 4-1 / 4-2：跑操广播 / 五人各显神通 / 郝严加跑 / 嘉豪大赛规则\n# 梗：跑不完就加跑、反方向不算跑、10:0、免跑证明、精神上跑完也算跑\n\n=== 开场 ===\n@bg track\n@bgm tense\n系统：福中特色跑操，现在开始。十分钟，一千公里。\n泰阁：一千公里？十分钟？\n封蓝：这不可能。\n乌珠（睁眼）：可能。跑步的是脚，不是数学。\n旁白：英语课拖堂七分钟。他们冲下楼时，操场上只剩 226 班没集合。\n郝严（拿秒表）：226 班，迟到。\n泰阁：是英语老师拖堂！\n郝严：那你去跟英语老师说。跑不完就加跑。\n旁白：五个人开始各显神通。\n乌珠（四肢着地，双击前进键）：zzzzzz。\n旁白：他跑得最快，也撞翻了 236 班的队伍。多米诺骨牌一直倒到校长。\n郝严：乌珠，你撞人了。\n乌珠（睁眼）：是风撞的。我跑出来的。\n旁白：黄车第三圈摔了一跤。右手，第 48 次骨折。\n泰阁（掏本子）：记上。\n黄车（扶着手）：10:0。\n泰阁：手都断了还 10:0？\n黄车：骨折是身体的事，10:0 是精神的事。\n旁白：神农站在阳光下，闭上眼。\n神农：我在长高。光合作用。\n泰阁：现在？\n神农：体检的时候，我比入学高了 0.3 厘米。\n郝严：0.3 厘米不算跑。\n封蓝（递纸）：《免跑证明》。\n郝严（看了一眼）：去年的。\n封蓝：去年也是免跑。\n郝严：去年你不在福中。\n旁白：泰阁没有科技，没有鸡，没有火箭，没有睡。他就是跑。\n旁白：跑得最标准，呼吸最均匀。他跑进了前三。\n郝严：泰阁，你跑的是反方向。\n泰阁：反方向也能进前三？\n郝严：反方向不算跑，算加跑。\n旁白：霍华四肢着地跑过，被校长表扬。他喊了一声“豪”，又被加了四十圈。\n黄车：嘉豪大赛。我跟你比。\n霍华：规则我定。输的人，请全宿舍喝冰红茶。\n黄车：行。\n霍华：赢的人，也要请。\n黄车：凭什么？\n霍华：因为赢的人是我。\n旁白：队伍里多了一些不该有的人。它们穿着校服，跑姿整齐得可怕。\n神农：第三排那个，跑姿不对。\n封蓝：那是绿豆。杰合鸟混进来的。\n泰阁：它们来跑步？\n封蓝：它们来抢跑道。跑道下面是土。\n旁白：野猪从器材室后面冲出来，顶着推车，加入队伍。\n封蓝：那是我们的推车。\n@battle\n\n=== 中段 ===\n@sfx whistle\n@shake\n旁白：哨声一响，全场安静。然后所有绿豆同时加速。\n泰阁：它们怎么变快了？\n封蓝：跑操催命鼓。郝严的哨子，对它们也管用。\n旁白：神农在跑道上插下一株水稻。水稻开始长。\n神农：它长出了两条腿。\n泰阁：水稻不该长腿。\n神农：跑操的水稻，应该长腿。\n旁白：绿豆冲到了第一排。泰阁站在最前面。\n泰阁：我为什么要站第一排？\n封蓝：因为王大说你最高。\n泰阁：黄车不高！\n封蓝：他骨折，显得高。\n郝严：跑不完就加跑。加跑也是跑。\n泰阁：这是福中唯一一次讲道理。\n封蓝：因为它对教官有利。\n@battle\n\n=== 胜利 ===\n@bgm sad\n旁白：跑操解散。郝严把扣分单拍在办公室的桌上。\n郝严：201 宿舍，本周扣分，一百分。\n泰阁：满分一百，我们负多少？\n郝严：零。因为你们已经扣完了。\n王大（坐在桌子后面）：明天，叫家长。全部。\n泰阁：叫谁？\n王大：你们的家长。\n黄车：我家长在光之国。\n封蓝：我家长在宇宙反贪局。\n神农：我家长是水稻。\n泰阁：……我家长是奥特之父。\n旁白：王大在本子上写了四个字。家长未到。\n\n=== 失败 ===\n@bgm sad\n旁白：一千公里没跑完。其实一米都没跑完，操场只有四百米。\n郝严：加跑。加到跑操结束。\n封蓝：现在是什么时候？\n郝严：跑操结束的时候。\n封蓝：那不就是现在？\n郝严：不。是刚才。\n泰阁：这个要赔多少钱？\n",
  "_folder": "L06_track"
 },
 {
  "id": "L07",
  "index": 7,
  "chapter": "第四幕 · 大课间",
  "title": "我不能让任何人豪过我",
  "subtitle": "10:0",
  "scene": "classroom_gold",
  "weather": "clear",
  "bgm": "tense",
  "difficulty": 3,
  "hpScale": 1.08,
  "dmgScale": 0.98,
  "speedScale": 1.0,
  "tagline": "霍华的糖气会平等地袭击每一个人，包括王大，也包括你的水稻。",
  "brief": "糖气一弥漫，全场水稻攻速下降 30%，绿豆却越糖越兴奋。\n趁糖气散去的空档集火，别在雾里硬拼。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun",
   "boar_rider",
   "rice_gundam",
   "rice_base",
   "rice_harvest",
   "rice_sky",
   "rice_panda",
   "rice_cat",
   "rice_ergui",
   "rice_eater",
   "rice_charm",
   "gift_surprise",
   "gift_prank",
   "rende_shield",
   "rice_energy",
   "rice_big",
   "mung_pet",
   "rice_sniper",
   "rice_twin",
   "rice_frost",
   "rice_thunder",
   "rice_flame",
   "rice_melee",
   "rice_mortar",
   "rice_gravity",
   "rice_bank",
   "rice_lighthouse",
   "rice_armor",
   "rice_spring",
   "rice_stun",
   "rice_poison",
   "rice_root",
   "rice_barrage",
   "rice_idol"
  ],
  "startSun": 100,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": {
   "id": "sugar_fog",
   "title": "糖气弥漫",
   "interval": 20,
   "duration": 6,
   "short": "糖气每 20 秒弥漫一次，水稻攻速 -30%",
   "guide": "霍华越糖越强，糖气平等地袭击每一个人。\n糖气弥漫的 6 秒里水稻攻速 -30%，绿豆不受影响。撑过去就好。"
  },
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 78,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 98,
    "name": "第五波",
    "big": false,
    "units": [
     {
      "z": "mung_runner",
      "n": 4,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 118,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 4,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 2,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 50,
     "section": "中段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 70,
   "score": 340
  },
  "rareBoss": true,
  "_script": "# L07 · 嘉豪大赛 · 糖气弥漫\n# 场景：226 班教室（金色）｜敌人：绿豆军团｜机制：糖气每 20 秒弥漫 6 秒\n# 原著梗：嘉豪大赛临时规则、黄金马桶、破损圣杯、究极糖之气蛹、自由王国领域、10:0\n\n=== 开场 ===\n@bg classroom_gold\n@bgm tense\n旁白：226 班的课间只有十分钟，他们用它办了一场嘉豪大赛。\n霍华（站上课桌）：规则现场定。一，每人展示一次“豪”。二，泰阁打分。\n泰阁：……我打满分。\n霍华：三，输的人请全宿舍喝冰红茶。\n黄车：为什么是冰红茶？\n霍华：因为你会输。\n霍华：四，我加的。赢的人也要请。\n黄车：为什么？\n霍华：因为赢的人是我。\n泰阁（在本子上记）：这很福中。\n旁白：霍华一脚踩上黄金马桶。纯金，能滑行，圈上镶钻。\n黄车：马桶怎么在教室？\n霍华：从宿舍推来的，路上撞翻两个打饭窗口。\n泰阁：那是食堂窗口。\n霍华：所以我先去的食堂。\n旁白：马桶在果冻一样的地面上滑出去两米，停住。\n霍华（举杯）：破损圣杯。缺口是我自己磕的。\n黄车：为什么磕？\n霍华：完美的圣杯，不配装福中的水。\n霍华（歪头喝水，水顺着脖子流下）：喝也得歪着头。缺口是战绩。\n霍华（裹进被子，只露脑袋）：究极糖之气蛹。我在里面思考，也在里面发光。\n霍华：最后一件。自由王国领域。\n泰阁：什么领域？\n霍华：地面变果冻。\n旁白：地面真的变成了果冻，所有人脚底开始打滑。\n泰阁（扶着桌子）：这不合物理。\n霍华：在我领域里，只有我站得稳。\n黄车：为什么？\n霍华：我的马桶有轮子。轮子不打滑。\n黄车（甩掉校服外套）：蓝衣空中型。\n旁白：黄车浮起三十厘米，脚不沾地。\n黄车：我 chua！\n霍华：圣杯发球。\n旁白：金光擦过黄车，在墙上烧出一个“豪”字。\n黄车（甩掉蓝衣，露出黄衣）：黄衣闪耀型。\n黄车：身为黄车，我不能让任何人豪过我！\n霍华：那就坐上来。比谁坐得久。\n黄车：10:0。\n旁白：两个人并排坐在黄金马桶上，谁也不起来。\n霍华（张开双臂）：糖气，平等地袭击每一个人。\n@sfx magic\n旁白：空气里泛起甜味，甜到发腻。\n封蓝（后退三步）：糖。浓糖。\n霍华：包括王大。\n泰阁：你敢袭击王大？\n霍华：糖气不认识职务。\n@sfx pig\n旁白：走廊深处传来一声猪叫，糖雾里涌出一片绿色。\n杰合鸟（雾外）：福中这块地，我承包了。从今天起改种绿豆。\n神农（握紧拖把）：我要种水稻！\n@battle\n\n=== 中段 ===\n@shake\n@sfx magic\n旁白：第二波糖气比第一波更甜。\n泰阁（腿软）：我血糖在涨。\n封蓝（拉开四次元口袋）：胰岛素，几亿箱。\n泰阁：几亿箱？\n封蓝：他太甜了，我早就备了。\n泰阁：你哪来的钱？\n封蓝：校门安检判我是“移动仓储”。\n旁白：全教室一人一支，乌珠睡着也被扎了一针。\n乌珠（睡着）：……甜的。\n神农（举着一株水稻）：我的水稻也甜了。\n泰阁：水稻不能打胰岛素。\n神农：水稻也需要降糖。\n旁白：糖雾散了一半，门被推开。\n王大（扶着门框，脸色发白）：谁的糖？\n霍华：大家的。\n王大：……全部听课一万节。\n霍华：包括您吗？\n王大：……包括我。\n@battle\n\n=== 胜利 ===\n@bgm school\n泰阁：结束了。\n黄车：10:0。\n霍华：我们明明是平的。\n黄车：你输了。\n霍华：凭什么？\n黄车：你先站起来的。\n霍华：我是去拿冰红茶。\n泰阁：所以谁请客？\n霍华：输的人请全宿舍喝冰红茶。\n黄车：赢的人也要请。\n泰阁：那不就是六个人都请？\n封蓝（掏出账本）：六个人请六个人，三十六瓶。\n泰阁：喝得完吗？\n黄车：喝不完可以存。\n\n=== 失败 ===\n@bgm sad\n旁白：糖气散尽，水稻全倒了。\n泰阁：这个要赔多少钱？\n封蓝：天花板一块，马桶不算钱。\n神农（蹲在地上）：水稻不算钱。水稻是命。\n泰阁：那命怎么赔？\n神农：赔一株新的。\n",
  "_folder": "L07_jiahao"
 },
 {
  "id": "L08",
  "index": 8,
  "chapter": "第五幕 · 食堂风云",
  "title": "水稻与绿豆的战争",
  "subtitle": "你个乐子！",
  "scene": "canteen",
  "weather": "clear",
  "bgm": "tense",
  "difficulty": 4,
  "hpScale": 1.2,
  "dmgScale": 1.05,
  "speedScale": 1.0,
  "tagline": "杰合鸟端着一碗绿豆粥，站在食堂中央：哟，这不是种水稻的吗？",
  "brief": "神威绿豆出场自带猪叫。它虚化的 3 秒里免伤，但野猪推车照样能送它走。\n它会让整行水稻“红温”——攻速 +200%，但红温两次的水稻会直接烧死。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner",
   "mung_shenwei"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun",
   "boar_rider",
   "rice_gundam",
   "rice_base",
   "rice_harvest",
   "rice_sky",
   "rice_panda",
   "rice_cat",
   "rice_ergui",
   "rice_eater",
   "rice_charm",
   "gift_surprise",
   "gift_prank",
   "rende_shield",
   "rice_energy",
   "rice_big",
   "mung_pet",
   "rice_sniper",
   "rice_twin",
   "rice_frost",
   "rice_thunder",
   "rice_flame",
   "rice_melee",
   "rice_mortar",
   "rice_gravity",
   "rice_bank",
   "rice_lighthouse",
   "rice_armor",
   "rice_spring",
   "rice_stun",
   "rice_poison",
   "rice_root",
   "rice_barrage",
   "rice_idol"
  ],
  "startSun": 125,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": null,
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 1,
      "row": "random"
     }
    ]
   },
   {
    "t": 56,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 84,
    "name": "神威绿豆来了",
    "big": false,
    "units": [
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 106,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 128,
    "name": "第五波",
    "big": false,
    "units": [
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 150,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 4,
      "row": "random"
     },
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 80,
     "section": "中段"
    },
    {
     "t": 140,
     "section": "后段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 80,
   "score": 420
  },
  "rareBoss": true,
  "_script": "# L08 · 食堂风云 · 你个乐子！\n# 场景：福中食堂二层｜敌人：绿豆军团 + 神威绿豆\n# 机制：神威绿豆自带猪叫，虚化 3 秒免伤；让整行水稻“红温”，红温两次会死\n# 原著梗：人均肉量 0.3 克、悲伤的味道、水稻 vs 绿豆骂战、稻浪十三枪、还挺好吃\n\n=== 开场 ===\n@bg canteen\n@bgm tense\n旁白：福中食堂二层的队伍，是福中最长的队伍。长到你排到窗口时，已经忘了为什么吃饭。\n泰阁：我算过了，人均肉量零点三克。\n封蓝：我算了三种插队方案，失败率都是百分之百。\n黄车：冰红茶还剩三瓶。今天喝两瓶，留一瓶应急。\n泰阁：应急什么？\n黄车：应急没冰红茶。\n旁白：乌珠睡着了，前面的人走一步，他走一步，间距完美。\n旁白：这是福中十大未解之谜之一。\n神农（端着饭，尝了一口，热泪盈眶）：是我的水稻。\n泰阁：你怎么知道？\n神农：我种的水稻，有一种悲伤的味道。\n神农：它被我种死了，还要被你们吃。\n泰阁：那你还吃？\n神农：我吃的不是水稻，是它的遗志。\n泰阁（放下筷子）：我今天吃面。\n神农（把一只烤鸡摆上饭盒）：一只烤鸡，换一株水稻。\n封蓝：天降的烤鸡，一颗二十五，不找零。\n神农（站到食堂中央，张开双臂）：好啊，都在吃米饭。这就是神农的胜利。\n杰合鸟（背后）：来一碗绿豆粥！\n神农（转头）：绿豆。\n杰合鸟：水稻。\n神农：绿豆是杂粮。\n杰合鸟：水稻是主食。\n神农：主食才配叫粮食！\n杰合鸟：杂粮才健康！\n神农：水稻能养活十四亿人！\n杰合鸟：绿豆能解十四亿人的暑！\n杰合鸟（得意）：你个乐子！\n神农（唤出拖把）：水稻神枪。\n杰合鸟（唤出跳绳）：绿豆藤蔓。\n旁白：第一枪，打饭窗口的菜全扫到地上。\n旁白：第二枪，杰合鸟的绿豆粥翻了。\n旁白：第三枪，吊灯掉下来，砸在损失清单上。\n泰阁：别打了！这个要赔多少钱！\n旁白：第四枪到第十二枪，神农忘了，但每枪都打中东西。\n旁白：第十三枪，他对着地板，郑重地插下一株水稻。\n旁白：食堂一半是水稻，一半是绿豆。\n旁白：中间有个学生扒了两口，说了一句话。\n旁白：“还挺好吃。”\n旁白：神农和杰合鸟同时转头看他。\n旁白：“我是说，都好吃。”\n旁白：两人同时收手。这是唯一一次靠马屁平息的战争。\n@sfx pig\n旁白：一声猪叫从后厨传来，所有水稻同时抬头。\n泰阁：食堂为什么有猪？\n封蓝：不是猪。是神威绿豆。\n旁白：它虚化三秒，刀砍不进；虚化结束，整行水稻红温。\n泰阁：红温是好事？\n封蓝：攻速翻三倍。但红温两次，水稻会死。\n泰阁：……\n神农：那也只能种了。\n@battle\n\n=== 中段 ===\n@shake\n旁白：食堂中间裂成两半。一半水稻，一半绿豆。\n泰阁：我们为什么要跑？\n封蓝：因为我们是正常人。\n泰阁：正常人在福中能活多久？\n封蓝：三天。\n泰阁：我们来了几天？\n封蓝：一天。所以还剩两天。\n霍华（坐在黄金马桶上，端着破损圣杯）：你们跑什么？\n泰阁：食堂打仗了。水稻跟绿豆。\n霍华：那你们站哪边？\n泰阁：我们站门口。\n霍华（被一块绿豆糕砸中，站起来）：豪！\n旁白：又过了十分钟，泰阁的账本已经记了三页。\n泰阁（掏出本子）：玻璃三块六百，吊灯两个一千二。\n泰阁：餐桌八张两千四，蒸汽车间八千。\n泰阁：招牌重做一千。合计一万四千八百。\n封蓝：我赔。用“代赔偿”公司赔。\n泰阁：那叫庞氏骗局。\n封蓝：这叫福中特色教育金融。\n@battle\n\n=== 后段 ===\n@sfx pig\n旁白：第二只神威绿豆来了。猪叫比第一只响一倍。\n封蓝：它虚化的时候别打，打了也白打。\n泰阁：那什么时候打？\n封蓝：它虚化三次，会喘一次。\n神农：我等它喘。\n旁白：整行水稻开始发红，攻速翻了三倍。\n泰阁：红温了！两次就死！\n神农：死了也算种过。\n泰阁：这算哪门子农学？\n神农：这叫献祭。\n抖勺张（端着勺子）：孩子，多吃点。\n旁白：她抖掉了半勺。\n泰阁：阿姨，我们这是在打仗。\n抖勺张：打仗也要吃饱。\n旁白：她把剩下的半勺也抖掉了。\n@battle\n\n=== 胜利 ===\n@bgm school\n旁白：十二分钟后，食堂安静了。所有人都打累了。\n泰阁：一万四千八百。\n封蓝：我赔。用代赔偿公司，已经卖给 236 班了。\n泰阁：他们为什么买？\n封蓝：因为我说这是“福中官方指定赔偿基金”。\n泰阁：那不就是骗人？\n封蓝：这叫金融创新。\n@sfx bell\n旁白：王大推门进来，手里拿着《家长会签到表》。\n王大：谁干的？\n旁白：所有人指向神农、杰合鸟、黄车、胜喵。\n泰阁：我们没动手！\n王大：逃窜也是参与。\n王大：明天，叫家长。全部。\n\n=== 失败 ===\n@bgm sad\n旁白：食堂只剩汤。汤里漂着水稻和绿豆。\n泰阁：这个要赔多少钱？\n封蓝：已经赔不起了。\n神农（站在汤里）：我的水稻……\n泰阁：水稻没了。\n神农：不，水稻在汤里。\n",
  "_folder": "L08_canteen"
 },
 {
  "id": "L09",
  "index": 9,
  "chapter": "第五幕 · 食堂风云",
  "title": "冰红茶 vs coke",
  "subtitle": "三块五与三块",
  "scene": "canteen",
  "weather": "clear",
  "bgm": "tense",
  "difficulty": 4,
  "hpScale": 1.18,
  "dmgScale": 1.02,
  "speedScale": 1.0,
  "tagline": "胜喵把 coke 放在桌上，发出“咚”的一声。黄车感到一股强劲的战意。",
  "brief": "胜喵体内热量极高，每隔一阵会喷射蒸汽，烫伤一整片水稻。\n它记不住你的名字，但它记得每一株水稻的位置。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner",
   "mung_shenwei",
   "shengmiao"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun",
   "boar_rider",
   "rice_gundam",
   "rice_base",
   "rice_harvest",
   "rice_sky",
   "rice_panda",
   "rice_cat",
   "rice_ergui",
   "rice_eater",
   "rice_charm",
   "gift_surprise",
   "gift_prank",
   "rende_shield",
   "rice_energy",
   "rice_big",
   "mung_pet",
   "rice_sniper",
   "rice_twin",
   "rice_frost",
   "rice_thunder",
   "rice_flame",
   "rice_melee",
   "rice_mortar",
   "rice_gravity",
   "rice_bank",
   "rice_lighthouse",
   "rice_armor",
   "rice_spring",
   "rice_stun",
   "rice_poison",
   "rice_root",
   "rice_barrage",
   "rice_idol"
  ],
  "startSun": 125,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": {
   "id": "steam_heat",
   "title": "胜喵的蒸汽",
   "interval": 16,
   "short": "每隔一阵，随机两三株水稻被蒸汽烫伤",
   "guide": "胜喵的体热会把空气烧成蒸汽。每 16 秒，随机 3 株水稻受到 40 点烫伤并被蒸汽遮蔽。\n多修一些便宜的城墙，别把鸡蛋放在一个格子里。"
  },
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 80,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 102,
    "name": "胜喵登场",
    "big": false,
    "units": [
     {
      "z": "shengmiao",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 124,
    "name": "第五波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 146,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "shengmiao",
      "n": 1,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 95,
     "section": "中段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 80,
   "score": 480
  },
  "rareBoss": true,
  "_script": "# L09 · 冰红茶 vs coke · 三块五与三块\n# 场景：福中食堂二层｜敌人：绿豆军团 + 神威绿豆 + 胜喵\n# 机制：胜喵的蒸汽每 16 秒随机烫伤 3 株水稻\n# 原著梗：黄牛/黄包车、胜哥牛B、是胜喵、冰红茶是信仰、福中哪有汉堡、超光速后嗜睡三十小时\n\n=== 开场 ===\n@bg canteen\n@bgm tense\n旁白：黄车坐在食堂角落，一口冰红茶，一口饭。\n旁白：食堂的饭很难吃。但他有冰红茶。\n胜喵（端着 coke 坐下）：你好，你是……\n黄车：黄车。\n胜喵：黄……黄牛？\n黄车：黄车。\n胜喵：黄包车？\n黄车：黄车！\n胜喵：哦，黄车。\n旁白：三秒后。\n胜喵：对了，你叫什么来着？\n黄车：……\n旁白：胜喵记不住名字。他记得脸，记得声音，记得你喝什么。\n旁白：然后，胜喵的被动触发了。\n黄车（不由自主）：胜哥牛B！\n胜喵：是胜喵！！！\n黄车：为什么我会喊？\n胜喵：这是被动。第一次见我的人都会喊。\n黄车：第二次呢？\n胜喵：还会喊。因为你不记得我。\n黄车：我记得你。\n胜喵：那我叫什么？\n黄车：……胜哥牛B。\n胜喵：是胜喵！！！\n黄车：冰红茶是信仰。\n胜喵：coke 是真理。\n黄车：冰红茶三块五。\n胜喵：coke 三块。\n黄车：……\n黄车：冰红茶可以配馒头。\n胜喵：coke 可以配汉堡。\n黄车：福中哪有汉堡？\n胜喵：所以我配馒头。\n旁白：辩论到第七回合，两人都忘了在吵什么，但谁也没停。\n旁白：黄车的豪气爆发，头发竖了起来。\n旁白：胜喵的蒸汽爆发，整个人冒白烟。\n泰阁（远处）：食堂变成桑拿房了！\n@sfx boom\n旁白：热气把天花板的水珠全蒸下来，滴进饭里。\n泰阁：这蒸汽是用来打仗的？\n封蓝：不，是用来抢鸡腿的。\n旁白：胜喵为了最后一个鸡腿，用了超光速。\n旁白：副作用是嗜睡三十小时。他睡成了猫干。\n泰阁：人怎么睡成一块抹布？\n@sfx pig\n旁白：热浪外面，响起了整齐的脚步声。\n泰阁：什么声音？\n封蓝：绿豆。热浪把它们的休眠层打开了。\n杰合鸟（远处的喇叭）：趁热，上。\n神农（拎起拖把）：食堂的地，我今天就种。\n@battle\n\n=== 中段 ===\n@sfx boom\n旁白：第二波热气顶开了天花板。\n泰阁：整个食堂像蒸笼。\n封蓝：我算出室内温度六十三度。\n泰阁：人在六十三度里会熟。\n封蓝：水稻也会。\n神农：水稻不怕热。\n泰阁：水稻会熟。\n神农：熟了也是稻。\n旁白：胜喵醒了半秒，冒出一股白烟，又睡了。\n泰阁：他还没打完就睡？\n封蓝：超光速的副作用，三十小时。\n泰阁：我们等三十小时？\n封蓝：不等。绿豆不等。\n泰阁：那怎么办？\n封蓝：把他的鸡腿留着。\n旁白：蒸笼里，水稻被烫得发红，绿豆却越热越快。\n泰阁：为什么它们不熟？\n封蓝：因为绿豆汤是凉的。\n泰阁：……这算什么道理。\n@battle\n\n=== 胜利 ===\n@bgm school\n@sfx bell\n旁白：第二天早上，食堂换了新招牌。\n泰阁：念一下。\n封蓝：“水稻绿豆冰红茶 coke 综合食堂”。\n泰阁：谁写的？\n封蓝：胜喵。\n泰阁：他记得这几个字？\n封蓝：他记得每样东西的味道，就是不记得人。\n泰阁：重做费多少？\n封蓝：一千。\n泰阁：一个字两百？\n封蓝：不。字太多，按行算。\n泰阁：那胜喵那份谁出？\n封蓝：记在他账上。他醒了自己会忘。\n\n=== 失败 ===\n@bgm sad\n旁白：招牌没换成，食堂先塌了一半。\n泰阁：这个要赔多少？\n封蓝：一千……加一个食堂。\n神农（从汤里抬起头）：水稻还在。\n泰阁：水稻也熟了。\n",
  "_folder": "L09_cola"
 },
 {
  "id": "L10",
  "index": 10,
  "chapter": "第六幕 · 晚自习",
  "title": "六摩尔试卷",
  "subtitle": "约两万光年",
  "scene": "classroom",
  "weather": "clear",
  "bgm": "tense",
  "difficulty": 5,
  "hpScale": 1.3,
  "dmgScale": 1.1,
  "speedScale": 1.0,
  "tagline": "黑板上写着今天的作业：每科一摩尔，合计六摩尔。请按“米”领取。",
  "brief": "雷霆烧刚大风车大绿豆——扛着一整捆试卷走路，砸下来的那一下能直接碾碎水稻。\n它不会吃，它只会砸。请用城墙骗它出手。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner",
   "mung_shenwei",
   "mung_giant"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun",
   "boar_rider",
   "rice_gundam",
   "rice_base",
   "rice_harvest",
   "rice_sky",
   "rice_panda",
   "rice_cat",
   "rice_ergui",
   "rice_eater",
   "rice_charm",
   "gift_surprise",
   "gift_prank",
   "rende_shield",
   "rice_energy",
   "rice_big",
   "mung_pet",
   "rice_sniper",
   "rice_twin",
   "rice_frost",
   "rice_thunder",
   "rice_flame",
   "rice_melee",
   "rice_mortar",
   "rice_gravity",
   "rice_bank",
   "rice_lighthouse",
   "rice_armor",
   "rice_spring",
   "rice_stun",
   "rice_poison",
   "rice_root",
   "rice_barrage",
   "rice_idol"
  ],
  "startSun": 150,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": {
   "id": "wang_relative",
   "title": "王大相对论",
   "interval": 15,
   "duration": 6,
   "short": "每 15 秒，一行水稻被宣布“你们不行”，攻击 -40%",
   "guide": "王大的相对论：无论你打得好不好，结论永远指向“你们不行”。\n每 15 秒随机一行水稻攻击 -40%，持续 6 秒。别把主力全堆在一行。"
  },
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 82,
    "name": "大风车登场",
    "big": false,
    "units": [
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 104,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 126,
    "name": "第五波",
    "big": false,
    "units": [
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 148,
    "name": "第六波",
    "big": false,
    "units": [
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 170,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     }
    ]
   }
  ],
  "boss": null,
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 76,
     "section": "中段"
    },
    {
     "t": 160,
     "section": "后段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 100,
   "score": 560
  },
  "rareBoss": true,
  "_script": "# L10 · 六摩尔试卷 · 约两万光年\n# 场景：226 班教室｜敌人：绿豆军团 + 雷霆烧刚大风车大绿豆\n# 机制：王大相对论每 15 秒宣布一行水稻“你们不行”，攻击 -40%\n# 原著梗：6 mol、一米三千张、两万光年、B 最像“豪”、98% 正确率、试卷种水稻\n\n=== 开场 ===\n@bg classroom\n@bgm tense\n旁白：晚自习开始。黑板上写着一行字。\n旁白：不是王大写的，是数学课代表乌珠写的。写完他就睡着了。\n泰阁：语文、数学、英语、物理、化学、生物，各一摩尔。\n泰阁：合计六摩尔。\n封蓝：一摩尔是多少张？\n泰阁：六点零二乘十的二十三次方张。请按“米”领取，一米约三千张。\n封蓝：那六摩尔是多少米？\n泰阁（按计算器）：约两乘十的二十次方米，约两万光年。\n黄车：所以今晚要写两万光年的试卷？\n泰阁：不用。因为试卷还没印出来。\n泰阁：这是目标。一个我们永远达不到的目标。\n封蓝：这样王大就永远有理。\n旁白：教室安静下来。六个人，六种做法。\n旁白：泰阁认真做，做到第三张，开始算要写到几点。\n泰阁：算出来是“高考之后”。\n旁白：封蓝掏出答案生成器，十分钟做完六科。\n封蓝（对着手机）：客服态度好，发货快，答案准确率百分之百。\n封蓝：给答案生成器写用户评价。写了三十七条，全部五星。\n泰阁：因为你就是卖家。\n旁白：黄车用剑气扫选择题，答题卡全涂“B”。\n泰阁：为什么是 B？\n黄车：B 最像“豪”。\n泰阁：哪像？\n黄车：两个圈。一个起点，一个终点。\n泰阁：那你的答案全错。\n黄车：错的是答案，不是我。\n旁白：乌珠睡着，笔自己在动，正确率百分之九十八。\n泰阁：剩下百分之二呢？\n封蓝：他故意错的。满分太显眼。\n旁白：神农在试卷背面种水稻。试卷吸水，六科都发芽。\n神农：语文卷长得最高，因为纸最软，字最多。\n泰阁：你的立意比我的作文高。\n旁白：霍华一边写卷子，一边管理三千人的自由王国。\n霍华：群里在讨论怎么让王大放假。\n霍华：结果是没有办法。除非王大自己想放。\n泰阁：那怎么办？\n霍华：等。\n泰阁：等什么？\n霍华：等王大退休。我把这条置顶了。\n封蓝（把野猪套上推车）：野猪推车。它只踩绿豆，不踩水稻。\n泰阁：它怎么分得清？\n@shake\n@sfx boom\n旁白：走廊的墙被撞开一个洞，一个东西扛着一整捆试卷走进来。\n泰阁：那是什么？\n封蓝：雷霆烧刚大风车大绿豆。\n泰阁：这名字谁起的？\n封蓝：它自己起的。它不会吃，只会砸。\n旁白：那捆试卷有两万光年那么厚。它扛得动。\n神农：它砸的是我的水稻吗？\n封蓝：不，它砸的是你的作业。\n@battle\n\n=== 中段 ===\n@shake\n@sfx boom\n旁白：大风车砸下第二下，教室的灯全灭了。\n泰阁：乌珠！\n旁白：乌珠被吵醒了。他睁开眼。\n旁白：全班安静。\n乌珠：吵什么？\n泰阁：绿豆。\n乌珠：几行？\n泰阁：五行。\n乌珠（看了一眼）：三行半。\n泰阁：……为什么是三行半？\n乌珠：有一行已经死了。\n泰阁：那我们守哪几行？\n乌珠：守你算得过来的那几行。\n旁白：他说完，又闭上眼。\n泰阁：等等，你还没说怎么办！\n乌珠：继续。\n旁白：全班继续。这是本季最快的一次指挥。\n@battle\n\n=== 后段 ===\n@shake\n旁白：第三只大风车倒下，试卷堆成了山。\n泰阁：我们把作业打完了？\n封蓝：没有。我们把作业堆高了。\n泰阁：有什么区别？\n封蓝：堆高了，王大会说我们没写完。\n旁白：教室广播响了。\n王大（广播）：你们不行。\n泰阁：我们打退了三只。\n王大（广播）：那是绿豆不行。你们还是不行。\n泰阁：……\n封蓝：这叫王大全等定理。\n泰阁：无论输入什么，输出都是“你们不行”。\n神农（在试卷山上插了一株水稻）：种在作业上，作业就是田。\n泰阁：这水稻能交作业吗？\n神农：能。它叫“卷面分”。\n@battle\n\n=== 胜利 ===\n@bgm school\n旁白：最后一只大风车倒了，试卷散了一地。\n泰阁（把笔一扔）：我不做了。\n封蓝：那笔是借的。\n泰阁：笔还你。作业不还。\n封蓝：作业本来就要交。\n泰阁：交给谁？\n封蓝：王大。\n泰阁：那你替我交。\n封蓝：行。代交作业基金，年化收益率十八点二五。\n泰阁：……\n旁白：于是六个人在试卷山上，各写了一行名字。\n旁白：神农写的是“水稻”，乌珠写的是“zzzzzz”。\n泰阁：这样算交了？\n封蓝：算。王大只看名字。\n\n=== 失败 ===\n@bgm sad\n旁白：大风车把最后一行水稻砸平了。\n泰阁：作业写不完了。\n封蓝：不是写不完。\n泰阁：那是什么？\n封蓝：是不会写。\n神农（抱着一沓湿试卷）：水稻也倒了。\n",
  "_folder": "L10_nightstudy"
 },
 {
  "id": "L11",
  "index": 11,
  "chapter": "第六幕 · 晚自习",
  "title": "全宇宙富豪大全",
  "subtitle": "十个银河系",
  "scene": "classroom",
  "weather": "clear",
  "bgm": "tense",
  "difficulty": 5,
  "hpScale": 1.18,
  "dmgScale": 1.02,
  "speedScale": 1.0,
  "tagline": "《全宇宙富豪大全》第一页：杰合鸟，宇宙第一绿豆生产大户，身价够买下十个银河系。",
  "brief": "杰合鸟会把绿豆当钱撒：一边撒绿豆小兵，一边用“身价”砸你。\n它的护盾被打破前几乎不掉血，先用高频率攻击刮盾。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner",
   "mung_shenwei",
   "mung_giant",
   "jieheniao"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun",
   "boar_rider",
   "rice_gundam",
   "rice_base",
   "rice_harvest",
   "rice_sky",
   "rice_panda",
   "rice_cat",
   "rice_ergui",
   "rice_eater",
   "rice_charm",
   "gift_surprise",
   "gift_prank",
   "rende_shield",
   "rice_energy",
   "rice_big",
   "mung_pet",
   "rice_sniper",
   "rice_twin",
   "rice_frost",
   "rice_thunder",
   "rice_flame",
   "rice_melee",
   "rice_mortar",
   "rice_gravity",
   "rice_bank",
   "rice_lighthouse",
   "rice_armor",
   "rice_spring",
   "rice_stun",
   "rice_poison",
   "rice_root",
   "rice_barrage",
   "rice_idol"
  ],
  "startSun": 175,
  "sunFirst": 4,
  "sunInterval": 9,
  "sunValue": 25,
  "mechanic": null,
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 78,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 100,
    "name": "杰合鸟登场",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 128,
    "name": "第五波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 150,
    "name": "第六波",
    "big": false,
    "units": [
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 172,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     }
    ]
   }
  ],
  "boss": {
   "id": "jieheniao",
   "name": "杰合鸟",
   "hp": 9000,
   "at": 100,
   "phases": 2
  },
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 96,
     "section": "中段"
    },
    {
     "t": 168,
     "section": "后段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 120,
   "score": 800
  },
  "rareBoss": true,
  "_script": "# L11 · 全宇宙富豪大全 · 十个银河系\n# 场景：226 班教室｜敌人：绿豆军团 + 杰合鸟（Boss）\n# 机制：杰合鸟把绿豆当钱撒，破盾前几乎不掉血\n# 原著梗：金色的“富”字、身价十个银河系、月薪五颗星球、一百六十六亿年、\n#         这都是人民的资产、半天二十四小时、各人榜单、明天叫家长全部\n\n=== 开场 ===\n@bg classroom\n@bgm tense\n旁白：泰阁把笔一扔。那支笔在桌上弹了两下。\n泰阁：我不做了。\n封蓝：为什么？\n泰阁：两万光年。我一晚上写三米。\n旁白：他伸手去封蓝的四次元口袋掏纸巾。\n旁白：不是他掏的。是书自己掉出来的。很厚，封面一个金色的“富”字。\n泰阁：《全宇宙富豪大全》。\n泰阁（念小字）：封蓝出版社出版，封蓝印务印刷，封蓝阅读。连读者都是我？\n泰阁：杰合鸟，宇宙第一绿豆生产大户，身价够买下十个银河系。\n封蓝（头也不抬）：嗯。\n泰阁：那个中午跟我抢食堂的杰合鸟？\n封蓝：嗯。\n泰阁：同为种植物，怎么神农那么废物……\n神农（角落抬头）：我听到了。\n神农：我努力了。我种了八百万亩，全死了。\n泰阁：那是天灾。\n神农：我。\n泰阁（掏出计算器）：宇宙监狱总狱长，月薪五颗星球。\n泰阁：十个银河系，约一万亿颗星球。除以五，两千亿个月。\n泰阁：再除以十二，一百六十六亿年。\n泰阁：宇宙年龄才一百三十八亿年。我要干一点二个宇宙。\n封蓝：你算错了。\n泰阁：哪里错了？\n封蓝：星球不要钱，恒星才要钱。\n封蓝：你月薪五颗，是荒芜星球。他那是带生命的，贵一万倍。\n泰阁：……那我要干一万两千个宇宙。\n封蓝：你还要交税。宇宙所得税，百分之四十五。\n旁白：泰阁倒下了。缓过来之后，他开始找封蓝的名字。\n泰阁：封蓝……封蓝……没有。\n泰阁：宇宙第一大贪官，居然不在榜上？\n封蓝（点头）：对，我其实是清官来的。\n旁白：泰阁把书一合，恰好翻开扉页。扉页上只有一段字，比前面所有页加起来都长。\n泰阁（念扉页）：全宇宙首富，没有之一。\n封蓝：这都是人民的资产。\n封蓝：我只是代为保管，并且拥有一天二十五小时使用权而已。\n泰阁：一天只有二十四小时。\n封蓝：所以我说的是使用权，不是时间。\n泰阁：那你能把学费交了吗？\n封蓝：不能。资产在四次元空间，取出来要交税。\n泰阁：交给谁？\n封蓝：交给我。\n泰阁：那你把税免了。\n封蓝：不行。我是清官。\n@sfx coin\n旁白：门被踹开。杰合鸟站在门口，身后是一片绿豆。\n杰合鸟：逃税的，还钱。\n泰阁：谁逃税？\n杰合鸟：全宇宙。包括你。\n神农（站起来）：收绿豆税？\n杰合鸟：收水稻税。\n@battle\n\n=== 中段 ===\n@shake\n旁白：绿豆撞开窗户，像下雨一样落进教室。\n泰阁：它们拿什么砸我们？\n封蓝：账本。账本是最重的武器。\n杰合鸟（门口）：还钱。你买了书，作者是封蓝，债务人也是你。\n旁白：一本账本砸开《富豪大全》第八千页。\n黄车（抢过去）：先看我的。\n旁白：黄车，冰红茶销量第一。备注只有四个字，唯一买家。\n黄车：那是我凭本事欠的！\n封蓝：三千箱，账上记着。\n神农：我呢？\n旁白：神农，水稻产量零，净亏一亿一千七百七十三万。\n神农：那是我凭本事亏的！\n霍华：我呢？\n旁白：霍华，宇宙第一糖人，公共危害。备注建议常备胰岛素。\n霍华：这是夸我。\n乌珠（睡着）：我呢？\n旁白：书上写着——乌珠，醒着智商第一，睡着破坏力第一。不建议靠近。\n乌珠：……你奶奶的。\n@battle\n\n=== 后段 ===\n@shake\n旁白：杰合鸟的身价开始漏了，漏下来的都是账本。\n杰合鸟：我的资产，是你们的十万倍。\n泰阁：我的资产是负数。负数不怕打折。\n泰阁：那书上写我什么？\n旁白：最后一条——泰阁，月薪五颗星球，资产负数。\n封蓝：备注写着，其兄封蓝为全宇宙首富，本人拒绝承认。\n泰阁：我没有！\n封蓝：你看，你犹豫了。\n泰阁：我那是被你气的。\n封蓝：气也是一种感情。\n封蓝（翻开账本）：杰合鸟，应缴宇宙所得税，逾期四千七百年。\n杰合鸟（被账本砸中）：你个乐子！\n神农（插下水稻）：这一枪，两万光年。\n旁白：水稻从账本的纸缝里长出来，缠住了绿豆。\n@battle\n\n=== 胜利 ===\n@bgm school\n@sfx bell\n旁白：教室门被推开。王大站在门口，手里拿着一沓试卷。\n王大：晚自习，你们在干什么？\n旁白：全班齐声回答，在看《全宇宙富豪大全》。\n泰阁（把书递过去）：老师，您看看这个。\n旁白：王大翻了两页，翻到了自己的名字。\n旁白：那一页写着——王大，宇宙第一“你们不行”输出者。\n王大：这书谁写的？\n封蓝：我。\n王大：你写我？\n封蓝：我写的是宇宙。您只是宇宙的一部分。\n旁白：王大把书合上。\n王大：明天，叫家长。\n王大：全部。\n\n=== 失败 ===\n@bgm sad\n旁白：账本散了一地。教室的灯也灭了。\n泰阁：这个要赔多少钱？\n封蓝：不用赔。\n泰阁：为什么？\n封蓝：因为欠的钱比赔的钱多。\n神农（捧着书）：这一页还能种水稻吗？\n",
  "_folder": "L11_fortune"
 },
 {
  "id": "L12",
  "index": 12,
  "chapter": "终幕 · 决战疯癫之巅",
  "title": "决战疯癫之巅！",
  "subtitle": "明天，叫家长。全部。",
  "scene": "rooftop",
  "weather": "rain",
  "bgm": "boss",
  "difficulty": 6,
  "hpScale": 1.4,
  "dmgScale": 1.2,
  "speedScale": 1.0,
  "tagline": "天台上风很大，雨很冷。王大说：明天，叫家长。全部。",
  "brief": "绿豆博士站在天台边缘，手里拿着一沓试卷和一根避雷针。\n它会召唤天雷劈你的水稻——听雷声，提前换位。\n这是最后一关，输了就要复读。",
  "enemies": [
   "mung_grunt",
   "mung_pot",
   "mung_ghost",
   "mung_runner",
   "mung_shenwei",
   "mung_giant",
   "mung_doctor"
  ],
  "seeds": [
   "rice_shooter",
   "rice_altar",
   "rice_wall",
   "rice_cannon",
   "ice_tea_vine",
   "rice_mine",
   "mung_lobber",
   "rice_wave",
   "rice_spear",
   "rice_sun",
   "boar_rider",
   "rice_gundam",
   "rice_base",
   "rice_harvest",
   "rice_sky",
   "rice_panda",
   "rice_cat",
   "rice_ergui",
   "rice_eater",
   "rice_charm",
   "gift_surprise",
   "gift_prank",
   "rende_shield",
   "rice_energy",
   "rice_big",
   "mung_pet",
   "rice_sniper",
   "rice_twin",
   "rice_frost",
   "rice_thunder",
   "rice_flame",
   "rice_melee",
   "rice_mortar",
   "rice_gravity",
   "rice_bank",
   "rice_lighthouse",
   "rice_armor",
   "rice_spring",
   "rice_stun",
   "rice_poison",
   "rice_root",
   "rice_barrage",
   "rice_idol"
  ],
  "startSun": 200,
  "sunFirst": 4,
  "sunInterval": 8,
  "sunValue": 25,
  "mechanic": {
   "id": "storm",
   "title": "疯癫之巅",
   "interval": 9,
   "short": "雷雨天：天雷随机劈水稻，打雷有音效",
   "guide": "天台的雷专劈水稻。每隔 9 秒，一道雷随机落在一格，劈掉那片水稻一大截血。\n雷只劈水稻，不劈绿豆——这就是它的不讲武德。"
  },
  "waves": [
   {
    "t": 8,
    "name": "第一波",
    "big": false,
    "units": [
     {
      "z": "mung_grunt",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 24,
    "name": "第二波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 40,
    "name": "第三波",
    "big": false,
    "units": [
     {
      "z": "mung_runner",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 58,
    "name": "一大波",
    "big": true,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_grunt",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 82,
    "name": "第四波",
    "big": false,
    "units": [
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 106,
    "name": "第五波",
    "big": false,
    "units": [
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 130,
    "name": "决战疯癫之巅",
    "big": false,
    "units": [
     {
      "z": "mung_ghost",
      "n": 2,
      "row": "random"
     }
    ]
   },
   {
    "t": 160,
    "name": "第六波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 3,
      "row": "random"
     },
     {
      "z": "mung_runner",
      "n": 4,
      "row": "random"
     }
    ]
   },
   {
    "t": 190,
    "name": "第七波",
    "big": false,
    "units": [
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_ghost",
      "n": 3,
      "row": "random"
     }
    ]
   },
   {
    "t": 220,
    "name": "最后一波",
    "big": false,
    "units": [
     {
      "z": "mung_pot",
      "n": 4,
      "row": "random"
     },
     {
      "z": "mung_giant",
      "n": 1,
      "row": "random"
     },
     {
      "z": "mung_shenwei",
      "n": 1,
      "row": "random"
     }
    ]
   }
  ],
  "boss": {
   "id": "mung_doctor",
   "name": "绿豆博士",
   "hp": 14000,
   "at": 130,
   "phases": 3
  },
  "dialog": {
   "intro": "开场",
   "beats": [
    {
     "t": 60,
     "section": "中段"
    },
    {
     "t": 128,
     "section": "决战"
    },
    {
     "t": 195,
     "section": "后段"
    }
   ],
   "win": "胜利",
   "lose": "失败"
  },
  "reward": {
   "sun": 200,
   "score": 1500
  },
  "rareBoss": true,
  "_script": "# L12 · 决战疯癫之巅！· 明天，叫家长。全部。\n# 场景：教学楼天台（雷雨）｜敌人：绿豆军团 + 绿豆博士（Boss，14000 血，三阶段）\n# 机制：雷雨天，天雷每 9 秒随机劈水稻\n# 原著梗：叫家长、家长在光之国/宇宙反贪局/睡觉/水稻、王大基金、鸭蛋孵化、\n#         五人合力、豪！！！\n\n=== 开场 ===\n@bg rooftop\n@bgm boss\n@rain on\n@sfx thunder\n@flash\n旁白：天台上的风很大。雨是斜着下的。\n旁白：六个人站在栏杆边。王大站在门口。\n王大：明天，叫家长。全部。\n泰阁：老师，家长来不了。\n王大：为什么？\n泰阁：有的在光之国，有的在宇宙反贪局。\n封蓝：有的在四次元空间。\n乌珠（睡着）：有的在睡觉。\n神农：我家长是水稻。\n王大：我知道。\n旁白：王大从口袋里掏出一张纸。\n王大：所以我没等他们。\n泰阁：那您等什么？\n王大：等它。\n@sfx thunder\n@flash\n旁白：天台另一头，有什么东西在雷里站起来。\n旁白：很高。比避雷针还高。\n黄车：那是什么？\n王大：我的作品。\n王大：用“王大基金”养的。\n泰阁：王大基金不是用来帮助困难学生的吗？\n王大：对。它是困难本身。\n旁白：那东西往前一步，天台震了一下。\n旁白：它身上有绿豆，有试卷，有一根避雷针。\n旁白：还有历届复读生的执念。\n霍华：它穿着校服。\n封蓝：那是二十届的校服，缝在一起。\n泰阁：所以它是……\n王大：绿豆博士。\n绿豆博士（声音像广播）：实验记录，第七千三百次。\n绿豆博士：实验对象——226 班全体。\n绿豆博士：对照组——历届复读生。\n绿豆博士：结论——你们不行。\n泰阁：……这个结论我熟。\n神农（往前一步）：它把我的水稻怎么了？\n绿豆博士：水稻不是实验品。水稻是变量。\n神农：那我是常量？\n绿豆博士：你是误差。\n泰阁：现在怎么办？\n黄车：打。\n黄车：10:0。\n封蓝：这又不是比赛。\n黄车：那就算十一比零。\n泰阁：那根避雷针呢？\n王大：我插的。我怕它被雷劈。\n旁白：神农摸了摸兜里那颗鸭蛋。\n神农：再等等。它还没孵。\n@battle\n\n=== 中段 ===\n@sfx thunder\n@flash\n旁白：博士举起避雷针，云层翻了个身。\n绿豆博士：第一次施压测试。倒计时三秒。\n@shake\n旁白：一道雷落下来，劈在第三行水稻上。\n泰阁：劈的是水稻？\n封蓝：雷只劈水稻，不劈绿豆。\n泰阁：这不讲武德。\n封蓝：这叫实验设计。\n神农（冲过去扶）：它没事。它只是黑了。\n泰阁：黑了就是死了。\n神农：黑了还能长。换个格子，雷就找不到它。\n泰阁：雷是随机的。\n神农：那我把随机也种上。\n旁白：第二道雷落下来，劈在食堂的方向。\n泰阁（掏出计算器）：这一仗打完，要赔多少钱？\n封蓝：不用赔了。\n泰阁：为什么？\n封蓝：这是我们自己的学校。\n@battle\n\n=== 决战 ===\n@sfx thunder\n旁白：博士的半边身子已经化成绿豆，声音却更清楚了。\n绿豆博士：实验进入第二阶段。现在开始写讨论部分。\n绿豆博士：第一，样本量不足。只有六个人。\n绿豆博士：第二，对照组不服。他们复读了二十届。\n绿豆博士：我算不出你们为什么还在种。\n泰阁：因为不种就没有饭。\n绿豆博士：饭不是变量！饭是结果！\n神农：饭是我的水稻。\n绿豆博士：水稻是杂草。绿豆是结论。\n神农：那我把结论拔了。\n绿豆博士（声音拔高）：我复读了二十届！\n绿豆博士：二十届的水稻，全死了！\n神农：那这一届，就种活的。\n旁白：雨忽然停了半秒。所有人听见雷在换气。\n@battle\n\n=== 后段 ===\n旁白：雷声越来越近。博士举起避雷针，指向天台中央。\n绿豆博士：最后一次施压。这一次，不留对照。\n旁白：神农兜里的鸭蛋，裂了。\n神农（捧出鸭蛋）：它要出来了。它说它等不及了。\n旁白：蛋壳碎开，一只小鸡落在天台上，朝避雷针跑过去。\n泰阁：它去干什么？\n神农：它妈妈是水稻。它要去种。\n黄车（拔剑）：那我先上。10:0！\n乌珠（睁眼）：我算过了。避雷针的接地线，第三段。\n封蓝（拉开四次元口袋，牵出野猪推车）：家当全上。\n霍华（展开糖之气蛹与领域）：地面变果冻！\n泰阁（举起仁德盾）：我挡最后一下。\n旁白：小鸡跑上避雷针，啄断了第三段接地线。\n@sfx thunder\n@flash\n旁白：雷落下来时，没有找到地。它找到了博士手里的避雷针。\n@battle\n\n=== 胜利 ===\n@rain off\n@bgm school\n旁白：雨停了。天边裂开一道白，不是雷，是早上。雷声一层层退到后山后面。\n旁白：博士站在原地，慢慢变成一沓试卷。\n旁白：最上面那张写着六个铅笔字——你们可以走了。\n泰阁：……走了？\n神农（蹲下捡试卷）：它上面还沾着水稻。\n旁白：王大站在门口，很久没说话。\n王大：放假。\n霍华：放几天？\n王大：一天。\n霍华：一天也是放！\n霍华（振臂）：豪！！！\n旁白：全场跟着喊——豪！！！\n旁白：天亮了。第二季，月考，两周后。\n\n=== 失败 ===\n@bgm sad\n旁白：雨更大了。天台上的水稻全黑了。\n王大（撑伞）：复读一年。\n王大：学费、住宿费、伙食费、资料费、赔偿预备金。\n泰阁：……够。\n王大：够几个人的？\n泰阁：够一个人的。\n",
  "_folder": "L12_final"
 }
];
window.SG_LEVEL_FOLDERS = [
 "L01_gate",
 "L02_dorm",
 "L03_breakfast",
 "L04_backhill",
 "L05_classroom",
 "L06_track",
 "L07_jiahao",
 "L08_canteen",
 "L09_cola",
 "L10_nightstudy",
 "L11_fortune",
 "L12_final"
];