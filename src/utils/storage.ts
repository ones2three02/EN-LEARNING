// 本地存储管理工具

export interface ApiSettings {
  provider: 'gemini' | 'openai' | 'deepseek' | 'custom';
  apiKey: string;
  endpoint: string;
  model: string;
}

export interface IELTSScores {
  overall: number;
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
}

export interface VocabWord {
  word: string;
  phonetic: string;
  definition: string; // 中文释义
  sentence: string; // 例句
  translation: string; // 例句翻译
  category: 'AWL' | 'Collocation' | 'Idiom';
  // 艾宾浩斯记忆参数
  addedAt: string;
  repetitions: number;
  interval: number; // 天数
  ease: number;
  nextReview: string; // ISO 格式
}

export interface PracticeHistory {
  id: string;
  type: 'speaking' | 'writing' | 'reading' | 'listening';
  date: string;
  title: string;
  score: number;
  feedback: string;
  details?: any;
}

const KEYS = {
  API_SETTINGS: 'ielts_api_settings',
  IELTS_SCORES: 'ielts_user_scores',
  VOCAB_LIST: 'ielts_vocab_list',
  HISTORY: 'ielts_practice_history',
};

// 默认 API 设置
const DEFAULT_API_SETTINGS: ApiSettings = {
  provider: 'deepseek',
  apiKey: '',
  endpoint: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
};

// 默认雅思预测分数
const DEFAULT_SCORES: IELTSScores = {
  overall: 5.5,
  listening: 6.0,
  reading: 6.0,
  writing: 5.0,
  speaking: 5.0,
};

export const getApiSettings = (): ApiSettings => {
  const settings = localStorage.getItem(KEYS.API_SETTINGS);
  return settings ? JSON.parse(settings) : DEFAULT_API_SETTINGS;
};

export const saveApiSettings = (settings: ApiSettings): void => {
  localStorage.setItem(KEYS.API_SETTINGS, JSON.stringify(settings));
};

export const getIELTSScores = (): IELTSScores => {
  const scores = localStorage.getItem(KEYS.IELTS_SCORES);
  return scores ? JSON.parse(scores) : DEFAULT_SCORES;
};

export const saveIELTSScores = (scores: IELTSScores): void => {
  localStorage.setItem(KEYS.IELTS_SCORES, JSON.stringify(scores));
};

export const getVocabList = (): VocabWord[] => {
  const list = localStorage.getItem(KEYS.VOCAB_LIST);
  return list ? JSON.parse(list) : [];
};

export const saveVocabList = (list: VocabWord[]): void => {
  localStorage.setItem(KEYS.VOCAB_LIST, JSON.stringify(list));
};

// 采用 SuperMemo-2 (SM-2) 简易算法更新卡片记忆状态
// quality: 0 (完全不记得) 到 5 (极其熟练)
export const updateWordMemory = (wordText: string, quality: number): VocabWord[] => {
  const list = getVocabList();
  const index = list.findIndex(item => item.word.toLowerCase() === wordText.toLowerCase());
  
  if (index === -1) return list;

  const word = list[index];
  let repetitions = word.repetitions || 0;
  let interval = word.interval || 1;
  let ease = word.ease || 2.5;

  if (quality >= 3) {
    if (repetitions === 0) {
      interval = 1; // 1 天
    } else if (repetitions === 1) {
      interval = 6; // 6 天
    } else {
      interval = Math.round(interval * ease);
    }
    repetitions++;
  } else {
    repetitions = 0;
    interval = 1;
  }

  // 调整简易度
  ease = ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ease < 1.3) ease = 1.3;

  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  list[index] = {
    ...word,
    repetitions,
    interval,
    ease,
    nextReview: nextReviewDate.toISOString(),
  };

  saveVocabList(list);
  return list;
};

export const getPracticeHistory = (): PracticeHistory[] => {
  const history = localStorage.getItem(KEYS.HISTORY);
  return history ? JSON.parse(history) : [];
};

export const savePracticeHistory = (history: PracticeHistory[]): void => {
  localStorage.setItem(KEYS.HISTORY, JSON.stringify(history));
};

export const addPracticeHistory = (item: Omit<PracticeHistory, 'id' | 'date'>): PracticeHistory[] => {
  const history = getPracticeHistory();
  const newItem: PracticeHistory = {
    ...item,
    id: 'hist_' + Math.random().toString(36).substr(2, 9),
    date: new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }),
  };
  
  const updated = [newItem, ...history];
  savePracticeHistory(updated);
  
  // 动态更新预测雅思分数（简单的模拟算法）
  updatePredictiveScores(updated);
  
  return updated;
};

// 简单动态预测分数
const updatePredictiveScores = (history: PracticeHistory[]) => {
  const currentScores = getIELTSScores();
  
  // 按类型过滤最近的练习
  const filterRecentScores = (type: PracticeHistory['type']) => {
    const items = history.filter(h => h.type === type).slice(0, 3);
    if (items.length === 0) return null;
    const sum = items.reduce((acc, curr) => acc + curr.score, 0);
    return Math.round((sum / items.length) * 2) / 2; // 四舍五入到最近的 0.5
  };

  const lScore = filterRecentScores('listening') ?? currentScores.listening;
  const rScore = filterRecentScores('reading') ?? currentScores.reading;
  const wScore = filterRecentScores('writing') ?? currentScores.writing;
  const sScore = filterRecentScores('speaking') ?? currentScores.speaking;

  const overall = Math.round(((lScore + rScore + wScore + sScore) / 4) * 2) / 2;

  saveIELTSScores({
    overall,
    listening: lScore,
    reading: rScore,
    writing: wScore,
    speaking: sScore,
  });
};
