import React, { useState } from 'react';
import { READING_ARTICLES } from '../utils/ieltsData';
import type { ReadingArticle } from '../utils/ieltsData';
import { getVocabList, saveVocabList, addPracticeHistory } from '../utils/storage';
import type { VocabWord } from '../utils/storage';

export const Reading: React.FC = () => {
  const [articles] = useState<ReadingArticle[]>(READING_ARTICLES);
  const selectedArticleIdx = 0;
  const [selectedSentenceIdx, setSelectedSentenceIdx] = useState<number | null>(null);
  
  // 双击查词状态
  const [lookupWord, setLookupWord] = useState<{ word: string; definition: string; x: number; y: number } | null>(null);
  
  // 答题状态
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const article = articles[selectedArticleIdx];

  // 查词：清理单词前后的标点符号
  const handleWordDoubleClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    const target = e.target as HTMLSpanElement;
    const rawWord = target.innerText;
    const cleanWord = rawWord.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'\n]/g, "").trim();

    if (!cleanWord) return;

    // 获取点击在视口中的位置，以便悬浮定位气泡
    const rect = target.getBoundingClientRect();
    const x = rect.left + window.scrollX;
    const y = rect.top + window.scrollY - 80;

    // 本地词典快速匹配（直接利用内置的 7.5 词表或简单规则）
    let definition = "暂无本地释义，点击“一键记录生词”可后续深入复习。";
    const foundWord = getVocabList().find(v => v.word.toLowerCase() === cleanWord.toLowerCase());
    
    if (foundWord) {
      definition = foundWord.definition;
    } else {
      // 英文名词动词常见简单翻译推导（做个演示字典）
      const dict: Record<string, string> = {
        cognitive: "adj. 认知的，思想的",
        architecture: "n. 架构，建筑学",
        bilingualism: "n. 双语，双语使用",
        theorists: "n. 理论家，学者",
        infantile: "adj. 幼儿的，婴儿期的",
        resilience: "n. 弹力，恢复力，韧性",
        suppress: "v. 抑制，压制，隐瞒",
        executive: "adj. 执行的，决策的",
        plasticity: "n. 可塑性，适应性",
        dementia: "n. 痴呆症，失智症",
        catalyst: "n. 催化剂，契机",
        longevity: "n. 长寿，寿命"
      };
      if (dict[cleanWord.toLowerCase()]) {
        definition = dict[cleanWord.toLowerCase()];
      }
    }

    setLookupWord({
      word: cleanWord,
      definition,
      x,
      y
    });
  };

  const handleAddLookupToVocab = () => {
    if (!lookupWord) return;
    const list = getVocabList();
    const exist = list.some(item => item.word.toLowerCase() === lookupWord.word.toLowerCase());
    
    if (exist) {
      alert(`"${lookupWord.word}" 已经在您的生词本中啦！`);
      setLookupWord(null);
      return;
    }

    const newWord: VocabWord = {
      word: lookupWord.word,
      phonetic: "/.../",
      definition: lookupWord.definition.includes("暂无") ? "n. (点击编辑添加释义)" : lookupWord.definition,
      sentence: `Extract from "${article.title}".`,
      translation: "摘自精读文章。",
      category: 'AWL',
      addedAt: new Date().toISOString(),
      repetitions: 0,
      interval: 1,
      ease: 2.5,
      nextReview: new Date().toISOString()
    };

    saveVocabList([newWord, ...list]);
    alert(`成功添加生词 "${lookupWord.word}" 至生词本！`);
    setLookupWord(null);
  };

  // 渲染文章，将文本切分成单个 span 单词，支持查词
  const renderInteractiveText = (text: string) => {
    return text.split('\n\n').map((paragraph, pIdx) => (
      <p key={pIdx} className="reading-paragraph">
        {paragraph.split(' ').map((word, wIdx) => (
          <span 
            key={wIdx} 
            className="interactive-word"
            onDoubleClick={handleWordDoubleClick}
          >
            {word}{' '}
          </span>
        ))}
      </p>
    ));
  };

  const handleAnswerSelect = (qIdx: number, oIdx: number) => {
    if (quizSubmitted) return;
    const newAnswers = [...userAnswers];
    newAnswers[qIdx] = oIdx;
    setUserAnswers(newAnswers);
  };

  const handleQuizSubmit = () => {
    if (userAnswers.length < article.questions.length) {
      alert("请先回答所有阅读理解题目！");
      return;
    }

    let correctCount = 0;
    article.questions.forEach((q: any, idx: number) => {
      if (userAnswers[idx] === q.answerIndex) {
        correctCount++;
      }
    });

    const finalScore = Math.round((correctCount / article.questions.length) * 9.0 * 2) / 2; // 换算成雅思9分制
    setQuizScore(finalScore);
    setQuizSubmitted(true);

    // 记录历史
    addPracticeHistory({
      type: 'reading',
      title: `精读测试: ${article.title}`,
      score: finalScore,
      feedback: `阅读小测完成。答对 ${correctCount}/${article.questions.length} 题。当前雅思阅读预估分: ${finalScore}分。`
    });
  };

  return (
    <div className="page-reading" onClick={() => setLookupWord(null)}>
      <header className="page-header">
        <div>
          <h1 className="gradient-text">学术长难句精读特训</h1>
          <p className="subtitle">精选雅思 7.5+ 学术文段，支持双击单词翻译、长句主干拆解、专项阅读自测。</p>
        </div>
      </header>

      {/* 双击查词悬浮窗 */}
      {lookupWord && (
        <div 
          className="glass-card word-lookup-popover"
          style={{ top: lookupWord.y, left: lookupWord.x }}
          onClick={(e) => e.stopPropagation()} // 阻止页面点击关闭
        >
          <div className="lookup-header">
            <h4>{lookupWord.word}</h4>
            <button className="close-btn" onClick={() => setLookupWord(null)}>✕</button>
          </div>
          <p className="lookup-def">{lookupWord.definition}</p>
          <button className="btn btn-primary btn-xs w-full mt-2" onClick={handleAddLookupToVocab}>
            ➕ 记入生词本
          </button>
        </div>
      )}

      <div className="reading-layout">
        {/* 左侧：文章内容区 */}
        <section className="glass-card article-content-card">
          <div className="article-meta">
            <span className="badge badge-green">{article.category}</span>
            <span className="badge badge-blue">{article.level}</span>
          </div>
          <h2 className="article-title">{article.title}</h2>
          <div className="tip-alert">
            💡 <strong>小贴士</strong>：双击文章中的任意单词，即可调出内置词典翻译并一键收藏。
          </div>
          
          <div className="article-text-body">
            {renderInteractiveText(article.content)}
          </div>
        </section>

        {/* 右侧：长难句剖析与课后自测 */}
        <div className="reading-right-column">
          
          {/* 长难句拆解 */}
          <section className="glass-card syntax-parse-card">
            <h3 className="section-title">学术长难句结构解析</h3>
            <p className="card-help">点击下方高难度学术句子，展开 AI 主干结构拆解与句法剖析。</p>
            
            <div className="sentence-list">
              {article.difficultSentences.map((item: any, idx: number) => (
                <div 
                  key={idx} 
                  className={`sentence-item ${selectedSentenceIdx === idx ? 'expanded' : ''}`}
                  onClick={() => setSelectedSentenceIdx(selectedSentenceIdx === idx ? null : idx)}
                >
                  <div className="sentence-text-header">
                    <p className="sentence-preview">"{item.sentence.substring(0, 70)}..."</p>
                    <span className="expand-indicator">{selectedSentenceIdx === idx ? '▲ 收起' : '▼ 展开剖析'}</span>
                  </div>
                  
                  {selectedSentenceIdx === idx && (
                    <div className="sentence-detail-body" onClick={(e) => e.stopPropagation()}>
                      <p className="full-sentence"><strong>原句：</strong>{item.sentence}</p>
                      <div className="translation-box">
                        <strong>精译：</strong>{item.translation}
                      </div>
                      <div className="analysis-box">
                        <strong>句法剖析：</strong>
                        <pre>{item.analysis}</pre>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 课后自测 */}
          <section className="glass-card quiz-card">
            <h3 className="section-title">课后阅读理解自测</h3>
            <div className="quiz-list">
              {article.questions.map((q: any, qIdx: number) => (
                <div key={qIdx} className="quiz-item">
                  <p className="quiz-question">Q{qIdx + 1}. {q.question}</p>
                  <div className="quiz-options">
                    {q.options.map((opt: string, oIdx: number) => {
                      const isSelected = userAnswers[qIdx] === oIdx;
                      const isCorrect = q.answerIndex === oIdx;
                      
                      let optionClass = "";
                      if (isSelected) optionClass = "selected";
                      if (quizSubmitted) {
                        if (isCorrect) optionClass = "correct";
                        else if (isSelected) optionClass = "incorrect";
                      }

                      return (
                        <button 
                          key={oIdx}
                          className={`quiz-option-btn ${optionClass}`}
                          onClick={() => handleAnswerSelect(qIdx, oIdx)}
                          disabled={quizSubmitted}
                        >
                          <span className="option-letter">{String.fromCharCode(65 + oIdx)}.</span> {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="quiz-explanation">
                      <strong>解析：</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!quizSubmitted ? (
              <button className="btn btn-primary w-full mt-4" onClick={handleQuizSubmit}>
                提交小测，评估阅读得分
              </button>
            ) : (
              <div className="quiz-result-banner">
                <h4>测试完毕！预估得分：<span className="score-badge">{quizScore?.toFixed(1)} 分</span></h4>
                <button className="btn btn-secondary w-full mt-2" onClick={() => {
                  setQuizSubmitted(false);
                  setUserAnswers([]);
                  setQuizScore(null);
                }}>
                  重新答题
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      <style>{`
        .reading-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
          margin-top: 1.5rem;
        }

        @media (min-width: 1200px) {
          .reading-layout {
            grid-template-columns: 1.2fr 1fr;
          }
        }

        .word-lookup-popover {
          position: absolute;
          z-index: 500;
          width: 220px;
          padding: 1rem;
          background: rgba(15, 23, 42, 0.95);
          border: 1px solid var(--color-primary);
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
          border-radius: var(--radius-md);
          animation: pop-up 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .lookup-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 0.4rem;
          margin-bottom: 0.5rem;
        }

        .lookup-header h4 {
          font-size: 1.1rem;
          color: var(--color-primary);
        }

        .lookup-header .close-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
        }

        .lookup-def {
          font-size: 0.85rem;
          color: var(--text-primary);
          line-height: 1.4;
        }

        .article-content-card {
          padding: 2rem;
        }

        .article-meta {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .article-title {
          font-size: 1.8rem;
          font-weight: 700;
          color: white;
          margin-bottom: 1rem;
        }

        .tip-alert {
          background: rgba(59, 130, 246, 0.08);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: #93c5fd;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          margin-bottom: 1.5rem;
        }

        .article-text-body {
          font-size: 1.05rem;
          line-height: 1.8;
          color: #e2e8f0;
          text-align: justify;
        }

        .reading-paragraph {
          margin-bottom: 1.25rem;
        }

        .interactive-word {
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          display: inline-block;
          border-radius: 2px;
          padding: 0 1px;
        }

        .interactive-word:hover {
          background: rgba(59, 130, 246, 0.25);
          color: white;
        }

        .reading-right-column {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .sentence-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1rem;
        }

        .sentence-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          padding: 1rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .sentence-item:hover {
          border-color: rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.04);
        }

        .sentence-text-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }

        .sentence-preview {
          font-size: 0.85rem;
          font-style: italic;
          color: var(--text-secondary);
        }

        .expand-indicator {
          font-size: 0.75rem;
          color: var(--color-primary);
          white-space: nowrap;
        }

        .sentence-detail-body {
          margin-top: 1rem;
          border-top: 1px solid var(--glass-border);
          padding-top: 1rem;
          cursor: default;
        }

        .full-sentence {
          font-size: 0.95rem;
          line-height: 1.5;
          color: white;
          margin-bottom: 0.75rem;
        }

        .translation-box {
          background: rgba(16, 185, 129, 0.05);
          border-left: 2px solid var(--color-accent);
          padding: 0.6rem;
          font-size: 0.85rem;
          color: #a7f3d0;
          margin-bottom: 0.75rem;
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }

        .analysis-box {
          background: rgba(0, 0, 0, 0.25);
          padding: 0.8rem;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .analysis-box pre {
          white-space: pre-wrap;
          font-family: inherit;
          margin-top: 0.4rem;
          line-height: 1.6;
        }

        .quiz-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-top: 1rem;
        }

        .quiz-question {
          font-size: 0.95rem;
          font-weight: 600;
          color: white;
          margin-bottom: 0.75rem;
        }

        .quiz-options {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .quiz-option-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          font-family: var(--font-main);
          font-size: 0.85rem;
          cursor: pointer;
          text-align: left;
          transition: all var(--transition-fast);
        }

        .quiz-option-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.2);
          color: white;
        }

        .quiz-option-btn.selected {
          border-color: var(--color-primary);
          background: var(--color-primary-glow);
          color: white;
        }

        .quiz-option-btn.correct {
          border-color: var(--color-accent);
          background: var(--color-accent-glow);
          color: white;
        }

        .quiz-option-btn.incorrect {
          border-color: var(--color-danger);
          background: rgba(239, 68, 68, 0.15);
          color: var(--text-secondary);
        }

        .quiz-explanation {
          background: rgba(255, 255, 255, 0.03);
          padding: 0.6rem;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 0.5rem;
          border: 1px solid var(--glass-border);
        }

        .quiz-result-banner {
          margin-top: 1.5rem;
          padding: 1rem;
          border-radius: var(--radius-md);
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid var(--color-accent);
          text-align: center;
        }

        .quiz-result-banner h4 {
          font-size: 1.1rem;
          color: white;
        }

        .score-badge {
          color: var(--color-accent);
          font-size: 1.4rem;
          font-weight: 700;
        }

        @keyframes pop-up {
          from { opacity: 0; transform: translateY(8px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
};
