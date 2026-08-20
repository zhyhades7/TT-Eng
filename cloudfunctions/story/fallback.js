// 离线兜底剧情：请求没带用户自己的 API Key，或者 LLM 调用失败时使用。
// 目的有两个：1) 保证游戏永远不会卡死；2) 让用户在没申请 API Key 之前也能把整个小程序跑通看效果。
// 内置五个固定短篇（忽略传入的 level，难度统一对标高中-四六级 CEFR B1-B2），跟首页五个预设主题一一对应：
//   space      - 太空探险 / 星海信号
//   forest     - 奇幻森林 / 回声橡树
//   island     - 无人岛求生 / 废弃灯塔
//   city       - 未来都市 / 赛博朋克追寻
//   mystery    - 校园悬疑 / 解谜游戏
// 首页传来 themeId 时直接精确匹配对应故事（不会再互相撞车）；只有"自定义"主题（没有 themeId 或
// themeId 不在 STORY_SETS 里）才退回到关键词粗略匹配，匹配不中就用 island 兜底。
// node_id 的格式是 "storyKey:localNodeId"，客户端原样传回即可让服务器知道走到哪个故事的哪一步。

const LIGHTHOUSE_NODES = {
  start: {
    text_en:
      "The ferry drops you off at a small, abandoned island just as the sun begins to set. According to the old map your grandfather left you, a lighthouse stands somewhere near the cliffs, holding a secret he never had the chance to explain. The wind carries a faint, salty smell, and the only sound is the gentle murmur of waves against the rocks. Ahead of you, through the mist, you can just make out the silhouette of a tall stone tower.",
    hint_zh: '你独自登上一座荒岛，来寻找祖父留下的秘密。',
    vocab: [
      { word: 'abandoned', phonetic: '/əˈbændənd/', zh: '被遗弃的', example: 'a small, abandoned island' },
      { word: 'faint', phonetic: '/feɪnt/', zh: '微弱的', example: 'a faint, salty smell' },
      { word: 'murmur', phonetic: '/ˈmɜːrmər/', zh: '低语，轻声', example: 'the gentle murmur of waves' },
      { word: 'silhouette', phonetic: '/ˌsɪluˈet/', zh: '轮廓，剪影', example: 'the silhouette of a tall stone tower' },
    ],
    choices: [
      { id: 'A', text_en: 'Push open the heavy lighthouse door.', text_zh: '推开灯塔那扇沉重的门' },
      { id: 'B', text_en: 'Walk around the tower first, looking for another way in.', text_zh: '先绕着灯塔走一圈,找找别的入口' },
    ],
    is_ending: false,
    mood: 'ruins',
    next: 's2',
  },
  s2: {
    text_en:
      "Inside, the air is cool and still. Dust covers every surface, and a spiral staircase winds upward into darkness. Halfway up, you find a small room that must have been the keeper's office. A rusted lantern sits on the desk, its light long gone, next to a leather notebook that has somehow survived the years. As you open it, the pages are fragile but the ink has not completely faded. You can read a few lines: 'If the light ever goes out, follow the sound of the sea, not the sound of the wind.'",
    hint_zh: '你在灯塔里找到一本旧笔记本，上面写着一句奇怪的提示。',
    vocab: [
      { word: 'rusted', phonetic: '/ˈrʌstɪd/', zh: '生锈的', example: 'A rusted lantern sits on the desk' },
      { word: 'fragile', phonetic: '/ˈfrædʒaɪl/', zh: '脆弱的，易碎的', example: 'the pages are fragile' },
      { word: 'faded', phonetic: '/ˈfeɪdɪd/', zh: '褪色的，逐渐消失的', example: 'the ink has not completely faded' },
      { word: 'keeper', phonetic: '/ˈkiːpər/', zh: '看守人，管理员', example: "the keeper's office" },
    ],
    choices: [
      { id: 'A', text_en: 'Take the notebook and keep climbing the stairs.', text_zh: '带上笔记本，继续往上爬' },
      { id: 'B', text_en: 'Look for a way down toward the sound of the sea.', text_zh: '找路下去，靠近海浪的声音' },
    ],
    is_ending: false,
    mood: 'ruins',
    next: 'branch',
  },
  branch: {
    text_en:
      "At the top of the stairs, you reach the lamp room. The great glass lens is cracked but still catches the last orange light of sunset, scattering it across the walls like scattered gems. Through the glass, you notice two things at once: a narrow path leading down toward the rocks and the sound of the sea, and a second, smaller door in the ceiling that seems to lead to a hidden platform above. Your grandfather's notebook mentioned the sea — but curiosity pulls you toward the door above.",
    hint_zh: '你站在灯塔顶端，必须在"往海边走"和"往上探索隐藏平台"之间做选择。',
    vocab: [
      { word: 'cracked', phonetic: '/krækt/', zh: '有裂缝的', example: 'The great glass lens is cracked' },
      { word: 'scattering', phonetic: '/ˈskætərɪŋ/', zh: '使散开，散射', example: 'scattering it across the walls' },
      { word: 'narrow', phonetic: '/ˈnæroʊ/', zh: '狭窄的', example: 'a narrow path leading down toward the rocks' },
      { word: 'curiosity', phonetic: '/ˌkjʊriˈɑːsəti/', zh: '好奇心', example: 'curiosity pulls you toward the door above' },
    ],
    choices: [
      { id: 'A', text_en: 'Follow the path down toward the sea, as the notebook said.', text_zh: '照笔记本说的，往海边走' },
      { id: 'B', text_en: 'Climb through the hidden door above instead.', text_zh: '不听劝告，往上爬去看隐藏平台' },
    ],
    is_ending: false,
    mood: 'ruins',
    next_A: 'sea1',
    next_B: 'light1',
  },
  sea1: {
    text_en:
      "You climb down toward the rocks, and the sound of the sea grows louder with every step. Near the water, half-buried in wet sand, you spot something that gleams faintly — a small metal box, its lid rusted shut. As you dig it out, a wave rolls in and washes over your feet, cold and sudden. Inside the box, wrapped in old cloth, is a single brass key and a folded letter with your grandfather's handwriting on it.",
    hint_zh: '你在海边挖出一个铁盒，里面有钥匙和祖父的信。',
    vocab: [
      { word: 'gleams', phonetic: '/ɡliːmz/', zh: '闪烁微光', example: 'something that gleams faintly' },
      { word: 'buried', phonetic: '/ˈberid/', zh: '被埋藏的', example: 'half-buried in wet sand' },
      { word: 'brass', phonetic: '/bræs/', zh: '黄铜制的', example: 'a single brass key' },
      { word: 'folded', phonetic: '/ˈfoʊldɪd/', zh: '折叠起来的', example: 'a folded letter' },
    ],
    choices: [
      { id: 'A', text_en: 'Open the letter right away.', text_zh: '立刻打开信读一读' },
      { id: 'B', text_en: 'Save the letter and go back to try the key in the lighthouse first.', text_zh: '先不看信，回灯塔试试这把钥匙' },
    ],
    is_ending: false,
    mood: 'ocean',
    next: 'sea_end',
  },
  light1: {
    text_en:
      "You push through the small door and pull yourself onto a hidden platform above the lamp room. To your surprise, this is not empty — someone built a tiny shelter here, long ago, out of driftwood and old sailcloth. Inside, you find a telescope pointed out toward the open sea, and next to it, a stack of letters tied together with string. The handwriting on the top letter is unmistakably your grandfather's, and it is addressed to a name you don't recognize.",
    hint_zh: '你爬上隐藏平台，发现了祖父留下的一堆信件。',
    vocab: [
      { word: 'shelter', phonetic: '/ˈʃeltər/', zh: '避难所，庇护所', example: 'someone built a tiny shelter here' },
      { word: 'driftwood', phonetic: '/ˈdrɪftwʊd/', zh: '浮木', example: 'out of driftwood and old sailcloth' },
      { word: 'telescope', phonetic: '/ˈtelɪskoʊp/', zh: '望远镜', example: 'a telescope pointed out toward the open sea' },
      { word: 'unmistakably', phonetic: '/ˌʌnmɪˈsteɪkəbli/', zh: '毫无疑问地', example: "unmistakably your grandfather's" },
    ],
    choices: [
      { id: 'A', text_en: 'Read the letters to find out who they were written to.', text_zh: '读信，看看这些信是写给谁的' },
      { id: 'B', text_en: 'Look through the telescope first.', text_zh: '先用望远镜看看远处' },
    ],
    is_ending: false,
    mood: 'space',
    next: 'light_end',
  },
  sea_end: {
    text_en:
      "You unfold the letter with careful hands. Your grandfather's words are simple: he writes that this island was where he first learned patience, watching the same light turn every night for a stranger's safe return. He never became a keeper himself, but he never forgot the lesson. Folding the letter back up, you look out at the darkening water, and for the first time, the island doesn't feel abandoned at all — it feels like a place someone loved. You decide you will come back, and maybe bring the key with you, to see what else it might open.",
    hint_zh: '你读了祖父的信，明白了这座岛对他的意义，故事在温暖的余韵中结束。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'ocean',
  },
  light_end: {
    text_en:
      "The letters, it turns out, were never sent — each one addressed to a friend your grandfather lost touch with during a storm, decades ago. Reading them, you realize he spent years coming back to this platform, writing what he never had the courage to say out loud. Through the telescope, the horizon glows with the last light of the day. You carefully retie the string around the letters and decide to keep them safe, thinking that some stories are worth finishing, even late. As you climb back down, the lighthouse feels a little less abandoned than before.",
    hint_zh: '你读懂了祖父未曾寄出的信，故事在感伤又温暖的氛围中结束。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'space',
  },
};

const SPACE_NODES = {
  start: {
    text_en:
      "Six months into your first deployment aboard the research station Aurora, you've grown used to the silence of deep space. Tonight, though, the silence breaks. A faint signal flickers across your console, pulsing in a pattern too steady to be random. Commander Reyes glances over your shoulder, frowning at the readout. 'That's not one of ours,' she says quietly. The signal seems to be drifting closer, coming from somewhere near the debris field just outside your scanning range.",
    hint_zh: '你是空间站上的实习学员，午夜发现了一个来历不明的神秘信号。',
    vocab: [
      { word: 'flickers', phonetic: '/ˈflɪkərz/', zh: '闪烁', example: 'A faint signal flickers across your console' },
      { word: 'steady', phonetic: '/ˈstedi/', zh: '稳定的', example: 'a pattern too steady to be random' },
      { word: 'readout', phonetic: '/ˈriːdaʊt/', zh: '读数，显示', example: 'frowning at the readout' },
      { word: 'debris', phonetic: '/dəˈbriː/', zh: '碎片', example: 'the debris field just outside your scanning range' },
    ],
    choices: [
      { id: 'A', text_en: 'Ask permission to launch a small probe toward the signal.', text_zh: '申请发射小型探测器靠近信号' },
      { id: 'B', text_en: "Try to decode the signal's pattern first, from the safety of the station.", text_zh: '先在站内安全地尝试破译信号规律' },
    ],
    is_ending: false,
    mood: 'space',
    next: 's2',
  },
  s2: {
    text_en:
      "You spend the next hour working the problem, and slowly a pattern emerges: it isn't random noise, and it isn't a distress call either. It's numbers — a sequence repeating over and over, growing slightly longer each time, like something learning to speak. Commander Reyes authorizes a closer look. As the station's telescope zooms in, you catch your first glimpse of the source: a small, unfamiliar object tumbling slowly against the stars, its surface glinting with an odd, metallic sheen.",
    hint_zh: '信号原来是一串不断变长的数字序列，指挥官批准你们靠近观察源头。',
    vocab: [
      { word: 'sequence', phonetic: '/ˈsiːkwəns/', zh: '序列', example: 'It\'s numbers — a sequence repeating over and over' },
      { word: 'authorizes', phonetic: '/ˈɔːθəraɪzɪz/', zh: '批准，授权', example: 'Commander Reyes authorizes a closer look' },
      { word: 'glimpse', phonetic: '/ɡlɪmps/', zh: '一瞥', example: 'you catch your first glimpse of the source' },
      { word: 'tumbling', phonetic: '/ˈtʌmblɪŋ/', zh: '翻滚', example: 'a small, unfamiliar object tumbling slowly' },
    ],
    choices: [
      { id: 'A', text_en: 'Request permission to bring the object aboard for analysis.', text_zh: '申请把物体带回站内分析' },
      { id: 'B', text_en: 'Suit up and examine it yourself in open space.', text_zh: '穿上太空服，亲自到舱外查看' },
    ],
    is_ending: false,
    mood: 'space',
    next: 'branch',
  },
  branch: {
    text_en:
      "The object drifts within range of the station's cargo arm, close enough now to study properly. Two paths open up in front of you. You could request a full analysis in the station's lab — slow, careful, by the book. Or you could suit up and examine it yourself out in open space, getting answers faster but leaving less room to be cautious.",
    hint_zh: '神秘物体已经飘到货舱臂能够得到的范围，你必须选择带回实验室还是亲自出舱查看。',
    vocab: [
      { word: 'cargo', phonetic: '/ˈkɑːrɡoʊ/', zh: '货物', example: "the station's cargo arm" },
      { word: 'analysis', phonetic: '/əˈnæləsɪs/', zh: '分析', example: 'a full analysis in the station\'s lab' },
      { word: 'examine', phonetic: '/ɪɡˈzæmɪn/', zh: '检查，检验', example: 'examine it yourself out in open space' },
      { word: 'cautious', phonetic: '/ˈkɔːʃəs/', zh: '谨慎的', example: 'leaving less room to be cautious' },
    ],
    choices: [
      { id: 'A', text_en: 'Bring it aboard the station for analysis.', text_zh: '把它带上站内进行分析' },
      { id: 'B', text_en: 'Suit up and examine it yourself in open space.', text_zh: '穿上太空服亲自到舱外检查' },
    ],
    is_ending: false,
    mood: 'space',
    next_A: 'lab1',
    next_B: 'space1',
  },
  lab1: {
    text_en:
      "The object is small enough to fit in the airlock, and the lab team works through the night to scan it layer by layer. What they find changes everything: beneath the metallic shell is something almost organic, a structure that pulses faintly in rhythm with the signal you first detected. It isn't a machine sending a message. It's alive, or it once was, and it has been drifting through the dark for a very long time, waiting for someone to listen.",
    hint_zh: '实验室扫描发现,金属外壳下竟藏着有机结构,物体似乎曾经"活着"。',
    vocab: [
      { word: 'airlock', phonetic: '/ˈerlɑːk/', zh: '气闸舱', example: 'The object is small enough to fit in the airlock' },
      { word: 'organic', phonetic: '/ɔːrˈɡænɪk/', zh: '有机的', example: 'something almost organic' },
      { word: 'pulses', phonetic: '/ˈpʌlsɪz/', zh: '搏动', example: 'a structure that pulses faintly' },
      { word: 'rhythm', phonetic: '/ˈrɪðəm/', zh: '节奏', example: 'in rhythm with the signal' },
    ],
    choices: [
      { id: 'A', text_en: 'Help the team log everything before reporting to Earth.', text_zh: '帮助团队记录一切,再向地球汇报' },
      { id: 'B', text_en: 'Stay by its side and watch it a little longer.', text_zh: '留在它身边,再多观察一会儿' },
    ],
    is_ending: false,
    mood: 'space',
    next: 'end_lab',
  },
  space1: {
    text_en:
      "You clip your tether to the station and push off toward the object, your suit lights cutting a narrow path through the dark. Up close, it's stranger than the scans suggested — warm to the touch despite the cold of space, and etched with patterns that shift slightly whenever your light passes over them. For a moment, you swear you feel it respond, not with sound, but with a kind of pressure, like something reaching back.",
    hint_zh: '你亲自出舱靠近物体,发现它温热而且表面花纹会随光线移动,像是在回应你。',
    vocab: [
      { word: 'tether', phonetic: '/ˈteðər/', zh: '系绳', example: 'You clip your tether to the station' },
      { word: 'etched', phonetic: '/etʃt/', zh: '蚀刻的', example: 'etched with patterns' },
      { word: 'shift', phonetic: '/ʃɪft/', zh: '移动，变化', example: 'patterns that shift slightly' },
      { word: 'respond', phonetic: '/rɪˈspɑːnd/', zh: '回应', example: 'you feel it respond' },
    ],
    choices: [
      { id: 'A', text_en: 'Stay calm and let it finish whatever it is doing.', text_zh: '保持镇定,让它把动作做完' },
      { id: 'B', text_en: 'Gently reach out and touch it back.', text_zh: '轻轻伸手回触它' },
    ],
    is_ending: false,
    mood: 'space',
    next: 'end_space',
  },
  end_lab: {
    text_en:
      "Over the following weeks, the station's scientists confirm what you suspected: it's a seed, of sorts, one launched long ago by a civilization that no longer exists in any form you'd recognize. It was never meant to reach anyone — only to keep drifting, keep signaling, in case someone, somewhere, was listening. You help the team log everything they can before sending word back to Earth. For the first time since you arrived at Aurora, the silence of deep space feels less empty.",
    hint_zh: '科学家确认物体是一颗古老文明留下的"种子",故事在温暖的发现感中结束。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'space',
  },
  end_space: {
    text_en:
      "You don't have words for what happens next, only a feeling — warmth, and something like gratitude, passing briefly between you and the object before it goes still again. Back inside the station, you try to explain it to Commander Reyes, and she listens without interrupting, then nods slowly. 'Some things don't need decoding,' she says. 'You already understood.' You look back out at the stars, and for the first time, deep space doesn't feel quite so silent, or quite so far from home.",
    hint_zh: '你与神秘物体之间传递了一种无法言说的温暖感受,故事在宁静中收尾。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'space',
  },
};

const FOREST_NODES = {
  start: {
    text_en:
      "You're eighteen, and you've hiked this trail a hundred times, but today the forest feels different — quieter, somehow, like it's holding its breath. Sunlight slips through the leaves in uneven patches, and the path ahead splits in a way you don't remember. As you pause to get your bearings, a low sound rolls through the trees, not quite wind, not quite a voice. It seems to be coming from somewhere deep in the woods, near the massive, ancient oak your grandmother always warned you to leave alone.",
    hint_zh: '你在熟悉的树林里迷了路,一个低沉的声音从祖母警告过你别靠近的老橡树方向传来。',
    vocab: [
      { word: 'uneven', phonetic: '/ʌnˈiːvən/', zh: '不均匀的', example: 'in uneven patches' },
      { word: 'bearings', phonetic: '/ˈberɪŋz/', zh: '方位，方向感', example: 'to get your bearings' },
      { word: 'massive', phonetic: '/ˈmæsɪv/', zh: '巨大的', example: 'the massive, ancient oak' },
      { word: 'ancient', phonetic: '/ˈeɪnʃənt/', zh: '古老的', example: 'the massive, ancient oak' },
    ],
    choices: [
      { id: 'A', text_en: 'Follow the sound toward the old oak.', text_zh: '循着声音走向那棵老橡树' },
      { id: 'B', text_en: 'Stick to the familiar trail and ignore it.', text_zh: '继续走熟悉的小路,不去理会' },
    ],
    is_ending: false,
    mood: 'forest',
    next: 's2',
  },
  s2: {
    text_en:
      "Curiosity wins, and you leave the path behind, weaving between trees that seem to lean in closer the deeper you go. The forest grows unusually still — no birds, no rustling leaves, just your own footsteps and that low, steady hum. When you finally reach a small clearing, you stop short. The ancient oak stands at its center, its bark twisted into shapes almost like a face, and for a moment, you could swear one of its knots blinks.",
    hint_zh: '你穿过异常安静的树林,来到老橡树所在的空地,树皮的纹路仿佛一张脸。',
    vocab: [
      { word: 'weaving', phonetic: '/ˈwiːvɪŋ/', zh: '穿梭', example: 'weaving between trees' },
      { word: 'rustling', phonetic: '/ˈrʌslɪŋ/', zh: '沙沙作响', example: 'no rustling leaves' },
      { word: 'clearing', phonetic: '/ˈklɪərɪŋ/', zh: '空地', example: 'you finally reach a small clearing' },
      { word: 'twisted', phonetic: '/ˈtwɪstɪd/', zh: '扭曲的', example: 'its bark twisted into shapes' },
    ],
    choices: [
      { id: 'A', text_en: 'Step closer and speak to the oak.', text_zh: '走近一些,试着跟橡树说话' },
      { id: 'B', text_en: 'Wait quietly to see what happens next.', text_zh: '安静等待,看看接下来会发生什么' },
    ],
    is_ending: false,
    mood: 'forest',
    next: 'branch',
  },
  branch: {
    text_en:
      "The oak's voice, when it finally speaks, is slow and creaking, like wood settling after a long winter. It tells you that something has gone missing from the forest — a spark of light that kept the smaller creatures safe through the dark months — and offers you a choice. You could search the hollow beneath its roots, where the light was last seen, or follow a trail of silver moss deeper into the woods, where something has clearly been dragging it away.",
    hint_zh: '橡树开口说话,告诉你森林里丢失了一道守护光,你要在两条线索中选一条去找。',
    vocab: [
      { word: 'creaking', phonetic: '/ˈkriːkɪŋ/', zh: '嘎吱作响', example: 'slow and creaking' },
      { word: 'hollow', phonetic: '/ˈhɑːloʊ/', zh: '树洞，空洞', example: 'the hollow beneath its roots' },
      { word: 'roots', phonetic: '/ruːts/', zh: '根', example: 'beneath its roots' },
      { word: 'dragging', phonetic: '/ˈdræɡɪŋ/', zh: '拖拽', example: 'something has clearly been dragging it away' },
    ],
    choices: [
      { id: 'A', text_en: "Search the hollow beneath the oak's roots.", text_zh: '在橡树根部的树洞里寻找' },
      { id: 'B', text_en: 'Follow the trail of silver moss deeper into the forest.', text_zh: '沿着银色苔藓的痕迹深入树林' },
    ],
    is_ending: false,
    mood: 'forest',
    next_A: 'hollow1',
    next_B: 'moss1',
  },
  hollow1: {
    text_en:
      "You kneel at the base of the oak and reach into the hollow between its roots, half expecting your hand to meet nothing but dirt. Instead, your fingers close around something small and warm, pulsing faintly like a heartbeat. You lift it into the light: a tiny, glowing seed, dimmer than it should be, as though it's been fading slowly for a long time, forgotten in the dark.",
    hint_zh: '你在树洞里摸到一颗微微发光的种子,它的光芒正在逐渐变暗。',
    vocab: [
      { word: 'kneel', phonetic: '/niːl/', zh: '跪下', example: 'You kneel at the base of the oak' },
      { word: 'pulsing', phonetic: '/ˈpʌlsɪŋ/', zh: '搏动', example: 'pulsing faintly like a heartbeat' },
      { word: 'dimmer', phonetic: '/ˈdɪmər/', zh: '更暗淡的', example: 'dimmer than it should be' },
      { word: 'fading', phonetic: '/ˈfeɪdɪŋ/', zh: '逐渐消失', example: "it's been fading slowly" },
    ],
    choices: [
      { id: 'A', text_en: 'Carry the seed straight back to the oak.', text_zh: '立刻把种子带回橡树身边' },
      { id: 'B', text_en: 'Cup it carefully and wait for it to grow brighter on its own.', text_zh: '小心捧着它,等它自己重新亮起来' },
    ],
    is_ending: false,
    mood: 'forest',
    next: 'end_hollow',
  },
  moss1: {
    text_en:
      "The silver moss leads you further than you expected, winding around roots and over fallen logs until it ends at the base of a narrow ravine. Curled at the bottom, half-hidden by leaves, is a small fox with fur that seems to shimmer faintly in the low light. It looks up at you, startled, one paw resting protectively over something small and glowing tucked beneath its body.",
    hint_zh: '苔藓小径带你来到一处沟壑,一只小狐狸正用爪子小心护着一样发光的东西。',
    vocab: [
      { word: 'winding', phonetic: '/ˈwaɪndɪŋ/', zh: '蜿蜒', example: 'winding around roots' },
      { word: 'ravine', phonetic: '/rəˈviːn/', zh: '沟壑', example: 'the base of a narrow ravine' },
      { word: 'shimmer', phonetic: '/ˈʃɪmər/', zh: '闪烁微光', example: 'fur that seems to shimmer faintly' },
      { word: 'protectively', phonetic: '/prəˈtektɪvli/', zh: '保护性地', example: 'resting protectively over something' },
    ],
    choices: [
      { id: 'A', text_en: 'Sit quietly and wait for the fox to trust you.', text_zh: '安静坐下,等待狐狸放下戒备' },
      { id: 'B', text_en: 'Slowly reach out to see what it is guarding.', text_zh: '慢慢伸手,看看它在护着什么' },
    ],
    is_ending: false,
    mood: 'forest',
    next: 'end_moss',
  },
  end_hollow: {
    text_en:
      "You carry the fading seed back to the oak, cupping it carefully in your hands. The moment it touches the old bark, warm light spreads slowly through the tree's roots, and the forest around you seems to exhale, birdsong returning in soft waves. The oak's voice, when it thanks you, sounds a little less tired than before. Walking home, you notice the woods don't feel strange anymore — just old, and quietly grateful.",
    hint_zh: '你把种子送回橡树身边,森林重新恢复生机,故事在温暖的谢意中结束。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'forest',
  },
  end_moss: {
    text_en:
      "You don't take the light from the fox — not when it's looking at you like that, guarding it so carefully. Instead, you sit quietly at the edge of the ravine until the fox's guard relaxes, just enough to let you see: it wasn't stealing the light at all, only keeping it warm, sheltering something too fragile to survive alone. You leave them both undisturbed and make your way back through the trees, carrying nothing but the strange, quiet feeling that the forest trusted you with a secret.",
    hint_zh: '你没有夺走小狐狸守护的光,反而理解了它的用心,故事在信任感中收尾。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'forest',
  },
};

const CYBERPUNK_NODES = {
  start: {
    text_en:
      "The rain in Meridian City never really stops — it just gets absorbed into the endless flicker of neon signs. You're eighteen, alone in your room, when an old radio your sister left behind suddenly crackles to life. It shouldn't even work anymore; the whole device looks broken beyond repair. But through the static, you hear three words in her unmistakable voice: 'Find the archive.' She vanished from the city's network six months ago, and with her, every trace of her identity vanished too.",
    hint_zh: '你收到失踪半年的姐姐传来的神秘信号，决定去寻找真相。',
    vocab: [
      { word: 'flicker', phonetic: '/ˈflɪkər/', zh: '闪烁', example: 'the endless flicker of neon signs' },
      { word: 'crackles', phonetic: '/ˈkrækəlz/', zh: '发出噼啪声', example: 'suddenly crackles to life' },
      { word: 'static', phonetic: '/ˈstætɪk/', zh: '静电噪音', example: 'through the static' },
      { word: 'unmistakable', phonetic: '/ˌʌnmɪˈsteɪkəbl/', zh: '确定无疑的', example: 'her unmistakable voice' },
    ],
    choices: [
      { id: 'A', text_en: 'Head to the old data archive across town right away.', text_zh: '直接前往城另一头那个旧数据档案馆' },
      { id: 'B', text_en: "First check your sister's old apartment for clues.", text_zh: '先去姐姐的旧公寓找线索' },
    ],
    is_ending: false,
    mood: 'cyber',
    next: 's2',
  },
  s2: {
    text_en:
      "You choose your path and step out into the rain-soaked streets, your hoodie pulled low to avoid the drones patrolling overhead. Every corner is covered by surveillance cameras, their red lights blinking like watchful eyes. When you finally arrive, you find something strange: a small chip, no bigger than your fingernail, hidden inside a crack in the wall. It's encrypted — you can tell just by looking at the pattern of lights along its edge — and it hums faintly, almost like it's waiting to be found.",
    hint_zh: '你在城市里躲避无人机监控，找到了一枚神秘的加密芯片。',
    vocab: [
      { word: 'drones', phonetic: '/droʊnz/', zh: '无人机', example: 'the drones patrolling overhead' },
      { word: 'surveillance', phonetic: '/sərˈveɪləns/', zh: '监控', example: 'covered by surveillance cameras' },
      { word: 'encrypted', phonetic: '/ɪnˈkrɪptɪd/', zh: '加密的', example: "It's encrypted" },
      { word: 'faintly', phonetic: '/ˈfeɪntli/', zh: '微弱地', example: 'it hums faintly' },
    ],
    choices: [
      { id: 'A', text_en: 'Take the chip somewhere safe before examining it.', text_zh: '先把芯片带到安全的地方再研究' },
      { id: 'B', text_en: 'Try to read it right there, on the street.', text_zh: '就在街上直接尝试读取芯片' },
    ],
    is_ending: false,
    mood: 'cyber',
    next: 'branch',
  },
  branch: {
    text_en:
      "Back in your room, you connect the chip to an old terminal, and the screen fills with fragments of corrupted data. Most of it is unreadable, but two file names catch your eye: one labeled 'ARCHIVE_CORE,' glowing steady and safe, and another labeled 'GHOST_NET,' flickering unstably like it might vanish at any second. Your instinct tells you that whichever one you open first, there may be no going back.",
    hint_zh: '芯片里有两个文件，你必须选择先打开哪一个，而且可能没有回头路。',
    vocab: [
      { word: 'fragments', phonetic: '/ˈfrægmənts/', zh: '碎片', example: 'fragments of corrupted data' },
      { word: 'corrupted', phonetic: '/kəˈrʌptɪd/', zh: '损坏的', example: 'fragments of corrupted data' },
      { word: 'instinct', phonetic: '/ˈɪnstɪŋkt/', zh: '直觉', example: 'Your instinct tells you' },
      { word: 'unstably', phonetic: '/ʌnˈsteɪbli/', zh: '不稳定地', example: 'flickering unstably' },
    ],
    choices: [
      { id: 'A', text_en: "Open the file labeled 'ARCHIVE_CORE'.", text_zh: '打开标记为 ARCHIVE_CORE 的文件' },
      { id: 'B', text_en: "Open the file labeled 'GHOST_NET' instead.", text_zh: '打开标记为 GHOST_NET 的文件' },
    ],
    is_ending: false,
    mood: 'cyber',
    next_A: 'archive1',
    next_B: 'ghost1',
  },
  archive1: {
    text_en:
      "You open ARCHIVE_CORE, and rows of data unfold before you — employment records, security footage, personal logs. Buried deep inside, you find a video log recorded by your sister the night before she disappeared. Her face is tired but calm as she says: 'If you're watching this, I found something the city doesn't want anyone to know. I hid it somewhere safe — somewhere they'd never think to look: the old library, under the reading lamp on the third floor.'",
    hint_zh: '你在档案里找到姐姐失踪前留下的视频，她说自己把东西藏在了旧图书馆。',
    vocab: [
      { word: 'employment', phonetic: '/ɪmˈplɔɪmənt/', zh: '雇佣，工作记录', example: 'employment records' },
      { word: 'footage', phonetic: '/ˈfʊtɪdʒ/', zh: '影像资料', example: 'security footage' },
      { word: 'buried', phonetic: '/ˈberid/', zh: '埋藏很深的，隐藏的', example: 'Buried deep inside, you find a video log' },
      { word: 'disappeared', phonetic: '/ˌdɪsəˈpɪərd/', zh: '消失了', example: 'the night before she disappeared' },
    ],
    choices: [
      { id: 'A', text_en: 'Head straight to the old library to find what she hid.', text_zh: '立刻前往老图书馆找到姐姐藏起来的东西' },
      { id: 'B', text_en: 'Save the location for later and keep digging through the archive first.', text_zh: '先不急着去，继续挖一挖档案馆里剩下的数据' },
    ],
    is_ending: false,
    mood: 'cyber',
    next: 'end_archive',
  },
  ghost1: {
    text_en:
      "You open GHOST_NET instead, and immediately your terminal floods with warning messages. This isn't a file — it's a live connection, and someone, or something, is already on the other end. An anonymous message appears, typed letter by letter: 'You found her signal because I let you. She's not missing. She's hiding from people who work for the same city council that pays your rent. If you want the truth, meet me at the old transit tunnel at midnight — alone.'",
    hint_zh: '你打开了另一个文件，发现有人一直在暗中观察你，并邀请你午夜见面。',
    vocab: [
      { word: 'floods', phonetic: '/flʌdz/', zh: '涌入，充满', example: 'your terminal floods with warning messages' },
      { word: 'anonymous', phonetic: '/əˈnɑːnɪməs/', zh: '匿名的', example: 'An anonymous message appears' },
      { word: 'council', phonetic: '/ˈkaʊnsəl/', zh: '委员会', example: 'the same city council' },
      { word: 'transit', phonetic: '/ˈtrænzɪt/', zh: '运输，中转', example: 'the old transit tunnel' },
    ],
    choices: [
      { id: 'A', text_en: 'Agree to meet the stranger at midnight.', text_zh: '答应午夜去见这个陌生人' },
      { id: 'B', text_en: 'Ignore the message and try to trace where it came from instead.', text_zh: '不理会这条消息，试着反过来追踪它的来源' },
    ],
    is_ending: false,
    mood: 'cyber',
    next: 'end_ghost',
  },
  end_archive: {
    text_en:
      "You reach the old library just before dawn, one of the few buildings that still keeps real paper books. Under the reading lamp on the third floor, exactly where she said, you find a small notebook wrapped in cloth. Inside are not codes or secrets, but simply years of her handwritten notes — proof that she never stopped searching for a way to protect people like you from the very system hunting her. For the first time in six months, the signal in your chest doesn't feel like static. It feels like hope.",
    hint_zh: '你在图书馆找到姐姐留下的笔记本，明白了她一直在默默保护你，故事温暖收尾。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'cyber',
  },
  end_ghost: {
    text_en:
      "You meet the stranger at the old transit tunnel, where the only light comes from a single flickering bulb. They pull back their hood — and for a second, your heart stops, because it's not a stranger at all. It's your sister, older and thinner than you remember, but unmistakably her. 'I couldn't come home,' she says quietly, 'not until I knew you were ready to understand why I left, and strong enough to help me finish what I started.' For the first time in six months, you're not searching for her anymore. You're standing right beside her.",
    hint_zh: '午夜见面的陌生人竟然就是失踪的姐姐，故事在重逢中收尾。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'cyber',
  },
};

const MYSTERY_NODES = {
  start: {
    text_en:
      "The invitation appeared in your locker with no name attached — just a single line: 'Tonight, 9 PM, the old clock tower. Bring nothing but your curiosity.' You're eighteen, and you've heard rumors about this: an underground puzzle game some students play, one that supposedly nobody has ever finished. You almost don't go. But when you arrive at the base of the clock tower, the door is already open, and a folded note waits on the first step: 'Five clues. One truth. Choose carefully — some doors, once closed, do not open again.'",
    hint_zh: '你收到一封神秘邀请函，前往传说中从未有人通关的地下解谜游戏。',
    vocab: [
      { word: 'invitation', phonetic: '/ˌɪnvɪˈteɪʃn/', zh: '邀请函', example: 'The invitation appeared in your locker' },
      { word: 'rumors', phonetic: '/ˈruːmərz/', zh: '谣言，传闻', example: "you've heard rumors about this" },
      { word: 'underground', phonetic: '/ˈʌndərɡraʊnd/', zh: '地下的，秘密的', example: 'an underground puzzle game' },
      { word: 'curiosity', phonetic: '/ˌkjʊriˈɑːsəti/', zh: '好奇心', example: 'nothing but your curiosity' },
    ],
    choices: [
      { id: 'A', text_en: 'Step inside and follow the first clue immediately.', text_zh: '立刻走进去，跟着第一条线索走' },
      { id: 'B', text_en: 'Text a friend your location before going in, just in case.', text_zh: '先把你的位置发给朋友，以防万一' },
    ],
    is_ending: false,
    mood: 'mystery',
    next: 's2',
  },
  s2: {
    text_en:
      "Inside, the tower is colder than you expected, lit only by a string of small lanterns leading upward. The first clue is carved into the wall: a riddle about a girl named Wren, who was said to have solved the whole puzzle two years ago — and was never seen again afterward. Local legend says she's still somewhere in the tower, but you've always assumed that was just a story students tell to scare freshmen. Halfway up the stairs, you find her name scratched into the stone, followed by seven words: 'The truth is heavier than the lie.'",
    hint_zh: '你发现两年前解开谜题的女生从此再也没出现过，塔里刻着她的名字。',
    vocab: [
      { word: 'carved', phonetic: '/kɑːrvd/', zh: '雕刻的', example: 'The first clue is carved into the wall' },
      { word: 'riddle', phonetic: '/ˈrɪdl/', zh: '谜语', example: 'a riddle about a girl named Wren' },
      { word: 'legend', phonetic: '/ˈledʒənd/', zh: '传说', example: 'Local legend says' },
      { word: 'scratched', phonetic: '/skrætʃt/', zh: '刻划的', example: 'her name scratched into the stone' },
    ],
    choices: [
      { id: 'A', text_en: 'Keep climbing toward the next clue.', text_zh: '继续往上爬去找下一条线索' },
      { id: 'B', text_en: 'Look around this floor more carefully first.', text_zh: '先仔细搜索这一层' },
    ],
    is_ending: false,
    mood: 'mystery',
    next: 'branch',
  },
  branch: {
    text_en:
      "At the top of the stairs, the passage splits. To your left, a heavy door marked with a symbol of a key — clearly the 'safe' path the game intends for you to follow. To your right, a narrow gap in the wall, unmarked, cold air drifting out of it like it leads somewhere the game was never meant to show you. Something about the unmarked gap makes your pulse quicken, half in fear, half in a kind of curiosity you can't quite explain.",
    hint_zh: '你面前出现了两条路：一条是游戏设计好的"安全门"，一条是没有标记的神秘缝隙。',
    vocab: [
      { word: 'symbol', phonetic: '/ˈsɪmbl/', zh: '符号', example: 'marked with a symbol of a key' },
      { word: 'unmarked', phonetic: '/ʌnˈmɑːrkt/', zh: '没有标记的', example: 'a narrow gap in the wall, unmarked' },
      { word: 'drifting', phonetic: '/ˈdrɪftɪŋ/', zh: '飘出，漂移', example: 'cold air drifting out of it' },
      { word: 'pulse', phonetic: '/pʌls/', zh: '脉搏', example: 'makes your pulse quicken' },
    ],
    choices: [
      { id: 'A', text_en: 'Go through the marked door, the "safe" path.', text_zh: '走那扇有标记的门,选择安全路线' },
      { id: 'B', text_en: 'Squeeze through the unmarked gap instead.', text_zh: '挤进那条没有标记的缝隙' },
    ],
    is_ending: false,
    mood: 'mystery',
    next_A: 'key1',
    next_B: 'gap1',
  },
  key1: {
    text_en:
      "You take the marked door, and it leads you into a bright, carefully designed room full of mechanical puzzles — gears, levers, a locked chest in the center. It's clearly built for the game, and clearly meant to be solved. After several tries, you realize the gears only make sense if you arrange them in the order of a school class schedule you recognize: Wren's own. When the chest finally clicks open, inside is not treasure, but a single photograph of five students — including Wren, and, to your shock, your own homeroom teacher, twenty years younger.",
    hint_zh: '你在机关房里解开谜题,发现锁住的箱子里藏着一张令人震惊的老照片。',
    vocab: [
      { word: 'gears', phonetic: '/ɡɪərz/', zh: '齿轮', example: 'gears, levers, a locked chest' },
      { word: 'arrange', phonetic: '/əˈreɪndʒ/', zh: '排列，安排', example: 'arrange them in the order' },
      { word: 'schedule', phonetic: '/ˈskedʒuːl/', zh: '时间表，课程表', example: 'a school class schedule' },
      { word: 'photograph', phonetic: '/ˈfoʊtəɡræf/', zh: '照片', example: 'a single photograph of five students' },
    ],
    choices: [
      { id: 'A', text_en: 'Take the photograph downstairs to find out more.', text_zh: '带着照片下楼,想弄清楚更多真相' },
      { id: 'B', text_en: 'Put it back and keep exploring this room.', text_zh: '把照片放回去,继续搜索这间房' },
    ],
    is_ending: false,
    mood: 'mystery',
    next: 'end_key',
  },
  gap1: {
    text_en:
      "You squeeze through the unmarked gap, and the air changes immediately — no longer cold, but warm, and full of a strange, steady hum. The passage opens into a hidden room that was clearly not part of the game: shelves of old research notes, a whiteboard covered in half-erased equations, and a chair still pushed back, as if someone left in a hurry. On the whiteboard, barely visible, is a single sentence: 'If you're reading this, the game already knows you're here. Ask the puzzle master for the truth, not the ending.'",
    hint_zh: '你钻进隐藏房间,发现这里根本不属于游戏设定,墙上留着一行诡异的提示。',
    vocab: [
      { word: 'steady', phonetic: '/ˈstedi/', zh: '稳定的，持续的', example: 'a strange, steady hum' },
      { word: 'equations', phonetic: '/ɪˈkweɪʒnz/', zh: '方程式', example: 'half-erased equations' },
      { word: 'erased', phonetic: '/ɪˈreɪst/', zh: '被擦除的', example: 'half-erased equations' },
      { word: 'hurry', phonetic: '/ˈhɜːri/', zh: '匆忙', example: 'as if someone left in a hurry' },
    ],
    choices: [
      { id: 'A', text_en: 'Look for the "puzzle master" the note mentions.', text_zh: '按提示去找那位"谜题主人"' },
      { id: 'B', text_en: 'Read through the research notes first.', text_zh: '先翻阅那些研究笔记' },
    ],
    is_ending: false,
    mood: 'mystery',
    next: 'end_gap',
  },
  end_key: {
    text_en:
      "You bring the photograph downstairs, where a girl about your age is waiting — not a ghost, not a legend, but Wren herself, very much alive. She smiles, unsurprised. 'Most people choose the safe door,' she says. 'It was never really about the puzzle. It was about who's willing to ask real questions instead of just following the marked path.' She takes the photograph gently from your hands. 'Welcome to the actual game. It starts tomorrow, if you want it.'",
    hint_zh: '传说中失踪的女生其实一直都在,谜题的真正意义也随之揭晓。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'mystery',
  },
  end_gap: {
    text_en:
      "You find the puzzle master exactly where the note said you would — not hiding, but simply waiting, as if she knew someone would eventually find this room. It's Wren, older than the legends made her sound, and completely unharmed. 'Everyone assumes I disappeared,' she says, closing her research notebook. 'I just got tired of playing games other people designed for me, so I built my own room instead — one with a door nobody thought to look for.' She looks at you carefully. 'You're the first person who ever chose the gap over the key. That says something.'",
    hint_zh: '你找到了传说中的"谜题主人",她其实一直在用这个游戏寻找和自己一样的人。',
    vocab: [],
    choices: [],
    is_ending: true,
    mood: 'mystery',
  },
};

const STORY_SETS = {
  space: SPACE_NODES,
  forest: FOREST_NODES,
  island: LIGHTHOUSE_NODES,
  city: CYBERPUNK_NODES,
  mystery: MYSTERY_NODES,
};

const DEFAULT_STORY_KEY = 'island';

// 只有自定义主题（没有 themeId，或者 themeId 不是上面五个已知 key）才会走关键词匹配。
const KEYWORD_ROUTES = [
  { key: 'mystery', words: ['悬疑', '推理', '解谜', '侦探', '谜题', '谜', 'mystery', 'detective', 'puzzle'] },
  { key: 'city', words: ['赛博', '朋克', '未来', '科技', '机器人', '数字', '虚拟', 'cyber', 'sci-fi', 'scifi', 'robot'] },
  { key: 'space', words: ['太空', '宇宙', '星际', '飞船', '外星', 'space', 'galaxy', 'astronaut', 'spaceship'] },
  { key: 'forest', words: ['森林', '树林', '精灵', '自然', 'forest', 'jungle', 'elf', 'fairy'] },
  { key: 'island', words: ['海岛', '荒岛', '孤岛', '求生', '沙漠', 'island', 'survival', 'castaway', 'desert'] },
];

function pickStoryKeyByKeyword(themeText) {
  const text = (themeText || '').toLowerCase();
  for (const route of KEYWORD_ROUTES) {
    if (route.words.some((kw) => text.includes(kw.toLowerCase()))) return route.key;
  }
  return DEFAULT_STORY_KEY;
}

function pickStoryKey(themeId, themeText) {
  if (themeId && STORY_SETS[themeId]) return themeId;
  return pickStoryKeyByKeyword(themeText);
}

function pickNextLocalNodeId(nodes, currentLocalNodeId, choiceId) {
  const node = nodes[currentLocalNodeId];
  if (!node) return 'start';
  if (node.next) return node.next;
  if (choiceId === 'A' && node.next_A) return node.next_A;
  if (choiceId === 'B' && node.next_B) return node.next_B;
  return node.next_A || node.next_B || Object.keys(nodes)[Object.keys(nodes).length - 1];
}

function toScenePayload(node) {
  return {
    text_en: node.text_en,
    hint_zh: node.hint_zh,
    vocab: node.vocab,
    choices: node.choices,
    is_ending: node.is_ending,
    mood: node.mood,
  };
}

function getFallbackScene({ isStart, currentNodeId, choiceId, theme, themeId }) {
  if (isStart) {
    const storyKey = pickStoryKey(themeId, theme);
    const nodes = STORY_SETS[storyKey];
    return { scene: toScenePayload(nodes.start), nodeId: `${storyKey}:start` };
  }

  const [storyKey, localNodeId] = (currentNodeId || `${DEFAULT_STORY_KEY}:start`).split(':');
  const nodes = STORY_SETS[storyKey] || STORY_SETS[DEFAULT_STORY_KEY];
  const resolvedStoryKey = STORY_SETS[storyKey] ? storyKey : DEFAULT_STORY_KEY;

  const nextLocalId = pickNextLocalNodeId(nodes, localNodeId, choiceId);
  const node = nodes[nextLocalId] || nodes.start;
  return { scene: toScenePayload(node), nodeId: `${resolvedStoryKey}:${nextLocalId}` };
}

module.exports = { getFallbackScene };
