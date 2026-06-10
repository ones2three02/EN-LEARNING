import React, { useState, useEffect, useRef } from 'react';
import { getSpeakingFeedback } from '../api/ai';
import type { AISpeakingResponse } from '../api/ai';
import { addPracticeHistory } from '../utils/storage';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  feedback?: AISpeakingResponse;
}

export const Speaking: React.FC = () => {
  const currentTopic = "Technology and Social Life";
  const [part, setPart] = useState<'Part 1' | 'Part 2' | 'Part 3'>('Part 1');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! Welcome to the IELTS Speaking test. I am your examiner. Let's start with Part 1. How has technology changed the way you communicate with your friends?"
    }
  ]);
  const [inputText, setInputText] = useState('');
  
  // 录音状态
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  
  // AI 等待状态
  const [isLoading, setIsLoading] = useState(false);
  const [activeFeedback, setActiveFeedback] = useState<AISpeakingResponse | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // 初始化 SpeechRecognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US'; // 识别英语

      rec.onstart = () => {
        setIsRecording(true);
      };

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setInputText(prev => prev ? prev + ' ' + text : text);
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        alert(`语音识别出错: ${event.error === 'not-allowed' ? '请允许麦克风权限！' : event.error}`);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognition(rec);
    }
  }, []);

  // 滚动至最新聊天气泡
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const toggleRecording = () => {
    if (!recognition) {
      alert("抱歉，您的浏览器不支持 Web Speech 语音识别，请打字输入。推荐使用 Chrome 或 Safari 浏览器。");
      return;
    }

    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const handleSend = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;

    // 1. 添加用户消息
    const userMsg: Message = { role: 'user', content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    // 2. 调用 AI 评价
    const historyForAI = updatedMessages.slice(-5).map(m => ({
      role: m.role,
      content: m.content
    }));

    try {
      const response = await getSpeakingFeedback(currentTopic, historyForAI, text);
      
      // 3. 添加 AI 考官下一轮提问，并绑定评估反馈
      const assistantMsg: Message = {
        role: 'assistant',
        content: response.reply,
        feedback: response
      };
      
      setMessages(prev => [...prev, assistantMsg]);
      setActiveFeedback(response);

      // 同步到雅思练习历史
      addPracticeHistory({
        type: 'speaking',
        title: `口语模拟 (${part}): ${currentTopic}`,
        score: response.scoreEstimate,
        feedback: response.feedback
      });

    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const switchPart = (newPart: 'Part 1' | 'Part 2' | 'Part 3') => {
    setPart(newPart);
    setMessages([
      {
        role: 'assistant',
        content: newPart === 'Part 1' 
          ? "Welcome to IELTS Speaking Part 1. Do you prefer reading physical books or electronic books?"
          : newPart === 'Part 2'
          ? "In Part 2, you have a card with prompts. You should talk about it for 2 minutes. Topic: Describe a book you read recently that made a lasting impression. You have 1 minute to prepare."
          : "Let's move to Part 3. What role do public libraries play in the digital age? Do you think they are becoming obsolete?"
      }
    ]);
    setActiveFeedback(null);
  };

  return (
    <div className="page-speaking">
      <header className="page-header">
        <div>
          <h1 className="gradient-text">AI 雅思口语陪练</h1>
          <p className="subtitle">模拟真实口语考场，支持实时语音麦克风录入、考官互动发问及雅思 7.5+ 级 Model Answer 对照批改。</p>
        </div>
      </header>

      {/* 关卡切换器 */}
      <div className="part-selector glass-card">
        <button className={`part-btn ${part === 'Part 1' ? 'active' : ''}`} onClick={() => switchPart('Part 1')}>
          Part 1 (常识对话)
        </button>
        <button className={`part-btn ${part === 'Part 2' ? 'active' : ''}`} onClick={() => switchPart('Part 2')}>
          Part 2 (独白陈述)
        </button>
        <button className={`part-btn ${part === 'Part 3' ? 'active' : ''}`} onClick={() => switchPart('Part 3')}>
          Part 3 (学术思辨)
        </button>
      </div>

      <div className="speaking-grid">
        {/* 左侧：模拟考官对话区 */}
        <section className="glass-card chat-view-card">
          <div className="examiner-header">
            <div className="avatar-geometric">
              <div className="avatar-shape"></div>
            </div>
            <div className="examiner-meta">
              <h4>雅思 AI 考官 (UK Accent)</h4>
              <span>当前讨论话题: {currentTopic}</span>
            </div>
          </div>

          <div className="chat-container-box">
            <div className="chat-scroller">
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`chat-bubble ${msg.role === 'user' ? 'user' : 'ai'}`}
                  onClick={() => msg.feedback && setActiveFeedback(msg.feedback)}
                >
                  <p className="bubble-text">{msg.content}</p>
                  {msg.feedback && (
                    <span className="feedback-tap-hint">点击右侧查看此句 7.5+ 精英重写</span>
                  )}
                </div>
              ))}
              
              {isLoading && (
                <div className="chat-bubble ai loading-bubble">
                  <span className="dot-pulse">考官正在聆听并诊断中...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          {/* 输入控制 */}
          <div className="input-control-panel">
            <button 
              className={`mic-btn ${isRecording ? 'active' : ''}`} 
              onClick={toggleRecording}
              title={isRecording ? "点击结束录音" : "点击开始录音说话"}
            >
              🎙️
            </button>
            
            <div className="text-input-wrap">
              <input
                type="text"
                className="glass-input"
                placeholder={isRecording ? "正在录音聆听中..." : "点击左侧麦克风，或直接在此输入您的回答..."}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(inputText)}
                disabled={isLoading}
              />
              <button className="btn btn-primary btn-send" onClick={() => handleSend(inputText)} disabled={isLoading}>
                发送
              </button>
            </div>
          </div>
        </section>

        {/* 右侧：AI 诊断与 7.5 级范文重写建议 */}
        <section className="glass-card diagnostic-sidebar-card">
          <h3 className="section-title">口语诊断与 7.5+ 润色</h3>
          
          {activeFeedback ? (
            <div className="feedback-detail-view">
              <div className="score-estimate-badge-box">
                <span className="score-lbl">本轮预估分：</span>
                <span className="score-val">{activeFeedback.scoreEstimate.toFixed(1)} 分</span>
              </div>

              <div className="diagnostic-block">
                <h4 className="block-title">✨ 雅思 7.5+ 高分重写 (Model Answer)</h4>
                <div className="model-answer-bubble">
                  {activeFeedback.modelAnswer}
                </div>
                <button className="btn btn-secondary btn-xs mt-2" onClick={() => {
                  // 浏览器合成发音朗读 Model Answer，让用户跟着读！
                  if ('speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(activeFeedback.modelAnswer);
                    u.lang = 'en-US';
                    window.speechSynthesis.speak(u);
                  }
                }}>
                  🔊 朗读高分范文朗诵
                </button>
              </div>

              <div className="diagnostic-block mt-4">
                <h4 className="block-title">📝 词汇升级与语法纠错</h4>
                <div className="feedback-text-content">
                  {activeFeedback.feedback.split('\n').map((line, i) => (
                    <p key={i} className="feedback-line">{line}</p>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-diagnostic-state">
              <div className="doc-icon">📝</div>
              <h4>等待回答...</h4>
              <p>当您在左侧向考官说出您的口语回答后，AI 会在这里自动输出 **雅思 7.5 分的高阶替换范文** 并指出需要修改的语音或语法漏洞。</p>
            </div>
          )}
        </section>
      </div>

      <style>{`
        .part-selector {
          display: flex;
          gap: 1rem;
          margin-top: 1.5rem;
          margin-bottom: 2rem;
          padding: 0.75rem;
        }

        .part-btn {
          flex: 1;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          padding: 0.6rem 1rem;
          border-radius: var(--radius-md);
          font-family: var(--font-main);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .part-btn:hover {
          color: white;
          border-color: rgba(255, 255, 255, 0.15);
        }

        .part-btn.active {
          background: var(--color-primary-glow);
          border-color: var(--color-primary);
          color: white;
          box-shadow: 0 0 10px var(--color-primary-glow);
        }

        .speaking-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        @media (min-width: 1200px) {
          .speaking-grid {
            grid-template-columns: 1.3fr 1fr;
          }
        }

        .chat-view-card {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          height: 600px;
        }

        .examiner-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 1rem;
        }

        .avatar-geometric {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--bg-tertiary);
          border: 1px solid var(--glass-border);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .avatar-shape {
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);
          clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
        }

        .examiner-meta h4 {
          font-size: 1rem;
          font-weight: 600;
          color: white;
        }

        .examiner-meta span {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .chat-container-box {
          flex: 1;
          overflow: hidden;
          margin: 1.5rem 0;
          position: relative;
        }

        .chat-scroller {
          height: 100%;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding-right: 0.5rem;
        }

        .feedback-tap-hint {
          display: block;
          font-size: 0.7rem;
          color: #c084fc;
          margin-top: 0.5rem;
          border-top: 1px dashed rgba(139, 92, 246, 0.3);
          padding-top: 0.25rem;
          cursor: pointer;
        }

        .loading-bubble {
          color: var(--text-muted);
          font-style: italic;
        }

        .input-control-panel {
          display: flex;
          align-items: center;
          gap: 1rem;
          border-top: 1px solid var(--glass-border);
          padding-top: 1rem;
        }

        .text-input-wrap {
          flex: 1;
          display: flex;
          gap: 0.75rem;
        }

        .btn-send {
          padding: 0 1.5rem;
        }

        .diagnostic-sidebar-card {
          padding: 1.5rem;
          height: 600px;
          overflow-y: auto;
        }

        .empty-diagnostic-state {
          text-align: center;
          padding: 6rem 1rem;
          color: var(--text-muted);
        }

        .doc-icon {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          color: var(--text-muted);
        }

        .empty-diagnostic-state h4 {
          font-size: 1.05rem;
          color: white;
          margin-bottom: 0.5rem;
        }

        .empty-diagnostic-state p {
          font-size: 0.8rem;
          line-height: 1.5;
        }

        .score-estimate-badge-box {
          background: rgba(16, 185, 129, 0.06);
          border: 1px solid var(--color-accent);
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .score-lbl {
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .score-val {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--color-accent);
        }

        .diagnostic-block {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          padding: 1rem;
        }

        .block-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: white;
          margin-bottom: 0.75rem;
        }

        .model-answer-bubble {
          font-size: 0.95rem;
          line-height: 1.6;
          color: #e2e8f0;
          font-style: italic;
          background: rgba(0, 0, 0, 0.25);
          padding: 0.8rem;
          border-radius: var(--radius-sm);
        }

        .feedback-text-content {
          font-size: 0.85rem;
          line-height: 1.6;
          color: var(--text-secondary);
        }

        .feedback-line {
          margin-bottom: 0.5rem;
        }
      `}</style>
    </div>
  );
};
