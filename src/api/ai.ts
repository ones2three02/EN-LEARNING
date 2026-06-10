import { getApiSettings } from '../utils/storage';
import type { ApiSettings } from '../utils/storage';

export interface AISpeakingResponse {
  reply: string; // 考官的日常对话回复
  modelAnswer: string; // 雅思 7.5+ 级重写
  feedback: string; // 语法/表达的具体修改意见
  scoreEstimate: number; // 这次回答的预估分数 (0-9)
}

export interface AIWritingCorrection {
  original: string;
  corrected: string;
  explanation: string;
}

export interface AIWritingResponse {
  overallScore: number;
  scores: {
    taskResponse: number;
    coherenceCohesion: number;
    lexicalResource: number;
    grammaticalAccuracy: number;
  };
  corrections: AIWritingCorrection[];
  suggestions: string; // 改进建议
  sampleBand9: string; // 示范段落
}

// 模拟的口语备用回复（当未配置 API Key 时优雅降级）
const MOCK_SPEAKING_RESPONSES = [
  {
    reply: "That's an interesting perspective. Many people enjoy technology because it bridges geographical gaps. Let's move to Part 3: Do you think children should be allowed to have their own smartphones?",
    modelAnswer: "From my perspective, digital devices serve as indispensable pipelines for modern communication, fundamentally altering how we sustain remote relationships. Nonetheless, excessive screen exposure might precipitate physical detachment.",
    feedback: "1. 尽量少用 'I think'，使用 'From my perspective' 或 'In my view'。\n2. 使用 'indispensable' 替代 'very important'。\n3. 'bridges geographical gaps' 是一个很好的搭配，你的回答结构完整，但还可以增加条件状语从句丰富语法多样性。",
    scoreEstimate: 6.5
  },
  {
    reply: "Indeed, city life offers multiple conveniences, but urban pressure remains a significant issue. Why do you think so many young professionals migrate to metropolitan areas despite the high cost of living?",
    modelAnswer: "Undeniably, metropolitan regions act as magnets for ambitious youth due to the concentration of career opportunities. However, this demographic influx inevitably exacerbates housing inflation and mental fatigue.",
    feedback: "1. 用 'metropolitan regions' 替代 'big cities'。\n2. 用 'exacerbates' (加剧) 替代 'make worse'。\n3. 使用了 'due to the concentration of...'，这展示了很好的名词化结构 (Nominalization)，是雅思 7.5+ 的高分手段！",
    scoreEstimate: 7.0
  }
];

// 模拟的写作备用回复
const MOCK_WRITING_RESPONSE: AIWritingResponse = {
  overallScore: 6.5,
  scores: {
    taskResponse: 7.0,
    coherenceCohesion: 6.5,
    lexicalResource: 6.0,
    grammaticalAccuracy: 6.5
  },
  corrections: [
    {
      original: "Technology make people more isolated in their daily life.",
      corrected: "Technology has rendered individuals more isolated in their contemporary daily lives.",
      explanation: "1. 主谓一致错误：Technology 是单数，动词应用 makes。2. 升级用词：用 'rendered' 代替 'made'，'individuals' 代替 'people'，'contemporary' 修饰 'daily lives' 增强学术感。"
    },
    {
      original: "Many children playing games all the day and not talk to parents.",
      corrected: "A multitude of children spend the entire day playing games, thereby failing to communicate with their parents.",
      explanation: "1. 句子缺乏谓语：'playing' 改为 'spend ... playing'。2. 词汇升级：'many' 升级为 'a multitude of'；使用 'thereby failing to...' 作伴随状语，语法结构更加丰富。"
    }
  ],
  suggestions: "你的文章很好地回应了题目要求，能清晰展开两个维度的讨论。但是，词汇搭配较为单一，重复使用 'people', 'bad', 'important' 等基础词汇。建议多积累 AWL 学术词表中的同义词（如 render, detrimental, significant 等）。此外，可以使用非谓语动词或从句来提高语法的句式复杂性。",
  sampleBand9: "Undoubtedly, the rapid evolution of digital communication has revolutionized human connectivity, yet paradoxically fostered a state of emotional isolation. While online platforms dismantle physical boundaries, they simultaneously replace qualitative, face-to-face empathy with superficial digital metrics. In order to mitigate this alienating effect, modern societies must deliberately cultivate spaces for active physical interaction, ensuring technological advancement remains subservient to human well-being."
};

// 发送 HTTP 请求直连 AI API
async function requestLLM(prompt: string, systemPrompt: string, settings: ApiSettings): Promise<string> {
  const { provider, apiKey, endpoint, model } = settings;

  let url = `${endpoint}/chat/completions`;
  let headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  };

  let body: any = {
    model: model || 'deepseek-chat',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    temperature: 0.3,
  };

  // 针对不同服务商的细微调整
  if (provider === 'gemini') {
    // 很多代理或者直连可以直接走 OpenAI 兼容协议，如果不是，我们依然保留 OpenAI API 风格，因为主流的各大代理及新版 Gemini API (1.5 / 2.0) 都支持 OpenAI 格式的 /v1/chat/completions。
    // 如果用户使用了自定义 endpoint，也统一走标准接口。
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`API 请求错误 (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// 1. 口语评估接口
export async function getSpeakingFeedback(
  topic: string,
  historyMessages: { role: 'user' | 'assistant'; content: string }[],
  userResponse: string
): Promise<AISpeakingResponse> {
  const settings = getApiSettings();
  
  if (!settings.apiKey) {
    // 优雅降级：模拟延迟返回 mock 数据
    await new Promise(resolve => setTimeout(resolve, 1500));
    return MOCK_SPEAKING_RESPONSES[Math.floor(Math.random() * MOCK_SPEAKING_RESPONSES.length)];
  }

  const systemPrompt = `You are a certified IELTS Speaking Examiner. Your goal is to guide candidates to achieve IELTS 7.5+.
The current topic is: "${topic}".
Analyze the user's latest response to the interview question.
You MUST respond with a JSON object ONLY, matching the following TypeScript interface (do not wrap in markdown blocks, just raw JSON):
{
  "reply": "string (your polite follow-up or the next IELTS question. Keep it under 50 words)",
  "modelAnswer": "string (a high-quality IELTS Band 7.5+ alternative version of what the user just said, upgrading their vocabulary with collocations and fixing grammar)",
  "feedback": "string (concise bullet-point feedback in Chinese explaining vocabulary upgrades, grammar corrections, and pronunciation tips)",
  "scoreEstimate": number (estimate score for this answer between 1.0 and 9.0, increments of 0.5)
}`;

  const conversationHistory = historyMessages.map(msg => `${msg.role === 'user' ? 'Candidate' : 'Examiner'}: ${msg.content}`).join('\n');
  const prompt = `Conversation history so far:\n${conversationHistory}\n\nCandidate's new answer: "${userResponse}"\n\nProvide the JSON response:`;

  try {
    const rawText = await requestLLM(prompt, systemPrompt, settings);
    // 清洗 markdown 标记，防止 AI 加上 ```json 格式
    const cleanJsonText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJsonText) as AISpeakingResponse;
  } catch (error) {
    console.error("AI Speaking API error:", error);
    // 出错时退回到模拟数据并附加报错说明
    const mock = { ...MOCK_SPEAKING_RESPONSES[0] };
    mock.feedback = `[API 链接失败: ${error instanceof Error ? error.message : String(error)}，已自动使用离线模拟数据]\n\n` + mock.feedback;
    return mock;
  }
}

// 2. 写作批改接口
export async function evaluateWriting(
  taskType: 'Task 1' | 'Task 2',
  title: string,
  promptText: string,
  userEssay: string
): Promise<AIWritingResponse> {
  const settings = getApiSettings();

  if (!settings.apiKey) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return MOCK_WRITING_RESPONSE;
  }

  const systemPrompt = `You are an elite IELTS Writing Assessor. Evaluate the essay based on official IELTS descriptors to help candidates hit Band 7.5+.
Task Type: ${taskType}
Topic: ${title}
Task Prompt: ${promptText}

You MUST return a JSON object ONLY (raw text, no markdown wrapping) matching this structure:
{
  "overallScore": number (1.0 to 9.0),
  "scores": {
    "taskResponse": number,
    "coherenceCohesion": number,
    "lexicalResource": number,
    "grammaticalAccuracy": number
  },
  "corrections": [
    {
      "original": "string (the sentence containing mistakes or poor word choices)",
      "corrected": "string (upgraded 7.5+ version)",
      "explanation": "string (detailed critique in Chinese: explain why it's changed, grammatical rule, or vocabulary grade)"
    }
  ],
  "suggestions": "string (overall feedback in Chinese focusing on improvement paths)",
  "sampleBand9": "string (a high Band 9 sample paragraph addressing the topic)"
}`;

  const prompt = `Candidate's Essay:\n\"\"\"\n${userEssay}\n\"\"\"\n\nProvide the IELTS writing diagnostic JSON:`;

  try {
    const rawText = await requestLLM(prompt, systemPrompt, settings);
    const cleanJsonText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJsonText) as AIWritingResponse;
  } catch (error) {
    console.error("AI Writing API error:", error);
    const mock = { ...MOCK_WRITING_RESPONSE };
    mock.suggestions = `[API 链接失败: ${error instanceof Error ? error.message : String(error)}，已自动使用离线模拟数据]\n\n` + mock.suggestions;
    return mock;
  }
}
