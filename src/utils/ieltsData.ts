// 雅思 7.5 英文语料库

export interface InternalWord {
  word: string;
  phonetic: string;
  definition: string;
  sentence: string;
  translation: string;
  category: 'AWL' | 'Collocation' | 'Idiom';
}

export interface ReadingArticle {
  id: string;
  title: string;
  category: string;
  level: string; // e.g. "IELTS 7.5"
  content: string;
  difficultSentences: {
    sentence: string;
    analysis: string; // 语法主干剖析
    translation: string;
  }[];
  questions: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}

export interface WritingTask {
  id: string;
  type: 'Task 1' | 'Task 2';
  title: string;
  prompt: string;
  sampleAnswer75: string; // 7.5 分示范范文
}

export interface ListeningPassage {
  id: string;
  title: string;
  speaker: string;
  audioUrl?: string; // 外部音频（可选）
  content: string; // 完整文本
  sentences: string[]; // 逐句拆分，方便精听听写
}

// 1. 雅思高频 7.5 词汇 (Academic Word List)
export const BUILTIN_VOCAB: InternalWord[] = [
  {
    word: "Alternative",
    phonetic: "/ɔːlˈtɜː.nə.tɪv/",
    definition: "n. 可供选择的事物; adj. 替代的，另类的",
    sentence: "We have no alternative but to implement a sustainable environment strategy.",
    translation: "除了实施可持续的环境战略，我们别无选择。",
    category: "AWL"
  },
  {
    word: "Compensate",
    phonetic: "/ˈkɒm.pən.seɪt/",
    definition: "v. 补偿，弥补; 赔偿",
    sentence: "Advanced technologies can compensate for the lack of raw materials in agricultural production.",
    translation: "先进技术可以弥补农业生产中原材料的匮乏。",
    category: "AWL"
  },
  {
    word: "Substantial",
    phonetic: "/səbˈstæn.ʃəl/",
    definition: "adj. 大幅度的，实质性的; 可观的",
    sentence: "There has been a substantial increase in public transport usage in metropolitan areas.",
    translation: "大都市地区公共交通的使用量有了大幅度增加。",
    category: "AWL"
  },
  {
    word: "Aesthetic",
    phonetic: "/iːsˈθet.ɪk/",
    definition: "adj. 审美的，美学的; n. 美感",
    sentence: "The building design achieves a perfect balance between functional utility and aesthetic appeal.",
    translation: "该建筑设计在实用功能与审美吸引力之间达到了完美平衡。",
    category: "AWL"
  },
  {
    word: "Equivocal",
    phonetic: "/ɪˈkwɪv.ə.kəl/",
    definition: "adj. 模棱两可的，含糊其辞的",
    sentence: "The research findings remained equivocal, necessitating further empirical evaluation.",
    translation: "该研究结果仍然含糊不清，需要进一步的实证评估。",
    category: "AWL"
  },
  {
    word: "Synthesize",
    phonetic: "/ˈsɪn.θə.saɪz/",
    definition: "v. 合成，综合; 结合",
    sentence: "To achieve IELTS 7.5, candidates must learn to synthesize complex ideas from diverse academic sources.",
    translation: "为了达到雅思7.5分，考生必须学会综合来自不同学术来源的复杂观点。",
    category: "AWL"
  },
  {
    word: "Bite the bullet",
    phonetic: "/baɪt ðə ˈbʊl.ɪt/",
    definition: "idiom. 咬紧牙关，硬着头皮（面对艰难处境）",
    sentence: "I decided to bite the bullet and practice my oral English in front of a mirror every single day.",
    translation: "我决定咬紧牙关，每天在镜子面前练习口语。",
    category: "Idiom"
  },
  {
    word: "Play devil's advocate",
    phonetic: "/pleɪ ˈdev.əlz ˈæd.və.kət/",
    definition: "idiom. 故意唱反调（以激发更深入的讨论）",
    sentence: "During the seminar, the professor decided to play devil's advocate to test our critical thinking.",
    translation: "在研讨会期间，教授决定故意唱反调来测试我们的批判性思维。",
    category: "Idiom"
  },
  {
    word: "Draw a conclusion",
    phonetic: "/drɔː ə kənˈkluː.ʒən/",
    definition: "collocation. 得出结论",
    sentence: "Based on empirical evidence, we can safely draw a conclusion that early immersion boosts bilingual proficiency.",
    translation: "根据实证证据，我们可以稳妥地得出结论：早期浸入式学习能提高双语能力。",
    category: "Collocation"
  },
  {
    word: "Shed light on",
    phonetic: "/ʃed laɪt ɒn/",
    definition: "collocation. 阐明; 启发; 揭示",
    sentence: "Recent neurological experiments shed light on the cognitive mechanics of second language acquisition.",
    translation: "最近的神经学实验揭示了第二语言习得的认知机制。",
    category: "Collocation"
  }
];

// 2. 精选学术阅读文章 (IELTS 7.5 级别，文章背景：科技与心理学)
export const READING_ARTICLES: ReadingArticle[] = [
  {
    id: "read_001",
    title: "The Cognitive Architecture of Bilingualism",
    category: "Psychology & Cognitive Science",
    level: "IELTS 7.5",
    content: "For decades, educational theorists maintained that bilingual development in early childhood induced cognitive confusion. It was postulated that introducing two linguistic frameworks concurrently would overload the infantile cognitive processing unit, thereby leading to developmental stagnation. However, contemporary empirical studies employing high-resolution neuroimaging have systematically debunked this classical paradigm. Evidence now indicates that navigating two separate lexical repositories actually fortifies executive functions, stimulating neural plasticity. \n\nBilingual brains demonstrate a remarkable capacity to suppress one language while operating the other. This constant internal filtration system exercises the prefrontal cortex, enhancing attentional control and problem-solving capacities. Furthermore, studies indicate that bilingual individuals exhibit a delayed onset of dementia symptoms compared to their monolingual counterparts, testifying to the long-term structural resilience fostered by lifelong bilingualism. Consequently, language acquisition is no longer perceived as a mere social tool, but as a vital catalyst for neurological longevity.",
    difficultSentences: [
      {
        sentence: "It was postulated that introducing two linguistic frameworks concurrently would overload the infantile cognitive processing unit, thereby leading to developmental stagnation.",
        analysis: "【主干】It was postulated that... (形式主语结构，真正主语是 that 引导的从句)。\n【从句拆解】\n- 主语：introducing two linguistic frameworks concurrently (动名词短语作从句主语)\n- 谓语：would overload\n- 宾语：the infantile cognitive processing unit\n- 状语/结果：thereby leading to developmental stagnation (现在分词短语作伴随结果状语)\n【精析】postulate意为“假设”；infantile意为“婴儿期的”；thereby后接ing表示因果结果。",
        translation: "曾有学者假定，同时引入两个语言框架会使婴儿的认知处理单元超载，从而导致发育停滞。"
      },
      {
        sentence: "Evidence now indicates that navigating two separate lexical repositories actually fortifies executive functions, stimulating neural plasticity.",
        analysis: "【主干】Evidence now indicates that... (主语为Evidence，谓语为indicates，宾语为that引导的宾语从句)。\n【从句及修饰成分】\n- 从句主语：navigating two separate lexical repositories (动名词短语)\n- 从句谓语：fortifies\n- 从句宾语：executive functions\n- 伴随状语：stimulating neural plasticity (分词短语作伴随状语，表示fortifies带来的结果)\n【精析】lexical repository指“词汇库”；fortify指“强化”；neural plasticity指“神经可塑性”。",
        translation: "现在的证据表明，在两个独立的词汇库中游走实际上强化了执行功能，从而刺激了神经可塑性。"
      }
    ],
    questions: [
      {
        question: "According to the passage, early educational theorists believed that bilingualism in childhood...",
        options: [
          "Fortified infantile problem-solving abilities.",
          "Triggered severe emotional distress.",
          "Resulted in developmental delays.",
          "Accelerated the onset of cognitive decay."
        ],
        answerIndex: 2,
        explanation: "第一段第二句指出：'It was postulated that introducing two linguistic frameworks concurrently... thereby leading to developmental stagnation'（停滞/延迟），对应选项 C (developmental delays)。"
      },
      {
        question: "The mechanism that exercises the prefrontal cortex in bilingual individuals is...",
        options: [
          "The rapid conversion of vocabulary.",
          "The deliberate suppression of one linguistic system.",
          "Social interactions in diverse academic environments.",
          "The visual recognition of complex characters."
        ],
        answerIndex: 1,
        explanation: "第二段中提到：'Bilingual brains demonstrate a remarkable capacity to suppress one language while operating the other. This constant internal filtration system exercises the prefrontal cortex'。故意抑制其中一种语言锻炼了前额叶皮层，对应选项 B。"
      }
    ]
  }
];

// 3. 雅思写作备考题目与 7.5+ 范文
export const WRITING_TASKS: WritingTask[] = [
  {
    id: "write_task2_001",
    type: "Task 2",
    title: "Technology and Social Connections",
    prompt: "Some people believe that the development of technology has made human beings more socially connected, while others argue that it has made us more isolated. Discuss both views and give your own opinion.",
    sampleAnswer75: "In the contemporary epoch, the proliferation of digital communication technologies has radically transformed the landscape of human social interaction. While some commentators assert that these innovations facilitate unprecedented global connectivity, others contend that they undermine genuine relationships, leading to heightened social alienation. In my view, although technology presents inherent risks of superficial communication, it ultimately serves as a potent tool to strengthen human bonding if utilized mindfully.\n\nOn the one hand, critics of digital evolution argue that screens act as barriers to deep, empathetic connections. The rise of social media platforms has encouraged a culture of curated personas, where individuals prioritize digital approval, measured in 'likes' and 'shares', over authentic face-to-face engagements. Consequently, despite having hundreds of online acquaintances, people frequently experience an underlying sense of solitude. The lack of non-verbal cues in virtual communication, such as eye contact and body language, often dilutes the emotional resonance of dialogues, potentially eroding the societal social fabric.\n\nOn the other hand, proponents highlight the democratization of connectivity enabled by online platforms. Distance has ceased to be a formidable obstacle to maintaining relationships; families separated by continents can engage in real-time video conversations, preserving emotional proximity. Moreover, the internet empowers marginalized demographics or individuals with niche interests to form supportive global communities that would be impossible to establish locally. For instance, academic forums and support groups offer crucial sanctuaries for intellectual and emotional sharing.\n\nIn conclusion, while the digital age carries the risk of replacing qualitative relationships with quantitative online metrics, it also offers unprecedented avenues for bridging geographic divides. I believe that technology does not inherently isolate us; rather, the quality of our social connections depends entirely on our agency in prioritizing authentic interaction over passive digital consumption."
  }
];

// 4. 听力段落与听写文本 (IELTS Section 4 学术报告段落)
// 我们将使用 Web Speech Synthesis (TTS) 在前端朗读这些句子，不需要依赖任何服务器，用户还可以调节语速
export const LISTENING_PASSAGES: ListeningPassage[] = [
  {
    id: "listen_001",
    title: "Urban Architecture and Human Behavior",
    speaker: "Dr. Evelyn Hayes (Environmental Psychologist)",
    content: "Good morning, everyone. Today, we shall explore how urban architecture influences human psychology. Specifically, we will look at the correlation between high-rise concrete structures and urban stress. Historically, city planners prioritized efficiency and spatial density over mental well-being. Modern research, however, indicates that incorporating green corridors and micro-parks into urban environments substantially mitigates community anxiety levels. By facilitating spontaneous social encounters, open-space blueprints encourage community cohesion. Therefore, future architectural plans must harmonize human-centric designs with modern industrial demands.",
    sentences: [
      "Good morning, everyone.",
      "Today, we shall explore how urban architecture influences human psychology.",
      "Specifically, we will look at the correlation between high-rise concrete structures and urban stress.",
      "Historically, city planners prioritized efficiency and spatial density over mental well-being.",
      "Modern research, however, indicates that incorporating green corridors and micro-parks into urban environments substantially mitigates community anxiety levels.",
      "By facilitating spontaneous social encounters, open-space blueprints encourage community cohesion.",
      "Therefore, future architectural plans must harmonize human-centric designs with modern industrial demands."
    ]
  }
];
