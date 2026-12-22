// GAOKAO 05:30 — 42-Quote Authentic Chinese Senior High Family, Teacher & Campus PA Pressure Stack
// Triggers whenever the player pauses / stands idle, waits on cooldowns, or tries to catch their breath,
// piling up to 3 overlapping WeChat / Parent-Group / Relative-Group / School-PA notifications at bottom-right!
// Pure ES module (zero DOM deps) so every trigger, stack escalation, and reply mechanic is unit-tested.

export const FAMILY_MESSAGES = [
  // === 1. 爸妈微信私聊 (Parents' Private WeChat Pressure — 14) ===
  {
    id: 'mom_whole_family', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '全家人的希望都压在你一个人身上，离高考没几天了，你可千万不能松懈啊！',
    en: 'The whole family’s hopes rest on your shoulders—don’t you dare slow down now!',
    replyCn: '知道了妈，在学了', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'dad_ten_years', channel: 'wechat', sender: '爸 · Dad', group: '微信消息', avatar: '👨', avatarBg: '#2563eb',
    cn: '我和你爸天天省吃俭用，连新衣服都舍不得买。你多考一分，全家少受十年罪！',
    en: 'We skipped new clothes and worked to the bone for you. Every extra point saves this family ten years of hardship!',
    replyCn: '放心吧，我在冲了', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'mom_sacrifice', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '我们为你付出了全部、牺牲了这么多，你要是考不好怎么对得起我们？',
    en: 'We sacrificed everything we had for you—how could you face us if you fail this exam?',
    replyCn: '我不会掉链子的', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'mom_for_your_good', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '妈妈这都是为了你好！现在对你严，总比以后落榜被社会踩在脚底下强！',
    en: 'Everything I say is for your own good! Being harsh now beats being trampled by society later!',
    replyCn: '知道了，没偷懒', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'mom_college_promise', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '咬咬牙熬过这几天！等考上大学你想怎么玩怎么玩，爸妈绝对不管你！',
    en: 'Just grit your teeth through this week! Once you make college, play all you want—we swear!',
    replyCn: '嗯，继续坚持', sanityCost: 2, resolveReadiness: 4,
  },
  {
    id: 'mom_duty', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '你吃穿不愁，家里最好的都紧着你，只要把成绩提上去就行了，你有什么资格喊累？',
    en: 'We gave you the best food and shelter—your only job is grades. What right do you have to feel tired?',
    replyCn: '不累，马上写题', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'dad_face_relatives', channel: 'wechat', sender: '爸 · Dad', group: '微信消息', avatar: '👨', avatarBg: '#2563eb',
    cn: '爸妈这辈子没多大能耐，全指望你翻身了。考不上好大学，我们在亲戚面前怎么抬头？',
    en: 'We never made it big ourselves—everything rests on you. If you miss a top college, how do we face the relatives?',
    replyCn: '明白爸，我去刷考点', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'dad_millions', channel: 'wechat', sender: '爸 · Dad', group: '微信消息', avatar: '👨', avatarBg: '#2563eb',
    cn: '全国几千万考生都在拼，人家怎么就能扛得住？就你金贵连高三都熬不起？',
    en: 'Millions of seniors are grinding right now. If they can endure it, why are you stopping to breathe?',
    replyCn: '能扛住，在跑了', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'dad_idle_check', channel: 'wechat', sender: '爸 · Dad', group: '微信消息', avatar: '👨', avatarBg: '#2563eb',
    cn: '怎么两秒没动静？是不是又在偷看手机发呆？高三一步落后，步步落后！',
    en: 'Stopped moving for two seconds? Checking your phone again? Fall one step behind and you fall forever!',
    replyCn: '没看手机，在冲刺', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'mom_other_kid', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '看看楼下人家小明，放学就刷题从不用催。你怎么非得拿鞭子抽才往前挪一步？',
    en: 'Look at Ming downstairs—he studies without being told once. Why do we have to whip you just to move?',
    replyCn: '收到妈，这就动起来', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'dad_tears_later', channel: 'wechat', sender: '爸 · Dad', group: '微信消息', avatar: '👨', avatarBg: '#2563eb',
    cn: '现在多流汗，以后少流泪！今天省下的每一分力气，将来进社会都要加倍还回来！',
    en: 'Sweat now, cry less later! Every ounce of effort you save today will cost you double tomorrow!',
    replyCn: '知道了，继续冲', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'mom_quiet_burden', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '你以为生活岁月静好，不过是爸妈在背后默默替你扛下了所有账单和卑微。',
    en: 'Your life only feels calm because Mom and Dad quietly swallow every bill and humiliation behind your back.',
    replyCn: '谢谢妈，我会努力', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'mom_rank_drop', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '这次模考怎么又掉名次了？你心思有一半放在学习上，至于考成这样吗？',
    en: 'How did your mock rank drop again? If half your brain were on studying, would you score like this?',
    replyCn: '下次一定追回来', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'mom_soup_pressure', channel: 'wechat', sender: '妈 · Mom', group: '微信消息', avatar: '👩', avatarBg: '#e11d48',
    cn: '妈天没亮就给你炖排骨汤准备送南门。别喊苦，等你出分那天，咱家才算翻身。',
    en: 'Got up before dawn to simmer soup for South Gate. Don’t complain—your score is our only way up.',
    replyCn: '知道了妈，我顶得住', sanityCost: 2, resolveReadiness: 5,
  },

  // === 2. 高三班主任 & 任课老师施压语录 (Teachers & Parent Group — 12) ===
  {
    id: 'teacher_worst_class', channel: 'teacher', sender: '班主任 · Head Teacher', group: '高三(4)班家长群', avatar: '👀', avatarBg: '#7c3aed',
    cn: '你们是我带过最差的一届！离高考就剩最后几天了，居然还有人站在路边发呆？',
    en: 'You are the WORST class I have ever taught! Days before Gaokao and someone is standing idle?!',
    replyCn: '老师我错了，马上跑', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'teacher_one_point', channel: 'teacher', sender: '班主任 · Head Teacher', group: '班级群 @全体成员', avatar: '📢', avatarBg: '#dc2626',
    cn: '提高一分，干掉千人！你现在原地喘一口气，全省排名就掉下去三百名！',
    en: 'One extra point beats a thousand rivals! Every second you stop to catch your breath drops you 300 ranks!',
    replyCn: '收到！立刻冲刺', sanityCost: 3, resolveReadiness: 5,
  },
  {
    id: 'teacher_two_mins', channel: 'teacher', sender: '数学老师 · Math', group: '教室拖堂警告', avatar: '📐', avatarBg: '#4f46e5',
    cn: '我就占用大家最后两分钟——这道压轴题不讲完，谁也别想冲去食堂吃饭！',
    en: 'Just borrowing TWO more minutes after the bell—nobody runs to the canteen until this proof is done!',
    replyCn: '忍饥听讲…', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'teacher_no_spine', channel: 'teacher', sender: '班主任 · Head Teacher', group: '高三(4)班家长群', avatar: '👀', avatarBg: '#7c3aed',
    cn: '看看你们一个个没骨头的样子！离高考还有几天了，还在这儿打瞌睡、还笑得出来？',
    en: 'Look how spineless you all look! Days until Gaokao—how can you still yawn or smile right now?!',
    replyCn: '立刻打起精神！', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'math_800_times', channel: 'teacher', sender: '数学老师 · Math', group: '错题讲评', avatar: '📐', avatarBg: '#4f46e5',
    cn: '这道送分题我讲过八百遍了！换个数字就不会做，上了考场谁救得了你？',
    en: 'I taught this exact question 800 times! Change one number and you freeze—who can save you in the exam hall?',
    replyCn: '马上去抢错题考点', sanityCost: 3, resolveReadiness: 5,
  },
  {
    id: 'teacher_sleep_floor', channel: 'teacher', sender: '年级主任 · Dean', group: '全年级通报', avatar: '🚨', avatarBg: '#b91c1c',
    cn: '你不是给我学的，是给你自己学的！今天在桌上睡大觉，将来进社会睡地板！',
    en: 'You aren’t studying for me—it’s for yourself! Sleep at your desk today, sleep on the floor tomorrow!',
    replyCn: '清醒了，继续拼！', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'teacher_parent_snitch', channel: 'teacher', sender: '班主任 · Head Teacher', group: '高三(4)班家长群 (14)', avatar: '👀', avatarBg: '#7c3aed',
    cn: '@全体家长 刚才后门巡查发现有同学停步喘气，请各位家长务必加强监督，绝不手软！',
    en: '@All Parents Just caught a student pausing through the back window—parents, please tighten supervision!',
    replyCn: '别告状…在动了！', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'math_pe_sick', channel: 'teacher', sender: '数学老师 · Math', group: '临时调课通知', avatar: '⚽', avatarBg: '#ea580c',
    cn: '通知：体育老师今天又“生病”了！这节体育课改数学连堂，把《五年高考三年模拟》拿出来！',
    en: 'Notice: PE teacher "fell sick" again! PE is replaced by double Math—pull out your WuSan workbooks!',
    replyCn: '我的体育课啊……', sanityCost: 3, resolveReadiness: 5,
  },
  {
    id: 'teacher_compare_exp', channel: 'teacher', sender: '班主任 · Head Teacher', group: '模考分析', avatar: '📊', avatarBg: '#7c3aed',
    cn: '不要以为模考涨了几分就飘了！去看看隔壁实验班的平均分，你连人家尾灯都看不见！',
    en: 'Don’t get cocky over a tiny score bump! Look at Honor Class’s average—you can’t even see their taillights!',
    replyCn: '继续追赶！', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'teacher_back_window', channel: 'teacher', sender: '班主任 · Head Teacher', group: '晚自习巡查', avatar: '👀', avatarBg: '#7c3aed',
    cn: '晚自习铃响前谁也不许抬头看窗外！别以为我走了，我就在后门玻璃那儿盯着你！',
    en: 'Don’t look up before evening study ends! I never left—I am staring right through the back-door glass!',
    replyCn: '低头假装狂写！', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'teacher_corridor_board', channel: 'teacher', sender: '教务处 · Exam Office', group: '走廊红榜公示', avatar: '📋', avatarBg: '#b91c1c',
    cn: '最新全校排名大榜已张贴在教学楼一楼走廊，请自觉查看名次升降，知耻而后勇！',
    en: 'Full school ranking sheet is now posted in the public hallway—check how far you dropped and feel the shame!',
    replyCn: '咬牙扛住！', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'teacher_die_trying', channel: 'teacher', sender: '班主任 · Head Teacher', group: '考前动员', avatar: '🔥', avatarBg: '#dc2626',
    cn: '记住：扛得住给我扛，扛不住给我死扛！等你进了考场，没人会同情你的疲惫！',
    en: 'Endure it if you can—and if you can’t, endure it anyway! Nobody in the exam hall cares how tired you are!',
    replyCn: '死扛到底！', sanityCost: 4, resolveReadiness: 5,
  },

  // === 3. 家族亲戚群轰炸 (Relative Group Chat "相亲相爱一家人" — 10) ===
  {
    id: 'auntie_top10', channel: 'family', sender: '二姨 · Auntie', group: '相亲相爱一家人 (28)', avatar: '💬', avatarBg: '#059669',
    cn: '听说隔壁王阿姨儿子模考又进年级前十了！@你 离高考没几天了，别光顾着发呆呀！',
    en: 'Heard Auntie Wang’s son hit Top 10 again! @You Days left to Gaokao—why are you standing still?',
    replyCn: '收到二姨，学习去了', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'uncle_hongbao', channel: 'family', sender: '三叔 · Uncle', group: '相亲相爱一家人 (28)', avatar: '🧧', avatarBg: '#d97706',
    cn: '@你 考上 985 过年三叔给你包大红包！要是考砸了，亲戚坐一桌可不好看哈[微笑]',
    en: '@You Make a top-985 college and Uncle sends a big red envelope! Fail, and New Year dinner gets awkward [Smile]',
    replyCn: '谢谢三叔，我加油', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'cousin_985_flex', channel: 'family', sender: '表哥 (985学霸)', group: '相亲相爱一家人 (28)', avatar: '🎓', avatarBg: '#0284c7',
    cn: '其实高考真没那么难啦，我当年每天五点起刷完五三就稳了，别给咱家丢脸哈[微笑]',
    en: 'Gaokao isn’t even that hard—I just woke at 5 AM and aced it. Don’t embarrass the family! [Smile]',
    replyCn: '谢谢哥，我继续冲', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'elder_uncle_village', channel: 'family', sender: '大伯 · Eldest Uncle', group: '相亲相爱一家人 (28)', avatar: '🏘', avatarBg: '#0f766e',
    cn: '咱们老家就看你这一个有出息的大学生了，全村亲戚都在等着看你的喜报呢！',
    en: 'The whole hometown is watching you—every relative is waiting for your admission banner!',
    replyCn: '压力山大…顶住！', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'grandma_temple', channel: 'family', sender: '外婆 · Grandma', group: '语音转文字 14″', avatar: '👵', avatarBg: '#d97706',
    cn: '乖孙呀，天凉了多穿点……听说高三苦，外婆每天天不亮去庙里祈福，一定要考好啊。',
    en: 'Sweetheart, wear a jacket… Grandma walks to the temple before dawn to pray for your exam score.',
    replyCn: '外婆保重，我一定拼！', sanityCost: 2, resolveReadiness: 6,
  },
  {
    id: 'mom_public_shame', channel: 'family', sender: '妈 (转发成绩单)', group: '相亲相爱一家人 (28)', avatar: '👩', avatarBg: '#e11d48',
    cn: '刚拿到模考单，才考了全班第 14 名，天天催都不长进，真让人操心死了[流泪]',
    en: '[Forwarded Report Card] Only ranked #14 in class even after all my nagging—I am losing my mind [Cry]',
    replyCn: '妈别发群里了…我在学', sanityCost: 5, resolveReadiness: 5,
  },
  {
    id: 'auntie_no_pressure', channel: 'family', sender: '二姨 · Auntie', group: '相亲相爱一家人 (28)', avatar: '💬', avatarBg: '#059669',
    cn: '孩子别有心理压力哈！就是咱们全家脸面全指望你争这口气了[加油][加油]',
    en: 'No pressure at all, sweetheart! Just remember our entire family’s honor depends on you! [Cheer]',
    replyCn: '这叫没压力吗……', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'aunt_four_hours', channel: 'family', sender: '姑姑 · Aunt', group: '相亲相爱一家人 (28)', avatar: '💬', avatarBg: '#059669',
    cn: '隔壁老张女儿每天只睡四个小时，年轻人正是吃苦的时候，哪有资格喊累呀！',
    en: 'Neighbor Zhang’s daughter only sleeps 4 hours a night! Youth is meant for suffering—stop complaining!',
    replyCn: '知道了姑姑，继续熬', sanityCost: 4, resolveReadiness: 4,
  },
  {
    id: 'dad_group_tag', channel: 'family', sender: '爸 · Dad', group: '相亲相爱一家人 (28)', avatar: '👨', avatarBg: '#2563eb',
    cn: '@你 看看这么多亲戚长辈都在关心你，还不赶紧抓紧每分每秒把成绩冲上去？',
    en: '@You Look how many relatives are watching and cheering—stop wasting seconds and get your score up!',
    replyCn: '收到，立刻去抢考点', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'cousin_2330_curfew', channel: 'family', sender: '表姐 · Cousin', group: '微信消息', avatar: '🔦', avatarBg: '#0284c7',
    cn: '听说你们学校 23:30 熄灯还不让上厕所、宿管拿手电照脸？咬牙忍忍，熬出头就好了！',
    en: 'Heard your dorm cuts power at 23:30 with no bathroom allowed and flashlight checks? Just endure it!',
    replyCn: '快熬到头了！', sanityCost: 2, resolveReadiness: 4,
  },

  // === 4. 校园红底白字大喇叭 / 教室横幅口号 (Campus PA & Red Banners — 6) ===
  {
    id: 'pa_study_to_death', channel: 'pa', sender: '📢 校园广播 · Campus PA', group: '高三教学楼横幅', avatar: '📢', avatarBg: '#b91c1c',
    cn: '「只要学不死，就往死里学！」——全体高三同学请注意，切勿在校园内停留发呆！',
    en: '“Study until you drop—if it doesn’t kill you, study harder!” Do NOT pause or loiter on campus!',
    replyCn: '听见了，加速冲！', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'pa_no_sleep', channel: 'pa', sender: '📢 校园广播 · Campus PA', group: '教室后墙红字', avatar: '📢', avatarBg: '#b91c1c',
    cn: '「生时何必久睡，死后自会长眠！两眼一睁，开始竞争！」',
    en: '“Why sleep long while alive when eternity awaits? The second your eyes open, the race begins!”',
    replyCn: '睁眼就是冲！', sanityCost: 3, resolveReadiness: 5,
  },
  {
    id: 'pa_beat_rich', channel: 'pa', sender: '📢 校园广播 · Campus PA', group: '考前倒计时广播', avatar: '📢', avatarBg: '#b91c1c',
    cn: '「没有高考，你拼得过谁？今天不拼命，明天命拼你！」',
    en: '“Without Gaokao, how do you compete? If you don’t fight for your life today, life crushes you tomorrow!”',
    replyCn: '拼了！', sanityCost: 4, resolveReadiness: 5,
  },
  {
    id: 'pa_rival_passing', channel: 'pa', sender: '📢 校园广播 · Campus PA', group: '跑操大喇叭', avatar: '📢', avatarBg: '#b91c1c',
    cn: '「你停下喘息的每一秒，竞争对手都在偷偷多背五个单词、多抢一个考点！」',
    en: '“Every second you pause to breathe, your rivals memorize five more words and pass you!”',
    replyCn: '不敢停了！', sanityCost: 3, resolveReadiness: 4,
  },
  {
    id: 'pa_spring_winter', channel: 'pa', sender: '📢 校园广播 · Campus PA', group: '百日誓师录音', avatar: '📢', avatarBg: '#b91c1c',
    cn: '「拼一个春夏秋冬，赢一个无悔人生！距高考最后几天，绝不许松劲！」',
    en: '“Burn through every season for one regret-free future! Final days left—zero slacking allowed!”',
    replyCn: '绝不松劲！', sanityCost: 2, resolveReadiness: 4,
  },
  {
    id: 'pa_curfew_warning', channel: 'pa', sender: '📢 宿管广播 · Dorm PA', group: '23:30 纪律重申', avatar: '🔦', avatarBg: '#991b1b',
    cn: '「全校通报：23:30 熄灯后严禁起床走动或上厕所，查寝手电照到醒着一律扣操行分并通知家长！」',
    en: '“All Dorms: Zero movement or bathroom trips after 23:30 lights-out! Caught awake = Conduct cut + Parents called!”',
    replyCn: '不敢动不敢动…', sanityCost: 3, resolveReadiness: 4,
  },
];

export class FamilyMessageSystem {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.stack = []; // Up to 3 simultaneous stacked pressure notifications!
    this.cooldown = 4.2;
    this.idleTimer = 0;
    this.waitTimer = 0;
    this.usedIds = new Set();
    this.totalShown = 0;
    this.totalReplied = 0;
    this.nextUid = 1;
  }

  reset() {
    this.stack = [];
    this.cooldown = 4.2;
    this.idleTimer = 0;
    this.waitTimer = 0;
    this.usedIds.clear();
  }

  get activeMsg() {
    return this.stack[0] || null;
  }

  triggerMessage(game, reasonTag = 'idle') {
    const pool = FAMILY_MESSAGES.filter(m => !this.usedIds.has(m.id));
    const list = pool.length > 0 ? pool : FAMILY_MESSAGES;
    if (pool.length === 0) this.usedIds.clear();
    const pick = list[Math.floor(this.rng() * list.length)];
    this.usedIds.add(pick.id);

    this.totalShown += 1;
    const item = {
      ...pick,
      uid: this.nextUid++,
      reasonTag,
      clock: game ? game.clockString : '05:30',
      unread: Math.min(99, this.totalShown),
      ttl: 11.0,
    };

    this.stack.unshift(item);
    if (this.stack.length > 3) this.stack.pop();

    // Faster escalation when player keeps standing still / waiting — spaced gently so player can read!
    this.cooldown = this.stack.length >= 2 ? 8.5 : 6.2;
    this.idleTimer = 0;
    this.waitTimer = 0;

    if (game) {
      game.sanity = Math.max(4, game.sanity - pick.sanityCost);
      game.audioEvents.push('wechat');
    }
    return item;
  }

  replyByUid(game, uid = null) {
    if (this.stack.length === 0) return false;
    const idx = uid === null ? 0 : this.stack.findIndex(m => m.uid === uid);
    if (idx === -1) return false;
    const [msg] = this.stack.splice(idx, 1);
    this.totalReplied += 1;
    if (game) {
      game.addReadiness(msg.resolveReadiness, `💪 Complied! +${msg.resolveReadiness}%`);
      game.face = Math.min(100, (game.face || 60) + 4);
      game.sanity = Math.max(2, game.sanity - 3);
      game.score += 65;
      game.player.speedBoostTime = Math.max(game.player.speedBoostTime, 2.8);
      game.addShockwave(game.player.x, game.player.z, '#10f5b2', 5.0);
      game.audioEvents.push('good');
    }
    return true;
  }

  // Healthy Boundary Choice ([H] Mute & Breathe): Protects Sanity & melts VHS noise at a slight Family Face cost!
  muteByUid(game, uid = null) {
    if (this.stack.length === 0) return false;
    const idx = uid === null ? 0 : this.stack.findIndex(m => m.uid === uid);
    if (idx === -1) return false;
    this.stack.splice(idx, 1);
    this.totalReplied += 1;
    if (game) {
      game.sanity = Math.min(100, game.sanity + 12);
      game.face = Math.max(0, (game.face || 60) - 6);
      game.score += 85;
      if (typeof game.romanceWarmthTimer === 'number') {
        game.romanceWarmthTimer = Math.max(game.romanceWarmthTimer, 1.4);
      }
      game.addFloater(game.player.x, 4.1, game.player.z, '🧘 BOUNDARY SET! +12 Sanity (-6 Face)', '#38e8ff');
      game.audioEvents.push('checkin');
    }
    return true;
  }

  muteActive(game) {
    return this.muteByUid(game, null);
  }

  replyActive(game) {
    return this.replyByUid(game, null);
  }

  update(dt, game, isTutorial = false) {
    if (!game || game.status !== 'playing' || game.activeDilemma) return this.stack;

    // Tick active stack TTLs + apply crushing mental overload fatigue when 3 messages pile up unread!
    for (let i = this.stack.length - 1; i >= 0; i--) {
      this.stack[i].ttl -= dt;
      if (this.stack[i].ttl <= 0) this.stack.splice(i, 1);
    }
    if (this.stack.length >= 3) {
      game.sanity = Math.max(2, game.sanity - 1.3 * dt);
    }

    if (isTutorial) return this.stack;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.cooldown > 0 || this.stack.length >= 3) return this.stack;

    const speed = Math.hypot(game.player.vx, game.player.vz);
    const waitingOnCooldown = game.player.shieldCooldown > 0.25 || game.player.dashCooldown > 0.25 || game.player.actionCooldown > 0.25;

    // Trigger 1: Player stops moving / hesitates / catches breath for ~1.45s!
    if (speed < 1.0) {
      this.idleTimer += dt;
    } else {
      this.idleTimer = Math.max(0, this.idleTimer - dt * 1.1);
    }

    // Trigger 2: Waiting for a skill cooldown / recharge bar / Energy recovery!
    if (waitingOnCooldown || game.currentZoneId === 'library' || game.currentZoneId === 'dorm' || game.energy < 45) {
      this.waitTimer += dt;
    } else {
      this.waitTimer = Math.max(0, this.waitTimer - dt * 0.45);
    }

    if (this.idleTimer >= 2.2) {
      this.triggerMessage(game, 'idle');
    } else if (this.waitTimer >= 4.4) {
      this.triggerMessage(game, 'cooldown');
    }
    return this.stack;
  }
}
