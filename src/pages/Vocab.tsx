import React, { useState, useEffect } from 'react';
import { getVocabList, saveVocabList, updateWordMemory } from '../utils/storage';
import type { VocabWord } from '../utils/storage';
import { BUILTIN_VOCAB } from '../utils/ieltsData';

export const Vocab: React.FC = () => {
  const [vocabList, setVocabList] = useState<VocabWord[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'review'>('all');
  const [filterCategory, setFilterCategory] = useState<'all' | 'AWL' | 'Collocation' | 'Idiom'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // 正在复习状态
  const [reviewIndex, setReviewIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  useEffect(() => {
    const list = getVocabList();
    if (list.length === 0) {
      // 首次进入自动初始化内置 10 个雅思 7.5 精选词汇
      const initialList: VocabWord[] = BUILTIN_VOCAB.map(item => ({
        ...item,
        addedAt: new Date().toISOString(),
        repetitions: 0,
        interval: 1,
        ease: 2.5,
        nextReview: new Date().toISOString()
      }));
      saveVocabList(initialList);
      setVocabList(initialList);
    } else {
      setVocabList(list);
    }
  }, []);

  const handleImportBuiltin = () => {
    const current = getVocabList();
    const toAdd = BUILTIN_VOCAB.filter(b => !current.some(c => c.word.toLowerCase() === b.word.toLowerCase()));
    
    if (toAdd.length === 0) {
      alert("内置的 7.5 词汇已经都在您的生词本中啦！");
      return;
    }

    const newWords: VocabWord[] = toAdd.map(item => ({
      ...item,
      addedAt: new Date().toISOString(),
      repetitions: 0,
      interval: 1,
      ease: 2.5,
      nextReview: new Date().toISOString()
    }));

    const updated = [...current, ...newWords];
    saveVocabList(updated);
    setVocabList(updated);
  };

  // 筛选出待复习的单词（nextReview 小于当前时间）
  const getReviewList = () => {
    const now = new Date();
    return vocabList.filter(word => new Date(word.nextReview) <= now);
  };

  const reviewList = getReviewList();

  // 根据分类和搜索过滤全部单词
  const getFilteredList = () => {
    return vocabList.filter(item => {
      const matchCategory = filterCategory === 'all' || item.category === filterCategory;
      const matchSearch = item.word.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.definition.includes(searchQuery);
      return matchCategory && matchSearch;
    });
  };

  const filteredList = getFilteredList();

  const handleReviewFeedback = (quality: number) => {
    if (reviewList.length === 0) return;
    const currentWord = reviewList[reviewIndex];
    
    // 更新记忆算法
    const updatedList = updateWordMemory(currentWord.word, quality);
    setVocabList(updatedList);
    
    // 翻转回正面，并切换到下一个
    setCardFlipped(false);
    setTimeout(() => {
      if (reviewIndex >= reviewList.length - 1) {
        setReviewIndex(0); // 完成一轮
      }
      // 如果还有没背完的，会自动缩小 reviewList
    }, 300);
  };

  const handleRemoveWord = (wordText: string) => {
    if (confirm(`确定要从生词本中移除单词 "${wordText}" 吗？`)) {
      const updated = vocabList.filter(item => item.word.toLowerCase() !== wordText.toLowerCase());
      saveVocabList(updated);
      setVocabList(updated);
    }
  };

  return (
    <div className="page-vocab">
      <header className="page-header">
        <div>
          <h1 className="gradient-text">雅思 7.5 智能词汇本</h1>
          <p className="subtitle">基于 SuperMemo-2 (SM-2) 艾宾浩斯记忆曲线算法，智能规划复习频次。</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleImportBuiltin}>
          📥 导入 7.5+ 内置核心词汇
        </button>
      </header>

      {/* 顶部导航 */}
      <div className="vocab-tabs">
        <button 
          className={`vocab-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          全部单词 ({vocabList.length})
        </button>
        <button 
          className={`vocab-tab-btn ${activeTab === 'review' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('review');
            setReviewIndex(0);
            setCardFlipped(false);
          }}
        >
          待复习特训 ({reviewList.length})
        </button>
      </div>

      {activeTab === 'review' ? (
        // 1. 复习卡片模式
        <div className="review-section">
          {reviewList.length === 0 ? (
            <div className="glass-card empty-vocab-review">
              <h3>🎉 恭喜！今天没有需要复习的生词</h3>
              <p className="card-help">您可以切换到“全部单词”列表，挑选重点词汇进行记忆，或者在口语/阅读精读中双击添加生词。</p>
              <button className="btn btn-primary mt-4" onClick={() => setActiveTab('all')}>查看全部单词</button>
            </div>
          ) : (
            <div className="review-card-container">
              <div className="review-progress-text">
                第 <strong>{reviewIndex + 1}</strong> 个，共 <strong>{reviewList.length}</strong> 个待复习
              </div>
              
              <div 
                className={`flashcard-wrapper ${cardFlipped ? 'flipped' : ''}`}
                onClick={() => setCardFlipped(!cardFlipped)}
              >
                <div className="flashcard-inner">
                  {/* 正面 */}
                  <div className="flashcard-front">
                    <span className="badge badge-blue">{reviewList[reviewIndex].category}</span>
                    <h2 className="card-word-title">{reviewList[reviewIndex].word}</h2>
                    <p className="card-word-phonetic">{reviewList[reviewIndex].phonetic}</p>
                    <div className="flip-hint">点击卡片翻转显示释义</div>
                  </div>
                  
                  {/* 背面 */}
                  <div className="flashcard-back">
                    <span className="badge badge-green">中文释义</span>
                    <p className="card-word-definition">{reviewList[reviewIndex].definition}</p>
                    <div className="card-word-example-box">
                      <p className="card-word-ex-en">"{reviewList[reviewIndex].sentence}"</p>
                      <p className="card-word-ex-cn">{reviewList[reviewIndex].translation}</p>
                    </div>
                    <div className="flip-hint">点击卡片翻转显示正面</div>
                  </div>
                </div>
              </div>

              {/* 评分按钮组 */}
              {cardFlipped && (
                <div className="feedback-container">
                  <p className="feedback-title">请评估对该词的记忆熟悉度：</p>
                  <div className="feedback-buttons">
                    <button className="btn btn-danger btn-sm" onClick={() => handleReviewFeedback(1)}>
                      ❌ 遗忘/陌生
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleReviewFeedback(3)}>
                      ⚠️ 模糊/迟疑
                    </button>
                    <button className="btn btn-accent btn-sm" onClick={() => handleReviewFeedback(5)}>
                      ✅ 牢记/秒懂
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        // 2. 词汇列表检索模式
        <div className="list-section">
          {/* 筛选与检索栏 */}
          <div className="filter-bar glass-card">
            <div className="search-box">
              <input 
                type="text" 
                className="glass-input" 
                placeholder="搜索生词或释义..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="category-filters">
              <button 
                className={`filter-btn ${filterCategory === 'all' ? 'active' : ''}`}
                onClick={() => setFilterCategory('all')}
              >
                全部
              </button>
              <button 
                className={`filter-btn ${filterCategory === 'AWL' ? 'active' : ''}`}
                onClick={() => setFilterCategory('AWL')}
              >
                学术词 (AWL)
              </button>
              <button 
                className={`filter-btn ${filterCategory === 'Collocation' ? 'active' : ''}`}
                onClick={() => setFilterCategory('Collocation')}
              >
                高分搭配
              </button>
              <button 
                className={`filter-btn ${filterCategory === 'Idiom' ? 'active' : ''}`}
                onClick={() => setFilterCategory('Idiom')}
              >
                地道习语
              </button>
            </div>
          </div>

          {/* 列表渲染 */}
          {filteredList.length === 0 ? (
            <div className="glass-card empty-vocab-review">
              <p>没有找到符合筛选条件的单词。</p>
            </div>
          ) : (
            <div className="vocab-list-grid">
              {filteredList.map((item) => {
                const isNeedReview = new Date(item.nextReview) <= new Date();
                return (
                  <div key={item.word} className="glass-card vocab-list-card interactive">
                    <div className="vocab-card-header">
                      <span className={`badge ${
                        item.category === 'AWL' ? 'badge-blue' :
                        item.category === 'Collocation' ? 'badge-purple' : 'badge-green'
                      }`}>{item.category}</span>
                      
                      <div className="header-actions">
                        {isNeedReview && <span className="review-badge-dot" title="待复习">⏰</span>}
                        <button className="delete-word-btn" onClick={() => handleRemoveWord(item.word)} title="移出生词本">✕</button>
                      </div>
                    </div>
                    
                    <h3 className="vocab-list-word">{item.word}</h3>
                    <p className="vocab-list-phonetic">{item.phonetic}</p>
                    <p className="vocab-list-definition">{item.definition}</p>
                    <div className="vocab-list-example">
                      <p className="list-ex-en">"{item.sentence}"</p>
                      <p className="list-ex-cn">{item.translation}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <style>{`
        .vocab-tabs {
          display: flex;
          gap: 1rem;
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 0.5rem;
          margin-top: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .vocab-tab-btn {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: var(--font-main);
          font-size: 1.05rem;
          font-weight: 600;
          padding: 0.5rem 1rem;
          cursor: pointer;
          position: relative;
          transition: color 0.2s;
        }

        .vocab-tab-btn:hover {
          color: white;
        }

        .vocab-tab-btn.active {
          color: var(--color-primary);
        }

        .vocab-tab-btn.active::after {
          content: "";
          position: absolute;
          bottom: -0.6rem;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--color-primary);
          box-shadow: 0 0 8px var(--color-primary-glow);
        }

        .empty-vocab-review {
          text-align: center;
          padding: 4rem 2rem;
        }
        
        .mt-4 { margin-top: 1rem; }

        .review-card-container {
          max-width: 500px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }

        .review-progress-text {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .card-word-title {
          font-size: 2.2rem;
          font-weight: 700;
          color: white;
          margin-top: 1.5rem;
          letter-spacing: -0.01em;
        }

        .card-word-phonetic {
          font-size: 1rem;
          color: var(--color-primary);
          margin-top: 0.5rem;
        }

        .flip-hint {
          margin-top: auto;
          font-size: 0.75rem;
          color: var(--text-muted);
          border: 1px dashed var(--glass-border);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
        }

        .card-word-definition {
          font-size: 1.25rem;
          font-weight: 600;
          color: white;
          margin-top: 1.5rem;
        }

        .card-word-example-box {
          background: rgba(0, 0, 0, 0.25);
          border-left: 3px solid var(--color-secondary);
          padding: 1rem;
          border-radius: 0 var(--radius-md) var(--radius-md) 0;
          margin-top: 1rem;
          text-align: left;
          width: 100%;
        }

        .card-word-ex-en {
          font-size: 0.9rem;
          color: white;
          font-style: italic;
          line-height: 1.4;
        }

        .card-word-ex-cn {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 0.4rem;
        }

        .feedback-container {
          width: 100%;
          text-align: center;
          animation: fade-in 0.3s ease-out;
        }

        .feedback-title {
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-bottom: 0.75rem;
        }

        .feedback-buttons {
          display: flex;
          gap: 0.75rem;
          justify-content: center;
          width: 100%;
        }

        .filter-bar {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 2rem;
          padding: 1rem;
        }

        @media (min-width: 768px) {
          .filter-bar {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }
          .search-box {
            width: 300px;
          }
        }

        .category-filters {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .filter-btn {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          padding: 0.4rem 1rem;
          border-radius: 20px;
          font-family: var(--font-main);
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .filter-btn:hover {
          color: white;
          border-color: rgba(255, 255, 255, 0.15);
        }

        .filter-btn.active {
          background: var(--color-primary);
          color: white;
          border-color: var(--color-primary);
          box-shadow: 0 0 10px var(--color-primary-glow);
        }

        .vocab-list-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
        }

        @media (min-width: 768px) {
          .vocab-list-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1200px) {
          .vocab-list-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .vocab-list-card {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .vocab-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .review-badge-dot {
          font-size: 1rem;
        }

        .delete-word-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 1.1rem;
          cursor: pointer;
          transition: color 0.2s;
          padding: 2px;
        }
        .delete-word-btn:hover {
          color: var(--color-danger);
        }

        .vocab-list-word {
          font-size: 1.4rem;
          font-weight: 700;
          color: white;
          margin-top: 0.5rem;
        }

        .vocab-list-phonetic {
          font-size: 0.85rem;
          color: var(--color-primary);
          margin-bottom: 0.75rem;
        }

        .vocab-list-definition {
          font-size: 0.95rem;
          color: var(--text-primary);
          margin-bottom: 1rem;
        }

        .vocab-list-example {
          background: rgba(0, 0, 0, 0.15);
          border-left: 2px solid var(--color-secondary);
          padding: 0.75rem;
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
          margin-top: auto;
        }

        .list-ex-en {
          font-size: 0.85rem;
          color: white;
          font-style: italic;
        }

        .list-ex-cn {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }
      `}</style>
    </div>
  );
};
