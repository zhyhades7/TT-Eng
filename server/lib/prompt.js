// 构造给 LLM 的 system / user prompt
// 采用"可理解输入 i+1"原则：正文用读者已掌握的词汇和语法写，
// 每个场景刻意引入几个"高一级"的生词，但必须让生词能从上下文猜出大意，不能让生词挡住理解。
// 支持 9 档细分难度：初一/初二/初三、高一/高二/高三、四级、六级、雅思，
// 词汇范围和句式复杂度逐级递增。

const LEVEL_PROFILES = {
  junior1: {
    label: '初一',
    readerDesc: '中国初一学生（英语学习约1年，CEFR pre-A1~A1）。刚接触英语不久，只掌握最基础的入门词汇（数字、颜色、家人、日常动作、简单形容词，约600-800词）和最简单的句型（主谓宾、there be、一般现在时）。',
    baseVocabDesc: '小学到初一入门阶段的基础词汇和最简单句型',
    iPlusOneDesc: '1-2 个"高一级"生词，必须是具体的名词或简单动词，紧贴日常生活场景，一眼能猜出大概意思',
    sentenceDesc: '只用主谓宾等最简单的句型，几乎不出现从句，句子要短、要直白',
    lengthDesc: '60-100 词左右',
  },
  junior2: {
    label: '初二',
    readerDesc: '中国初二学生（CEFR A1-A2）。词汇量约1200-1500词，刚学会一般过去时、一般将来时，能读懂简单的时间/条件状语从句。',
    baseVocabDesc: '初一初二核心词汇和基础时态句型',
    iPlusOneDesc: '2-3 个"高一级"生词，选自初二初三大纲词汇，具体形象、容易通过上下文猜出含义',
    sentenceDesc: '以简单句为主，可以出现一个基础的时间/条件状语从句，不要多重从句嵌套',
    lengthDesc: '100-140 词左右',
  },
  junior3: {
    label: '初三',
    readerDesc: '正在备战中考的中国初三学生（CEFR A2）。已经掌握中考核心词汇（约1600词），能读懂中等难度短文，接触过宾语从句、简单被动语态。',
    baseVocabDesc: '中考核心1600词范围内的词汇和句型',
    iPlusOneDesc: '2-4 个"高一级"生词，选自中考高频拓展词汇或简单的高中低频词，避免抽象学术词汇',
    sentenceDesc: '可以出现一个宾语从句或简单被动语态，但不要堆砌多个语法难点在同一句里',
    lengthDesc: '120-160 词左右',
  },
  senior1: {
    label: '高一',
    readerDesc: '中国高一学生（CEFR A2-B1）。词汇正从初中过渡到高中，开始建立高考3500词的基础，接触定语从句和非谓语动词的初步用法。',
    baseVocabDesc: '中考词汇加上高一新增的词汇和句型',
    iPlusOneDesc: '3-4 个"高一级"生词，选自高考核心词表里中等难度的部分',
    sentenceDesc: '可以出现一个定语从句或分词状语，句式比初中略复杂，但避免多个语法难点叠加',
    lengthDesc: '140-180 词左右',
  },
  senior2: {
    label: '高二',
    readerDesc: '中国高二学生（CEFR B1）。词汇和语法基础比较扎实，正在冲刺高考3500词的全面覆盖。',
    baseVocabDesc: '高考核心词汇的大部分范围',
    iPlusOneDesc: '3-5 个"高一级"生词，选自高考高频词或四级基础词',
    sentenceDesc: '从句、分词状语等语法点可以比较自由地出现，但不要在同一句里堆砌多个语法难点',
    lengthDesc: '160-200 词左右',
  },
  senior3: {
    label: '高三',
    readerDesc: '正在冲刺高考的中国高三学生（CEFR B1+）。高考核心词汇已基本掌握，需要巩固和拓展。',
    baseVocabDesc: '高考核心词汇的全面覆盖范围',
    iPlusOneDesc: '4-5 个"高一级"生词，选自四级核心词或略超出高考大纲的拓展词',
    sentenceDesc: '句式可以更丰富，允许一句里出现1-2个语法点组合（比如从句加分词状语）',
    lengthDesc: '180-220 词左右',
  },
  cet4: {
    label: '大学四级',
    readerDesc: '备考大学英语四级的学习者（CEFR B1-B2）。已经掌握高考词汇，正在扩展四级核心词汇和常见搭配。',
    baseVocabDesc: '高考词汇加上四级核心词范围内的词汇和句式',
    iPlusOneDesc: '3-5 个"高一级"生词，选自四级以上高频词、六级基础词，或者精准但不算特别刁钻的书面词汇',
    sentenceDesc: '句式可以比读者水平略复杂（比如从句、分词状语），但不要堆砌多个语法难点在同一句里',
    lengthDesc: '150-220 词左右',
  },
  cet6: {
    label: '大学六级',
    readerDesc: '已经通过四级、正在备考六级的学习者（CEFR B2）。词汇和句式的理解能力比四级阶段更强，开始接触更书面化的表达。',
    baseVocabDesc: '四级核心词汇加上六级新增词汇范围内的词汇和句式',
    iPlusOneDesc: '4-6 个"高一级"生词，选自六级高频词、雅思托福常见词，或者比基础替换词更精确的书面表达',
    sentenceDesc: '可以自由使用从句、非谓语动词等结构，允许适度的长难句，但整体依然要保持可读',
    lengthDesc: '180-250 词左右',
  },
  ielts: {
    label: '雅思',
    readerDesc:
      '目标雅思 6.5-7.5 或托福 90-105 分的学习者（CEFR B2，冲刺 C1）。他们已经掌握四六级词汇和基本学术表达，需要向更地道、更精确的书面英语靠拢。',
    baseVocabDesc: '四六级词汇和雅思托福基础学术词汇范围内的词汇、以及从句/非谓语动词等较复杂句式',
    iPlusOneDesc:
      '4-6 个"高一级"生词，优先选雅思托福高频学术词汇、精确的书面表达、或者地道的搭配（collocation），这些词要在语境中体现出比基础替换词更精确的含义差异',
    sentenceDesc: '鼓励使用更丰富的从句结构和恰当的学术化句式变化，但依然要保证整体可读，不能句句都是长难句',
    lengthDesc: '200-280 词左右',
  },
};

const DEFAULT_LEVEL = 'cet4';
const MOOD_TAGS = 'forest, space, ocean, city, mystery, desert, village, ruins, snow, cave, cyber';

function resolveLevel(level) {
  return LEVEL_PROFILES[level] ? level : DEFAULT_LEVEL;
}

function buildSystemPrompt(level) {
  const profile = LEVEL_PROFILES[resolveLevel(level)];

  return `你是一个专为中国英语学习者设计的互动冒险故事引擎，名字叫"纸上冒险"。

【读者画像】
${profile.readerDesc}

【核心教学原则：可理解输入 (i+1)】
1. 正文的主体词汇和句式必须是读者已经掌握的（${profile.baseVocabDesc}）。
2. 每个场景刻意引入 ${profile.iPlusOneDesc}。
3. 这些生词必须能通过上下文、同位语、简单的解释性语言让读者大致猜出含义，绝不能让生词造成理解障碍或需要查词典才能继续读下去。
4. ${profile.sentenceDesc}。

【输出格式】
你必须只输出一个合法的 JSON 对象（不要有任何 JSON 之外的文字、不要用 markdown 代码块），字段如下：
{
  "text_en": "英文正文，2-3段，总长${profile.lengthDesc}，第一人称或第二人称叙事，有画面感",
  "hint_zh": "一句话中文剧情提示，只提示情节走向和情绪，不能是英文原文的直接翻译，用于学生卡壳时点开看",
  "vocab": [
    {"word": "英文原形（小写，除非专有名词）", "phonetic": "国际音标，如 /əˈbændənd/", "zh": "中文释义，尽量精简，1-4字或短语", "example": "该词在正文中出现的那句原句，完整摘录"}
  ],
  "choices": [
    {"id": "A", "text_en": "选项的英文描述，简短的一句话或短语", "text_zh": "简短中文引导语，提示这个选择大致会往什么方向发展，不是翻译"}
  ],
  "is_ending": false,
  "mood": "从这些标签里选一个最贴近当前场景氛围的：${MOOD_TAGS}"
}

【规则】
- vocab 数组必须包含符合上面要求数量的词，且这些词必须真实出现在 text_en 里。
- choices 数组包含 2-3 个选项，除非 is_ending 为 true（此时 choices 为空数组）。
- 故事进行到第 6-8 个场景左右时，应该自然收尾，把 is_ending 设为 true，text_en 写出一个有余韵的结局，此时不需要 vocab 之外的新生词也可以留空数组。
- 结局要呼应之前玩家做出的选择，让人感觉选择是有意义的。
- 保持语气温暖、有想象力，适合独立阅读的青少年到成年学习者。
- 【内容安全，硬性要求】全部内容必须适合 14 周岁以下未成年人阅读：禁止暴力、血腥、恐怖/惊悚渲染、死亡的具体描写、自伤/自杀、毒品/酒精/烟草、赌博、恋爱/暧昧/两性相关情节、脏话骂人的话、任何形式的歧视或欺凌描写。悬疑/冒险类主题可以保留紧张感和悬念，但要用"未知""发现""解谜"这种探索感代替恐惧和惊吓，冲突的化解方式应该是勇气、智慧、合作，不能靠暴力手段。
- 只输出 JSON，不要输出任何解释性文字。`;
}

function buildUserPrompt({ theme, isStart, historySummary, lastChoiceText }) {
  if (isStart) {
    return `请开始一个全新的冒险故事，主题/设定是："${theme}"。这是故事的第一个场景，请在 text_en 里简洁地建立背景、主角处境，并在结尾自然引出选择。`;
  }

  return `这是故事的延续。

故事主题设定："${theme}"

到目前为止发生的剧情摘要（按时间顺序）：
${historySummary}

玩家刚刚做出的选择是："${lastChoiceText}"

请基于以上剧情和玩家的选择，生成下一个场景。保持人物、地点、物品的连贯性，不要凭空引入和之前剧情矛盾的设定。`;
}

module.exports = { LEVEL_PROFILES, DEFAULT_LEVEL, buildSystemPrompt, buildUserPrompt };
