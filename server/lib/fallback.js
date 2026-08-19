// 离线兜底剧情：没有配置 DEEPSEEK_API_KEY，或者 LLM 调用失败时使用。
// 目的有两个：1) 保证游戏永远不会卡死；2) 让用户在没申请 API Key 之前也能把整个小程序跑通看效果。
// 内置三个固定短篇（忽略传入的 level，难度统一对标高中-四六级 CEFR B1-B2）：
//   lighthouse - 废弃灯塔 / 悬疑温情
//   cyberpunk  - 赛博朋克 / 反乌托邦追寻
//   mystery    - 悬疑解谜 / 校园都市传说
// 根据 theme 文本里的关键词粗略挑一个故事；挑不中就用 lighthouse 兜底。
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
  lighthouse: LIGHTHOUSE_NODES,
  cyberpunk: CYBERPUNK_NODES,
  mystery: MYSTERY_NODES,
};

const CYBERPUNK_KEYWORDS = ['赛博', '朋克', '未来', '科技', '机器人', '太空', '数字', '虚拟', 'cyber', 'sci-fi', 'scifi', 'robot'];
const MYSTERY_KEYWORDS = ['悬疑', '推理', '解谜', '侦探', '谜题', '谜', 'mystery', 'detective', 'puzzle'];

function pickStoryKey(themeText) {
  const text = (themeText || '').toLowerCase();
  if (CYBERPUNK_KEYWORDS.some((kw) => text.includes(kw.toLowerCase()))) return 'cyberpunk';
  if (MYSTERY_KEYWORDS.some((kw) => text.includes(kw.toLowerCase()))) return 'mystery';
  return 'lighthouse';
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

function getFallbackScene({ isStart, currentNodeId, choiceId, theme }) {
  if (isStart) {
    const storyKey = pickStoryKey(theme);
    const nodes = STORY_SETS[storyKey];
    return { scene: toScenePayload(nodes.start), nodeId: `${storyKey}:start` };
  }

  const [storyKey, localNodeId] = (currentNodeId || 'lighthouse:start').split(':');
  const nodes = STORY_SETS[storyKey] || LIGHTHOUSE_NODES;
  const resolvedStoryKey = STORY_SETS[storyKey] ? storyKey : 'lighthouse';

  const nextLocalId = pickNextLocalNodeId(nodes, localNodeId, choiceId);
  const node = nodes[nextLocalId] || nodes.start;
  return { scene: toScenePayload(node), nodeId: `${resolvedStoryKey}:${nextLocalId}` };
}

module.exports = { getFallbackScene };
