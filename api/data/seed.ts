import { dataStore } from './store';
import type {
  Exhibition,
  Exhibit,
  TicketType,
  TicketOrder,
  Survey,
  SurveyQuestion,
  SurveySubmission,
  VerificationRecord,
} from '../../shared/types';

const TIME_SLOTS = ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00'];

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

function generateDates(startDateStr: string, days: number): string[] {
  const dates: string[] = [];
  const start = new Date(startDateStr);
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push(formatDate(d));
  }
  return dates;
}

function generateDailyQuota(dates: string[], quota: number): Record<string, number> {
  const result: Record<string, number> = {};
  for (const date of dates) {
    result[date] = quota;
  }
  return result;
}

function uid(prefix: string, index: number): string {
  return `${prefix}-${String(index).padStart(4, '0')}`;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildExhibitions(): Exhibition[] {
  const now = new Date('2026-06-17');
  return [
    {
      id: 'exh-0001',
      title: '光影之间：当代艺术三人展',
      description:
        '汇聚陈丹青、刘小东、喻红三位中国当代艺术大师的近50件代表作，涵盖油画、装置、影像等多元媒介，探索光影在当代语境下的多重叙事与精神表达。展览以时间为线索，呈现三位艺术家跨越三十年的创作脉络，见证中国当代艺术的蓬勃发展。',
      coverImage: 'https://picsum.photos/seed/exh1-cover/1200/800',
      images: [
        'https://picsum.photos/seed/exh1-img1/1200/800',
        'https://picsum.photos/seed/exh1-img2/1200/800',
        'https://picsum.photos/seed/exh1-img3/1200/800',
        'https://picsum.photos/seed/exh1-img4/1200/800',
      ],
      location: '上海当代艺术馆',
      address: '上海市黄浦区南京西路231号人民公园7号门',
      startDate: '2026-06-01',
      endDate: '2026-08-31',
      openTime: '09:00',
      closeTime: '17:00',
      organizer: '上海当代艺术基金会',
      tags: ['当代艺术', '油画', '三人展', '大师作品'],
      status: 'published',
      virtualTourAvailable: true,
      createdAt: now.toISOString(),
    },
    {
      id: 'exh-0002',
      title: '印象派的余晖：从莫奈到雷诺阿',
      description:
        '法国奥赛博物馆珍藏首次来华，展出莫奈《睡莲》系列真迹、雷诺阿《煎饼磨坊的舞会》草稿、马奈《草地上的午餐》石版画等46件印象派瑰宝。让观众在家门口领略十九世纪巴黎的光影革命，感受印象派大师们对色彩与瞬间的极致追求。',
      coverImage: 'https://picsum.photos/seed/exh2-cover/1200/800',
      images: [
        'https://picsum.photos/seed/exh2-img1/1200/800',
        'https://picsum.photos/seed/exh2-img2/1200/800',
        'https://picsum.photos/seed/exh2-img3/1200/800',
      ],
      location: '北京美术馆',
      address: '北京市东城区五四大街1号',
      startDate: '2026-05-15',
      endDate: '2026-07-20',
      openTime: '09:00',
      closeTime: '17:00',
      organizer: '北京国际艺术交流中心',
      tags: ['印象派', '莫奈', '雷诺阿', '西方大师', '油画'],
      status: 'published',
      virtualTourAvailable: false,
      createdAt: now.toISOString(),
    },
    {
      id: 'exh-0003',
      title: '新生力量：青年艺术家联展',
      description:
        '从全国2000余名候选人中遴选出25位85后、90后青年艺术家，涵盖绘画、雕塑、新媒体、数字艺术等前沿媒介。他们用独特的视觉语言讲述这个时代的故事，是中国当代艺术最值得期待的新生力量。',
      coverImage: 'https://picsum.photos/seed/exh3-cover/1200/800',
      images: [
        'https://picsum.photos/seed/exh3-img1/1200/800',
        'https://picsum.photos/seed/exh3-img2/1200/800',
        'https://picsum.photos/seed/exh3-img3/1200/800',
        'https://picsum.photos/seed/exh3-img4/1200/800',
        'https://picsum.photos/seed/exh3-img5/1200/800',
      ],
      location: '深圳OCAT',
      address: '深圳市南山区华侨城创意文化园南区F2栋',
      startDate: '2026-06-10',
      endDate: '2026-09-15',
      openTime: '10:00',
      closeTime: '18:00',
      organizer: '华侨城当代艺术中心',
      tags: ['青年艺术家', '新媒体', '新锐', '实验艺术'],
      status: 'published',
      virtualTourAvailable: true,
      createdAt: now.toISOString(),
    },
  ];
}

const EXH1_ARTISTS_DATA: Array<{
  name: string;
  artist: string;
  artistBio: string;
  description: string;
  valuation: string;
  year: string;
  material: string;
  audioDuration: number;
  guideText: string;
}> = [
  {
    name: '春风沉醉的夜晚',
    artist: '陈丹青',
    artistBio: '陈丹青（1953- ），中国当代最具影响力的艺术家、文艺评论家之一。1980年以《西藏组画》轰动中外。著有《退步集》《荒废集》等随笔集。',
    description: '这幅作品以夜幕下的江南小镇为背景，柔和的光线洒落在青石板路上，两个身影相依而行，空气中弥漫着春天的湿润与温柔。',
    valuation: '¥ 2,800,000',
    year: '2018',
    material: '布面油画 180×240cm',
    audioDuration: 185,
    guideText:
      '现在我们看到的是陈丹青先生2018年的作品《春风沉醉的夜晚》。这幅画延续了他一贯对光影的细腻捕捉。请注意画面左上角那缕月光——这是整幅作品的灵魂所在，它将观众的视线引向远方的拱桥。陈丹青曾在一次访谈中提到，这幅画源自他2017年春天在乌镇的一次夜游。当时的他独自走在石板路上，忽然听到远处传来隐约的琴声，那一刻，他决定将这份宁静与感动永远定格在画布上。',
  },
  {
    name: '城市上空的鸽群',
    artist: '陈丹青',
    artistBio: '陈丹青（1953- ），中国当代最具影响力的艺术家、文艺评论家之一。',
    description: '老北京的胡同屋顶上，一群鸽子盘旋起飞，远处是若隐若现的现代摩天大楼，新旧时代的碰撞在鸽翅间被温柔地化解。',
    valuation: '¥ 1,950,000',
    year: '2019',
    material: '布面油画 150×200cm',
    audioDuration: 142,
    guideText:
      '这幅《城市上空的鸽群》创作于2019年，是陈丹青"城市记忆"系列中的代表作。画面中我们可以看到典型的北京灰瓦屋顶，数百只鸽子从屋脊上腾起。艺术家巧妙地将鸽子作为连接传统与现代的纽带——它们既是老北京的生活符号，又是自由与迁徙的象征。远处朦胧的CBD轮廓，则在提醒我们这个城市正在经历的巨变。',
  },
  {
    name: '三峡移民之女',
    artist: '刘小东',
    artistBio: '刘小东（1963- ），中国当代写实画派的领军人物。被誉为"中国当代油画界最会讲故事的人"。作品以直面现实的人文关怀著称。',
    description: '一位年轻的女孩站在即将被淹没的老屋前，手中捧着全家福照片，眼神中有不舍，也有对未来的憧憬。',
    valuation: '¥ 3,200,000',
    year: '2020',
    material: '布面油画 200×260cm',
    audioDuration: 210,
    guideText:
      '刘小东的《三峡移民之女》是本次展览中最令人动容的作品之一。2020年，刘小东带着学生前往重庆奉节县，在即将被三峡水位淹没的老城驻扎了两个月，这幅画就是那段时间的创作成果。画中的女孩叫李萌萌，当时17岁，是当地中学的高三学生。画中她手中的全家福，是她家老屋里唯一一件完整搬出的物品。请注意她身后墙上那幅褪色的年画——艺术家特意保留了这个细节，它承载着几代人的集体记忆。',
  },
  {
    name: '菜市场的光',
    artist: '刘小东',
    artistBio: '刘小东（1963- ），中国当代写实画派的领军人物。',
    description: '清晨的菜市场，阳光从棚顶的破洞倾斜而下，照在新鲜的蔬菜上，摊主在忙碌地整理着摊位，平凡生活中的诗意瞬间。',
    valuation: '¥ 1,680,000',
    year: '2021',
    material: '布面油画 140×180cm',
    audioDuration: 135,
    guideText:
      '现在我们看到的《菜市场的光》是刘小东"日常生活"系列的作品。刘小东曾说："最美的光不在教堂，不在博物馆，而在菜市场。"画面中那束穿透塑料棚的阳光是整幅画的焦点——它照亮的不只是蔬菜，更是普通人认真生活的尊严。画家为了捕捉这束光，连续三天凌晨四点就到菜市场守候。',
  },
  {
    name: '自画像与白玫瑰',
    artist: '喻红',
    artistBio: '喻红（1966- ），中国当代最重要的女性艺术家之一。中央美术学院教授。作品以敏锐的女性视角和精湛的写实技巧著称。',
    description: '艺术家本人的自画像，身着素白长裙，手中捧着一束白玫瑰，身后是层层叠叠的记忆碎片，映照出女性艺术家的自我审视与成长。',
    valuation: '¥ 2,450,000',
    year: '2022',
    material: '布面油画 180×180cm',
    audioDuration: 198,
    guideText:
      '喻红的《自画像与白玫瑰》创作于2022年，是她"时间之镜"系列中的核心作品。画面中有一个小彩蛋——您仔细看艺术家身后那些看似抽象的色块，其实是把她历年的代表作品缩小后嵌入的。白玫瑰象征着纯洁与时间的流逝，据说这幅画的灵感来自她某天清晨醒来，发现窗台上养的白玫瑰一夜之间全部绽放了。',
  },
  {
    name: '母女',
    artist: '喻红',
    artistBio: '喻红（1966- ），中国当代最重要的女性艺术家之一。',
    description: '一位年迈的母亲与成年的女儿并肩坐在老藤椅上，阳光透过窗棂在她们身上洒下斑驳的光影，岁月在两人脸上留下了不同的痕迹。',
    valuation: '¥ 2,100,000',
    year: '2021',
    material: '布面油画 160×200cm',
    audioDuration: 165,
    guideText:
      '《母女》是喻红最受关注的作品之一。画中的母亲是喻红八十岁的母亲，女儿就是喻红本人。这是她第一次将自己和母亲同时画入一幅作品。画面中的藤椅是喻红家里传了三代的老物件，她小时候经常在上面玩耍。斑驳的光影寓意着岁月的流逝和生命的传承。',
  },
  {
    name: '雨后的护城河',
    artist: '陈丹青',
    artistBio: '陈丹青（1953- ），中国当代最具影响力的艺术家、文艺评论家之一。',
    description: '紫禁城角楼在雨后显得格外庄重，护城河面上倒映着天空与建筑，几只野鸭悠闲地游过，打破了水面的宁静。',
    valuation: '¥ 1,520,000',
    year: '2017',
    material: '布面油画 120×160cm',
    audioDuration: 128,
    guideText:
      '《雨后的护城河》是陈丹青2017年的作品。您看画面中那几只野鸭——它们可不是画家虚构的，陈丹青在角楼边等了三个下午，才等到这群野鸭游入画面的最佳位置。角楼的倒影在水波中微微颤动，这需要极大的耐心和技术才能画好。',
  },
  {
    name: '街头艺人',
    artist: '刘小东',
    artistBio: '刘小东（1963- ），中国当代写实画派的领军人物。',
    description: '地铁通道里，一位流浪歌手抱着吉他深情演唱，过往的行人或驻足聆听，或匆匆走过，艺术家捕捉了都市中孤独与温暖交织的一刻。',
    valuation: '¥ 1,860,000',
    year: '2019',
    material: '布面油画 170×220cm',
    audioDuration: 152,
    guideText:
      '《街头艺人》是刘小东在北京地铁2号线通道里完成的写生作品。画中的歌手叫小周，是从甘肃来北京打拼的年轻人。刘小东每天去听他唱歌，连续聊了七天，小周才同意入画。最有意思的是，画面中右下角那位停下脚步的女孩，是当天恰好路过的一位游客，她无意间成为了这幅画的一部分。',
  },
  {
    name: '画室的黄昏',
    artist: '喻红',
    artistBio: '喻红（1966- ），中国当代最重要的女性艺术家之一。',
    description: '黄昏时分的画室，画架上一幅未完成的作品，调色板上还留着新鲜的颜料，窗外是即将褪去的晚霞，一切都安静得能听见时间的脚步声。',
    valuation: '¥ 1,380,000',
    year: '2020',
    material: '布面油画 140×140cm',
    audioDuration: 118,
    guideText:
      '《画室的黄昏》描绘的是喻红自己的工作室。她说这是最"诚实"的一幅作品，因为它没有任何人物，只有画家每天面对的空间和物件。调色板上那些颜料的颜色，是从她过去30年所有作品中精选出的最常使用的12种颜色。画架上那幅未完成的作品，其实是刻意留白——它象征着永远在路上的创作状态。',
  },
  {
    name: '老茶馆',
    artist: '陈丹青',
    artistBio: '陈丹青（1953- ），中国当代最具影响力的艺术家、文艺评论家之一。',
    description: '成都的一家老茶馆里，竹椅上坐满了喝茶摆龙门阵的老人，空气中弥漫着茶烟，阳光从木窗格中照进来，在茶碗上折射出温暖的光。',
    valuation: '¥ 2,050,000',
    year: '2016',
    material: '布面油画 190×250cm',
    audioDuration: 175,
    guideText:
      '最后我们来看陈丹青的《老茶馆》。这幅画画的是成都著名的鹤鸣茶社。陈丹青连续去了一个月，每天坐在同一个位置喝茶、速写。画中有三十多个人物，每个人的动作、表情都各不相同，他们都是真实的茶客，不是模特。请注意画面中央那位正在掏耳朵的老人——这是成都茶馆文化独有的一道风景线。',
  },
];

const EXH2_ARTISTS_DATA: Array<{
  name: string;
  artist: string;
  artistBio: string;
  description: string;
  valuation: string;
  year: string;
  material: string;
  audioDuration: number;
  guideText: string;
}> = [
  {
    name: '睡莲·早晨的印象',
    artist: '克劳德·莫奈',
    artistBio: '克劳德·莫奈（1840-1926），法国印象派创始人之一。一生致力于探索光影与色彩的变化，《睡莲》系列是他晚年最辉煌的成就。',
    description: '吉维尼花园的睡莲池中，清晨的薄雾尚未散去，粉白色的睡莲在水面上悄然绽放，倒影与真实交织，梦幻般的色彩让人沉醉。',
    valuation: '€ 18,500,000',
    year: '1916',
    material: '布面油画 130×200cm',
    audioDuration: 220,
    guideText:
      '欢迎来到印象派的殿堂。现在我们看到的是莫奈《睡莲》系列中极为罕见的一幅——《早晨的印象》。1916年，76岁高龄的莫奈在吉维尼花园开始了他人生最后也是最宏大的创作计划。他每天凌晨三点就起床，只为捕捉睡莲池在第一缕晨光中的模样。您看画面中那些朦胧的紫色和淡粉色——莫奈晚年患有严重的白内障，但他却把视力的缺陷转化成了艺术的独特语言。这幅画自1948年入藏奥赛博物馆后，这是首次在亚洲展出。',
  },
  {
    name: '睡莲·傍晚的余晖',
    artist: '克劳德·莫奈',
    artistBio: '克劳德·莫奈（1840-1926），法国印象派创始人之一。',
    description: '夕阳西下，金色的余晖洒在睡莲池上，水面被染成了橙红色，垂柳的倒影和睡莲在波光中摇曳。',
    valuation: '€ 21,000,000',
    year: '1919',
    material: '布面油画 140×190cm',
    audioDuration: 195,
    guideText:
      '这是莫奈1919年创作的《睡莲·傍晚的余晖》。与我们刚才看到的清晨版本形成鲜明对比。莫奈说过："光线变化只需要几分钟，但要抓住那几分钟，我要花上几个月。"画面中大面积的橙红色，是他尝试用纯色直接涂抹，不做任何调色——这种革命性的技法直接影响了后来的野兽派和抽象表现主义。',
  },
  {
    name: '塞纳河上的日落',
    artist: '克劳德·莫奈',
    artistBio: '克劳德·莫奈（1840-1926），法国印象派创始人之一。',
    description: '阿让特伊的塞纳河上，太阳正缓缓落下，河面上波光粼粼，几艘帆船静静停泊，天空被染成了梦幻般的玫瑰色。',
    valuation: '€ 9,800,000',
    year: '1874',
    material: '布面油画 60×80cm',
    audioDuration: 145,
    guideText:
      '《塞纳河上的日落》创作于1874年——正是第一届印象派展览举办的那一年。莫奈和朋友们在巴黎举办了那场被评论家嘲笑为"印象派"的展览，而这幅画就是参展作品之一。您看河面上那些短促的笔触——每一笔都是瞬间的捕捉，莫奈打破了学院派"光滑表面"的传统，让笔触本身成为了美感的一部分。',
  },
  {
    name: '煎饼磨坊的舞会（习作）',
    artist: '皮埃尔·奥古斯特·雷诺阿',
    artistBio: '皮埃尔·奥古斯特·雷诺阿（1841-1919），法国印象派大师，以描绘女性、花卉和愉悦的社交场景闻名。',
    description: '蒙马特高地上的煎饼磨坊，周末下午的舞会热闹非凡，男男女女在阳光下旋转起舞，空气中弥漫着香槟和快乐的气息。',
    valuation: '€ 12,600,000',
    year: '1875',
    material: '布面油画 80×100cm',
    audioDuration: 188,
    guideText:
      '现在大家看到的是雷诺阿最著名作品的草稿版——《煎饼磨坊的舞会（习作）》。完成版现在藏于巴黎奥赛博物馆，而这幅习作是雷诺阿在现场快速完成的，为正式作品做构图和色彩准备。相比完成版，习作的笔触更加奔放自由。画面中心正在跳舞的女孩叫珍妮，是雷诺阿最喜欢的模特之一，她后来嫁给了雷诺阿的弟弟。',
  },
  {
    name: '阳台上的少女',
    artist: '皮埃尔·奥古斯特·雷诺阿',
    artistBio: '皮埃尔·奥古斯特·雷诺阿（1841-1919），法国印象派大师。',
    description: '两个年轻女孩坐在阳台上，一个低头看书，一个望向远方的花园，阳光透过藤架的叶子洒在她们脸上，岁月静好的美好瞬间。',
    valuation: '€ 7,400,000',
    year: '1882',
    material: '布面油画 75×95cm',
    audioDuration: 138,
    guideText:
      '《阳台上的少女》是雷诺阿"温暖时期"的代表作。他画中的少女永远带着淡淡的微笑，皮肤在阳光下呈现出珍珠般的光泽。请注意看书女孩的头发——雷诺阿用了至少12层颜料叠加，才画出那种在阳光下透明的棕红色。画这幅画时，雷诺阿刚刚从意大利旅行回来，文艺复兴大师的作品深深影响了他，画面的构图就参考了拉斐尔的《雅典学院》。',
  },
  {
    name: '草地上的午餐（石版画）',
    artist: '爱德华·马奈',
    artistBio: '爱德华·马奈（1832-1883），法国现代主义绘画的先驱，虽未参加印象派展览，却是印象派运动的精神领袖。',
    description: '林间空地上，两位衣冠楚楚的绅士与一位裸女席地而坐，野餐篮里的水果散落在白布上，远处还有一位正在沐浴的女子。',
    valuation: '€ 5,200,000',
    year: '1864',
    material: '石版画 45×60cm',
    audioDuration: 172,
    guideText:
      '这幅石版画源自马奈那幅震惊了整个巴黎的《草地上的午餐》。1863年，油画版在"落选者沙龙"展出时引起了轩然大波——凭什么男人穿着衣服，女人却可以裸体？但马奈并不在意，他在意的是光影的表现。这幅石版画比油画版更注重线条的表现力，马奈用黑色的深浅变化就创造出了林间的光影斑驳。',
  },
  {
    name: '奥林匹亚（素描稿）',
    artist: '爱德华·马奈',
    artistBio: '爱德华·马奈（1832-1883），法国现代主义绘画的先驱。',
    description: '著名的《奥林匹亚》的素描稿，用炭笔勾勒出一位斜躺着的裸女，她直视观众的目光大胆而无畏，身旁的黑人和黑猫则增添了异域的神秘感。',
    valuation: '€ 3,800,000',
    year: '1862',
    material: '纸本炭笔 35×50cm',
    audioDuration: 125,
    guideText:
      '这是《奥林匹亚》的素描稿，比油画版早了一年创作。马奈画了十几幅草图才最终确定构图，这是保存最完好的一幅。画中的模特叫维多琳·默朗，她是马奈最重要的缪斯。注意看奥林匹亚直视观众的眼神——在那个年代，这是非常大胆的表达，她不是传统绘画中供人观赏的"维纳斯"，而是一个有自我意识的现代女性。',
  },
  {
    name: '舞蹈课',
    artist: '埃德加·德加',
    artistBio: '埃德加·德加（1834-1917），法国印象派核心人物，尤其擅长描绘芭蕾舞女。虽然被归为印象派，但他更强调线条与构图。',
    description: '歌剧院的排练厅里，一群年轻的芭蕾舞者正在等待老师的指令，有的在整理舞鞋，有的在拉伸，还有的在偷偷打哈欠。',
    valuation: '€ 8,900,000',
    year: '1880',
    material: '布面油画 85×110cm',
    audioDuration: 158,
    guideText:
      '德加的《舞蹈课》是本次展览中最受瞩目的作品之一。德加一生画了超过1500幅芭蕾舞女题材的作品，但他却说："人们称我为画舞女的画家，他们不知道，舞女对我来说只是描绘美丽织物和动作的借口。"画面右下角那位正在系舞鞋的小女孩是德加最喜欢的模特——14岁的玛丽·范·戈特姆，她后来还成为了德加雕塑作品《十四岁的小舞者》的原型。',
  },
  {
    name: '鲁弗申的雪景',
    artist: '阿尔弗雷德·西斯莱',
    artistBio: '阿尔弗雷德·西斯莱（1839-1899），法国印象派画家，是印象派中最纯粹的风景画家，尤其擅长画雪景和水景。',
    description: '巴黎近郊的鲁弗申村被大雪覆盖，屋顶和地面都是洁白的，只有远处几缕炊烟提醒着人们屋内的温暖，天空呈现出淡淡的玫瑰色。',
    valuation: '€ 4,600,000',
    year: '1878',
    material: '布面油画 65×85cm',
    audioDuration: 112,
    guideText:
      '西斯莱的《鲁弗申的雪景》是印象派雪景画中的极品。印象派画家喜欢画雪，因为白雪是观察色彩变化最好的画布。您仔细看——阴影处的雪不是白色的，而是蓝色和紫色的，阳光照射的雪地则是金色和粉色的。西斯莱在这里用了"破色法"，把互补色并列放在一起，让观众的眼睛在视网膜上自行调色。',
  },
  {
    name: '红磨坊的舞会',
    artist: '亨利·德·图卢兹-劳特累克',
    artistBio: '亨利·德·图卢兹-劳特累克（1864-1901），法国后印象派画家，以描绘蒙马特夜生活闻名，被誉为"蒙马特之魂"。',
    description: '著名的红磨坊夜总会内，舞者们正在跳康康舞，高踢的裙摆和飞舞的羽毛让整个画面充满了动感，台下的观众表情各异。',
    valuation: '€ 6,500,000',
    year: '1892',
    material: '布面油画 115×150cm',
    audioDuration: 168,
    guideText:
      '最后我们来看劳特累克的《红磨坊的舞会》。劳特累克出身贵族，但因童年两次骨折导致双腿残疾，身高只有1.5米。他把自己全部的才华都献给了蒙马特的夜生活。画面中央那位正在高踢腿的舞者是红磨坊的台柱——拉·古吕，她因为跳舞时喜欢把客人的帽子踢飞而得名。注意画面左下角只露出半张脸的男人——那就是画家本人的自画像。',
  },
];

const EXH3_ARTISTS_DATA: Array<{
  name: string;
  artist: string;
  artistBio: string;
  description: string;
  valuation: string;
  year: string;
  material: string;
  audioDuration: number;
  guideText: string;
}> = [
  {
    name: '算法花园 No.7',
    artist: '曹雨',
    artistBio: '曹雨（1988- ），中央美术学院实验艺术系硕士。作品横跨数字艺术、装置、影像，关注人工智能时代人与自然的关系。作品曾参展威尼斯双年展中国馆。',
    description: '一件生成艺术作品，算法根据植物生长的数学模型实时生成的数字绘画，每一次显示都略有不同，呈现出虚拟世界中的有机生长之美。',
    valuation: '¥ 180,000',
    year: '2025',
    material: '生成艺术 LED屏装置 120×120cm',
    audioDuration: 155,
    guideText:
      '欢迎来到年轻艺术家的创意世界。现在看到的是曹雨的《算法花园 No.7》。这件作品运行着一个基于L-系统（林登迈尔系统）的算法——这是植物学家Aristid Lindenmayer在1968年提出的用来描述植物生长过程的数学模型。屏幕里的每一朵"花"都是算法实时生成的，如果您在展厅里待上一整天，看到的画面不会重复。曹雨说她想探讨的是：当美可以被计算的时候，人类创造力的边界在哪里？',
  },
  {
    name: '数据风景——城市脉搏',
    artist: '曹雨',
    artistBio: '曹雨（1988- ），中央美术学院实验艺术系硕士。',
    description: '将深圳一个月内的地铁客流数据、空气质量数据、社交媒体签到数据转化为视觉化的抽象风景，呈现出一座城市看不见的"心跳"。',
    valuation: '¥ 220,000',
    year: '2025',
    material: '数据可视化 多屏影像装置',
    audioDuration: 142,
    guideText:
      '《数据风景——城市脉搏》是曹雨2025年的最新作品。中间的主屏幕呈现的是深圳地铁的实时客流数据——每一条线的粗细和亮度都代表着此刻该线路的拥挤程度。左右两侧分别是空气质量指数的变化曲线和微博签到的热点地图。曹雨花了三个月和深圳地铁合作才拿到这些真实数据。最有意思的是，您仔细观察，每天早上八点和下午六点都会出现明显的"脉搏"高峰——那是深圳人上下班的节奏。',
  },
  {
    name: '童年的彩色记忆',
    artist: '陈飞',
    artistBio: '陈飞（1983- ），毕业于北京电影学院美术系。作品以超现实的叙事性油画闻名，画面充满卡通感和暗黑童话气质。',
    description: '一个巨大的玩具熊漂浮在房间里，四周散落着积木、弹珠、变形金刚，一个穿着校服的男孩站在画面中央，眼神中既有童真也有早熟的忧郁。',
    valuation: '¥ 380,000',
    year: '2024',
    material: '布面丙烯 200×250cm',
    audioDuration: 178,
    guideText:
      '陈飞的《童年的彩色记忆》是本次展览中"最贵青年艺术家"的代表作。画面中每一件玩具都能对应他童年的真实记忆——中间那只泰迪熊是他六岁时父亲送的生日礼物，后来因为搬家遗失了。陈飞用超写实的技法把这些童年物件描绘得极其逼真，但整体的场景又是荒诞的、超现实的。这种矛盾感正是他作品的魅力所在。',
  },
  {
    name: '午餐肉的幻想',
    artist: '陈飞',
    artistBio: '陈飞（1983- ），毕业于北京电影学院美术系。',
    description: '一罐打开的午餐肉躺在餐桌上，但从罐头里走出来的不是肉片，而是一个个穿着西装的微型小人，他们正在罐头边缘开会、交谈。',
    valuation: '¥ 260,000',
    year: '2023',
    material: '布面丙烯 150×180cm',
    audioDuration: 135,
    guideText:
      '陈飞的想象力总是让人惊喜。《午餐肉的幻想》灵感来自他加班到深夜，吃着泡面配午餐肉的一个瞬间。他看着午餐肉的纹理，忽然觉得那些白色的脂肪颗粒像是一张张人脸。画中的"午餐肉小人"穿着不同款式的西装，对应不同的职业——有程序员、设计师、产品经理……陈飞把当代都市人的生存状态用这种黑色幽默的方式表达了出来。',
  },
  {
    name: '山海新经·鲲鹏',
    artist: '孙逊',
    artistBio: '孙逊（1980- ），中国最具国际影响力的青年艺术家之一。以大型水墨动画和绘画装置著称，作品植根于中国传统文化却极具当代性。',
    description: '十米长卷，用水墨重彩的方式重新演绎《庄子·逍遥游》中的鲲鹏神话。巨大的鱼鸟混合体在云海中翻腾，下方是渺小的人类城市。',
    valuation: '¥ 850,000',
    year: '2024',
    material: '水墨重彩 长卷 1000×200cm',
    audioDuration: 225,
    guideText:
      '现在我们看到的是本次展览最壮观的作品之一——孙逊的十米长卷《山海新经·鲲鹏》。孙逊花了整整八个月，每天工作14个小时才完成这件作品。长卷从右至左展开，描绘了鲲鹏从北冥之鱼化而为鸟、展翅高飞的全过程。注意画面下方那些细节——在巨大的鲲鹏阴影下，城市中的人类还在过着各自的日常生活，摩天楼和古代的亭台楼阁并置在一起。孙逊说，他想表达的是：在宏大的时间尺度和宇宙尺度下，人类的一切忙碌既是荒诞的，也是珍贵的。',
  },
  {
    name: '时间的褶皱',
    artist: '孙逊',
    artistBio: '孙逊（1980- ），中国最具国际影响力的青年艺术家之一。',
    description: '多屏影像装置，将古代敦煌壁画中的飞天、现代城市中的无人机、未来太空站中的宇航员三种形象融合在同一个时间轴上。',
    valuation: '¥ 520,000',
    year: '2025',
    material: '三屏影像装置 有声彩色 12分钟',
    audioDuration: 162,
    guideText:
      '孙逊的《时间的褶皱》是一件三屏影像作品。三个屏幕分别呈现三种时空：左屏是敦煌壁画风格的飞天，中屏是当代城市上空的无人机编队，右屏是未来太空站中的中国宇航员。三种"飞行"的意象在同一个空间里对话。背景音乐选用了古琴曲《流水》与电子合成器的合奏——古今中西就这样被折叠在一起。',
  },
  {
    name: '塑料海洋',
    artist: '徐文恺',
    artistBio: '徐文恺（1987- ），中国新媒体艺术领域的代表人物。作品关注生态问题与后人类主题，作品被纽约现代艺术博物馆MoMA收藏。',
    description: '一个沉浸式装置空间，用废弃塑料瓶制作的"海洋"在LED灯光的照射下发出幽蓝的光，观众需要穿过这个空间才能到达下一个展厅。',
    valuation: '¥ 420,000',
    year: '2024',
    material: '装置艺术 废弃塑料 约5000个塑料瓶 LED',
    audioDuration: 185,
    guideText:
      '现在请跟随我走进徐文恺的沉浸式装置作品《塑料海洋》。您脚下和四周这近5000个塑料瓶，是艺术家和志愿者们花了一个月从深圳周边海滩上捡回来的。每一个瓶子的标签上都写着它被捡到的具体地点。穿过这个空间时，您有没有感到一种被塑料包围的压抑感？这正是徐文恺想要的效果——他说："我不希望这件作品是好看的，我希望它让人不安。因为海洋的现状，真的让人不安。"',
  },
  {
    name: '最后的冰盖',
    artist: '徐文恺',
    artistBio: '徐文恺（1987- ），中国新媒体艺术领域的代表人物。',
    description: '一件大型冰块装置，冰块内部封存着从北极采集的空气样本。展厅的温度被刻意调高，观众可以亲眼目睹冰块缓缓融化的过程。',
    valuation: '¥ 350,000',
    year: '2025',
    material: '装置艺术 冰 北极空气样本 约2吨',
    audioDuration: 148,
    guideText:
      '《最后的冰盖》是一件"活"的作品——它在展览期间持续变化。冰块里封存的空气是徐文恺2024年亲自去北极格陵兰岛采集的，那是工业革命之前就存在于地球上的纯净空气。展厅温度比其他区域高了2度，冰块在展览的三个月内会完全融化。徐文恺说，每次冰块的重量减少一公斤，就相当于为观众呈现了一个冷酷的事实：地球上的冰川，正在以这个速度消失。',
  },
  {
    name: '自画像·像素系列',
    artist: '张月薇',
    artistBio: '张月薇（1990- ），伦敦艺术大学硕士。作品探索数字原住民一代的身份认同，用像素和 glitch（信号干扰）美学描绘Z世代的内心世界。',
    description: '一幅由数百万个像素点构成的自画像，画面中某些区域会"随机"出现信号干扰般的色块扭曲，但走近看会发现这些"错误"其实是精心设计的。',
    valuation: '¥ 168,000',
    year: '2025',
    material: '数字微喷 120×150cm 版数5+2AP',
    audioDuration: 128,
    guideText:
      '张月薇的《自画像·像素系列》是Z世代艺术家的典型表达。乍看之下像是一张被压缩损坏的照片，但仔细观察会发现每一个色块的位置都是精心计算过的。那些"故障"区域其实拼出了她从出生到现在所有的重要日期——生日、入学、第一次出国旅行……张月薇说，这一代人生来就与数字技术共生，我们的记忆早已不再是纯粹的"真实"，而是经过了像素、滤镜、压缩的数字化产物。',
  },
  {
    name: '虚拟偶像的黄昏',
    artist: '张月薇',
    artistBio: '张月薇（1990- ），伦敦艺术大学硕士。',
    description: '一幅合成影像作品，当红虚拟偶像在夕阳下缓缓"关机"，她的身体逐渐分解成粒子消散，画面配着伤感的电子音乐。',
    valuation: '¥ 195,000',
    year: '2024',
    material: '单屏影像 有声彩色 6分40秒 版数8+2AP',
    audioDuration: 142,
    guideText:
      '最后我们来看张月薇的影像作品《虚拟偶像的黄昏》。作品灵感来自2023年一个知名虚拟主播突然宣布"毕业"（终止活动）的事件，那一天有几十万年轻观众在直播间哭了。张月薇用3D建模还原了这个场景——虚拟偶像的身体粒子化消散的过程，每个粒子的运动轨迹都对应着她社交媒体上真实粉丝的ID。张月薇提出了一个深刻的问题：如果我们为之投入情感的对象是虚拟的，那么我们的情感，是真实的吗？',
  },
];

function buildExhibits(exhibitions: Exhibition[]): Exhibit[] {
  const exhibits: Exhibit[] = [];
  const datasets: Array<Array<{
    name: string;
    artist: string;
    artistBio: string;
    description: string;
    valuation: string;
    year: string;
    material: string;
    audioDuration: number;
    guideText: string;
  }>> = [EXH1_ARTISTS_DATA, EXH2_ARTISTS_DATA, EXH3_ARTISTS_DATA];

  const AUDIO_URLS = [
    'https://cdn.pixabay.com/download/audio/2022/10/18/audio_31c2d5d4bc.mp3?filename=ambient-piano-110015.mp3',
    'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=the-best-jazz-club-in-new-orleans-164472.mp3',
    'https://cdn.pixabay.com/download/audio/2023/06/13/audio_6d6d54d4cc.mp3?filename=relaxing-mountains-rivers-streams-running-water-18178.mp3',
    'https://cdn.pixabay.com/download/audio/2022/08/23/audio_d16737dc28.mp3?filename=lofi-study-112191.mp3',
    'https://cdn.pixabay.com/download/audio/2022/08/09/audio_9db46d772f.mp3?filename=morning-routine-114893.mp3',
  ];

  const NO_AUDIO_EXHIBIT_INDICES: Record<number, number[]> = {
    0: [2, 7],
    1: [4],
    2: [1, 8],
  };

  exhibitions.forEach((exh, exhIdx) => {
    const data = datasets[exhIdx];
    const noAudioIndices = NO_AUDIO_EXHIBIT_INDICES[exhIdx] || [];
    for (let i = 0; i < 10; i++) {
      const item = data[i];
      const seed = `exh${exhIdx + 1}-exhibit-${i + 1}`;
      const hasNoAudio = noAudioIndices.includes(i);
      exhibits.push({
        id: uid('exb', exhIdx * 10 + i + 1),
        exhibitionId: exh.id,
        name: item.name,
        artist: item.artist,
        artistBio: item.artistBio,
        description: item.description,
        image: `https://picsum.photos/seed/${seed}/800/1000`,
        valuation: item.valuation,
        year: item.year,
        material: item.material,
        audioUrl: hasNoAudio ? '' : AUDIO_URLS[i % AUDIO_URLS.length],
        audioDuration: item.audioDuration,
        guideText: item.guideText,
        qrCode: `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(`exhibit://${exh.id}/${exhIdx * 10 + i + 1}`)}&size=200x200`,
        hotspotPosition: {
          x: (i % 5) * 20 + 10,
          y: (Math.floor(i / 5)) * 40 + 20,
        },
        sceneId: `scene-${exhIdx}-${Math.floor(i / 5)}`,
      });
    }
  });

  return exhibits;
}

function buildTicketTypes(exhibitions: Exhibition[]): TicketType[] {
  const ticketTypes: TicketType[] = [];
  const today = formatDate(new Date('2026-06-17'));
  const futureDates = generateDates(today, 30);

  exhibitions.forEach((exh, exhIdx) => {
    const baseIdx = exhIdx * 3;
    const freeDates = generateDates(exh.startDate, 92).filter(
      (d) => d >= today && d <= exh.endDate
    );
    const paidDates = futureDates.filter((d) => d >= exh.startDate && d <= exh.endDate);
    const guideDates = futureDates.filter((d) => d >= exh.startDate && d <= exh.endDate);

    ticketTypes.push({
      id: uid('ttp', baseIdx + 1),
      exhibitionId: exh.id,
      name: 'free',
      displayName: '预约免费票',
      price: 0,
      description: '每天限200人，需预约入场，包含展览全场参观，不含导览。',
      benefits: ['展览全场参观', '需提前预约', '可使用展厅公共设施'],
      dailyQuotaPerDate: generateDailyQuota(
        freeDates.length > 30 ? freeDates.slice(0, 30) : freeDates,
        200
      ),
    });

    ticketTypes.push({
      id: uid('ttp', baseIdx + 2),
      exhibitionId: exh.id,
      name: 'paid',
      displayName: '付费票',
      price: 88,
      description: '每天限150人，展览全场+电子导览册。',
      benefits: [
        '展览全场通行',
        '赠送电子导览册',
        '展厅咖啡厅9折优惠',
      ],
      dailyQuotaPerDate: generateDailyQuota(paidDates, 150),
    });

    ticketTypes.push({
      id: uid('ttp', baseIdx + 3),
      exhibitionId: exh.id,
      name: 'guide',
      displayName: '导览票',
      price: 168,
      description: '每天限50人，含专业讲解+前排观展+纪念册。',
      benefits: [
        '展览全场通行',
        '专业讲解员全程导览',
        '前排观展优先权',
        '赠送精美纪念册',
      ],
      dailyQuotaPerDate: generateDailyQuota(guideDates, 50),
    });
  });

  return ticketTypes;
}

const SAMPLE_NAMES = [
  '张三', '李四', '王五', '赵六', '陈七', '刘八', '周九', '吴十',
  '郑小明', '王晓华', '李雪梅', '张伟伟', '陈思远', '刘梦瑶', '周俊杰', '吴思琪',
  '孙雨涵', '杨子轩', '朱雅婷', '何嘉欣', '郭浩然', '马梓萱', '林子墨', '罗晨曦',
  '梁梓豪', '宋欣怡', '谢文轩', '唐雨桐', '韩家乐', '冯紫涵', '于浩然', '董梦琪',
  '萧雨泽', '程宇涵', '曹诗琪', '袁俊杰', '邓思远', '许梦瑶', '傅雨涵', '沈嘉怡',
  '曾子轩', '彭雅婷', '吕梓萱', '苏浩然', '蒋欣怡', '蔡文轩', '贾雨桐', '丁紫涵',
  '魏家乐', '薛梦琪',
];

const SAMPLE_PHONES = [
  '13800138000', '13900139000', '13700137000', '13600136000', '13500135000',
  '15900159000', '15800158000', '15700157000', '15600156000', '15500155000',
  '18600186000', '18700187000', '18800188000', '18900189000', '19900199000',
  '18000180000', '18100181000', '18200182000', '18300183000', '18400184000',
  '13000130000', '13100131000', '13200132000', '13300133000', '13400134000',
  '15000150000', '15100151000', '15200152000', '15300153000', '15400154000',
  '17700177000', '17800178000', '17600176000', '17500175000', '17300173000',
  '19100191000', '19200192000', '19300193000', '19700197000', '19800198000',
  '18500185000', '18600186001', '18700187001', '18800188001', '18900189001',
  '13900139001', '13800138001', '13700137001', '13600136001', '13500135001',
];

const ORDER_STATUSES: Array<'pending' | 'paid' | 'used' | 'cancelled' | 'refunded'> = [
  'paid', 'paid', 'paid', 'paid', 'paid', 'paid', 'paid', 'paid',
  'used', 'used', 'used', 'used', 'used', 'used',
  'pending', 'pending', 'pending',
  'cancelled',
  'refunded',
];

const VERIFIERS = ['李核验', '王检票', '张验票', '赵督导', '陈组长'];

function buildOrders(
  exhibitions: Exhibition[],
  ticketTypes: TicketType[]
): { orders: TicketOrder[]; verifications: VerificationRecord[] } {
  const orders: TicketOrder[] = [];
  const verifications: VerificationRecord[] = [];

  const usedIds = new Set<string>();
  const paidIds = new Set<string>();

  const today = new Date('2026-06-17');

  for (let i = 0; i < 50; i++) {
    const exh = exhibitions[i % exhibitions.length];
    const exhTicketTypes = ticketTypes.filter((t) => t.exhibitionId === exh.id);
    const ticketType = exhTicketTypes[i % exhTicketTypes.length];

    const dayOffset = i === 0 ? 0 : Math.floor(Math.random() * 30) - 15;
    const visitDateObj = new Date(today);
    visitDateObj.setDate(visitDateObj.getDate() + dayOffset);
    const visitDate = formatDate(visitDateObj);

    const timeSlot = TIME_SLOTS[i % TIME_SLOTS.length];
    const quantity = [1, 1, 1, 2, 2, 3][Math.floor(Math.random() * 6)] || 1;
    const status = ORDER_STATUSES[i % ORDER_STATUSES.length];

    const createDaysAgo = Math.floor(Math.random() * 40) + 1;
    const createdAtObj = new Date(today);
    createdAtObj.setDate(createdAtObj.getDate() - createDaysAgo);
    const createdAt = createdAtObj.toISOString();

    let paidAt: string | undefined;
    let verifiedAt: string | undefined;

    if (status === 'paid' || status === 'used' || status === 'refunded') {
      const paidHoursLater = Math.floor(Math.random() * 24) + 1;
      const paidAtObj = new Date(createdAtObj);
      paidAtObj.setHours(paidAtObj.getHours() + paidHoursLater);
      paidAt = paidAtObj.toISOString();
      paidIds.add(`ord-${String(i + 1).padStart(4, '0')}`);
    }

    if (status === 'used') {
      const verifiedAtObj = new Date(visitDate);
      const [slotStart] = timeSlot.split('-');
      const [hour, min] = slotStart.split(':').map(Number);
      verifiedAtObj.setHours(hour + Math.floor(Math.random() * 2), min + Math.floor(Math.random() * 45));
      verifiedAt = verifiedAtObj.toISOString();
      usedIds.add(`ord-${String(i + 1).padStart(4, '0')}`);
    }

    const orderId = uid('ord', i + 1);
    const visitorName = SAMPLE_NAMES[i % SAMPLE_NAMES.length];
    const visitorPhone = SAMPLE_PHONES[i % SAMPLE_PHONES.length];

    orders.push({
      id: orderId,
      orderNo: `EXH${exh.id.slice(-4)}${visitDate.replace(/-/g, '')}${String(i + 1).padStart(4, '0')}`,
      exhibitionId: exh.id,
      ticketTypeId: ticketType.id,
      visitorName,
      visitorPhone,
      visitDate,
      timeSlot,
      quantity,
      totalAmount: ticketType.price * quantity,
      status,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(`ticket://${orderId}`)}&size=300x300`,
      createdAt,
      paidAt,
      verifiedAt,
    });

    if (usedIds.has(orderId)) {
      verifications.push({
        id: uid('ver', verifications.length + 1),
        orderId,
        exhibitionId: exh.id,
        verifiedAt: verifiedAt as string,
        verifierName: VERIFIERS[Math.floor(Math.random() * VERIFIERS.length)],
        status: 'success',
      });
    }
  }

  return { orders, verifications };
}

function buildSurveys(exhibitions: Exhibition[]): {
  surveys: Survey[];
  questions: SurveyQuestion[];
} {
  const surveys: Survey[] = [];
  const questions: SurveyQuestion[] = [];

  exhibitions.forEach((exh, exhIdx) => {
    const surveyId = uid('sur', exhIdx + 1);
    surveys.push({
      id: surveyId,
      exhibitionId: exh.id,
      title: `${exh.title} - 观众体验问卷`,
      description:
        '感谢您参观本次展览！请花2分钟填写以下问卷，您的反馈对我们非常重要。完成问卷可在出口处领取精美小礼品一份。',
      status: 'published',
      createdAt: new Date('2026-06-01').toISOString(),
    });

    const qList = [
      {
        type: 'rating' as const,
        title: '您对本次展览的整体满意度如何？（1-5分，5分为非常满意）',
        required: true,
        order: 1,
      },
      {
        type: 'single' as const,
        title: '您最喜欢的展品类别是？',
        options: ['油画/绘画作品', '装置/新媒体艺术', '雕塑/立体作品', '影像/摄影作品', '都很喜欢'],
        required: true,
        order: 2,
      },
      {
        type: 'single' as const,
        title: '您向朋友推荐本次展览的可能性有多大？（0-10分）',
        options: ['0-3分（不太推荐）', '4-6分（可能推荐）', '7-8分（比较推荐）', '9-10分（强烈推荐）'],
        required: true,
        order: 3,
      },
      {
        type: 'multiple' as const,
        title: '您认为以下哪些方面可以改进？（可多选）',
        options: ['展览动线/指示系统', '展品介绍文字', '导览服务/音频导览', '票务预约流程', '场馆设施/休息区', '周边商品/纪念品', '餐饮服务', '其他（请在下方补充说明）'],
        required: false,
        order: 4,
      },
      {
        type: 'text' as const,
        title: '您还有什么其他建议或想对我们说的话？',
        required: false,
        order: 5,
      },
    ];

    qList.forEach((q, qIdx) => {
      questions.push({
        id: uid('sq', exhIdx * 5 + qIdx + 1),
        surveyId,
        ...q,
      });
    });
  });

  return { surveys, questions };
}

function buildSurveySubmissions(
  surveys: Survey[],
  orders: TicketOrder[],
  questions: SurveyQuestion[]
): SurveySubmission[] {
  const submissions: SurveySubmission[] = [];

  const usedOrders = orders.filter((o) => o.status === 'used' || o.status === 'paid');

  for (let i = 0; i < 20; i++) {
    const survey = surveys[i % surveys.length];
    const relatedOrder = usedOrders[i % usedOrders.length];
    const surveyQuestions = questions.filter((q) => q.surveyId === survey.id);

    const answers: Record<string, unknown> = {};

    surveyQuestions.forEach((q) => {
      if (q.type === 'rating') {
        const ratings = [4, 4, 5, 5, 5, 3, 4, 5];
        answers[q.id] = ratings[i % ratings.length];
      } else if (q.type === 'single') {
        if (q.title.includes('满意度') || q.title.includes('推荐')) {
          const vals = q.options ? q.options : [];
          const idxs = [2, 3, 3, 2, 3, 1, 3, 2, 3, 3];
          answers[q.id] = vals[idxs[i % idxs.length] % vals.length];
        } else {
          answers[q.id] = q.options ? q.options[i % q.options.length] : '';
        }
      } else if (q.type === 'multiple') {
        const n = (i % 3) + 1;
        const opts: string[] = [];
        if (q.options) {
          for (let k = 0; k < n; k++) {
            const pick = q.options[(i + k * 2) % q.options.length];
            if (!opts.includes(pick)) opts.push(pick);
          }
        }
        answers[q.id] = opts;
      } else if (q.type === 'text') {
        const texts = [
          '',
          '展览非常棒，希望能有更多这样的高质量展览！',
          '很棒，下次还会来。',
          '展品介绍如果能再多一些就更好了。',
          '',
          '希望能增加更多亲子相关的互动项目。',
          '建议在每个展品旁边增加二维码导览，很方便。',
          '',
          '印象派展非常震撼，真迹就是不一样！',
          '青年艺术家展很有意思，看到了很多新奇的表达方式。',
          '',
          '希望下次可以延长展期，或者增加夜场！',
        ];
        answers[q.id] = texts[i % texts.length];
      }
    });

    const submittedObj = new Date(relatedOrder?.visitDate || '2026-06-15');
    submittedObj.setHours(10 + (i % 7), (i * 13) % 60);
    const submittedAt = submittedObj.toISOString();

    submissions.push({
      id: uid('ssm', i + 1),
      surveyId: survey.id,
      orderId: relatedOrder?.id,
      visitorName: relatedOrder?.visitorName,
      visitorPhone: relatedOrder?.visitorPhone,
      answers,
      submittedAt,
    });
  }

  return submissions;
}

export function seed(): void {
  const existingExhibitions = dataStore.getAll('exhibitions');
  if (existingExhibitions.length > 0) {
    console.log('Seed skipped: data already exists');
    return;
  }

  dataStore.clear();

  const exhibitions = buildExhibitions();
  const exhibits = buildExhibits(exhibitions);
  const ticketTypes = buildTicketTypes(exhibitions);
  const { orders, verifications } = buildOrders(exhibitions, ticketTypes);
  const { surveys, questions } = buildSurveys(exhibitions);
  const submissions = buildSurveySubmissions(surveys, orders, questions);

  exhibitions.forEach((e) => dataStore.create('exhibitions', e.id, e));
  exhibits.forEach((e) => dataStore.create('exhibits', e.id, e));
  ticketTypes.forEach((t) => dataStore.create('ticketTypes', t.id, t));
  orders.forEach((o) => dataStore.create('orders', o.id, o));
  surveys.forEach((s) => dataStore.create('surveys', s.id, s));
  questions.forEach((q) => dataStore.create('surveyQuestions', q.id, q));
  submissions.forEach((s) => dataStore.create('surveySubmissions', s.id, s));
  verifications.forEach((v) => dataStore.create('verifications', v.id, v));
}

export default seed;
