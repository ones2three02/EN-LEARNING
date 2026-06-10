import React, { useState, useEffect } from 'react';
import { RadarChart } from '../components/RadarChart';
import { getIELTSScores, getPracticeHistory, getVocabList } from '../utils/storage';
import type { PracticeHistory, IELTSScores } from '../utils/storage';
import { BUILTIN_VOCAB } from '../utils/ieltsData';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const [scores, setScores] = useState<IELTSScores>(getIELTSScores());
  const [history, setHistory] = useState<PracticeHistory[]>(getPracticeHistory());
  const [vocabCount, setVocabCount] = useState<number>(getVocabList().length);
  const [dailyQuote, setDailyQuote] = useState({ text: '', translation: '' });
  const [dailyWord, setDailyWord] = useState<typeof BUILTIN_VOCAB[0] | null>(null);

  useEffect(() => {
    // 每次进入更新状态
    setScores(getIELTSScores());
    setHistory(getPracticeHistory());
    setVocabCount(getVocabList().length);

    // 随机每日金句
    const quotes = [
      { text: "The limits of my language mean the limits of my world.", translation: "语言的边界，即是我的世界的边界。" },
      { text: "Academic success is not about memorizing facts, but about synthesizing complex patterns.", translation: "学术上的成功不在于记忆事实，而在于综合复杂的模式。" },
      { text: "Persistent training is the only catalyst that turns hesitation into fluency.", translation: "坚持不懈的训练是把犹豫转化为流利的唯一催化剂。" }
    ];
    setDailyQuote(quotes[Math.floor(Math.random() * quotes.length)]);

    // 随机每日单词
    const word = BUILTIN_VOCAB[Math.floor(Math.random() * BUILTIN_VOCAB.length)];
    setDailyWord(word);
  }, []);

  // 生成模拟学习热力图 (最近 24 天)
  const generateHeatmapDays = () => {
    const days = [];
    const baseDate = new Date();
    for (let i = 23; i >= 0; i--) {
      const date = new Date(baseDate);
      date.setDate(baseDate.getDate() - i);
      // 模拟打卡活跃度：周末或历史记录有记录时活跃度高
      const matchHistory = history.some(h => h.date.includes(date.toLocaleDateString('zh-CN', {month: '2-digit', day: '2-digit'})));
      const randLevel = matchHistory ? Math.floor(Math.random() * 2) + 2 : (Math.random() > 0.6 ? Math.floor(Math.random() * 3) : 0);
      days.push({
        dateStr: `${date.getMonth() + 1}/${date.getDate()}`,
        level: randLevel // 0: 无, 1: 低, 2: 中, 3: 高
      });
    }
    return days;
  };

  const heatmapDays = generateHeatmapDays();

  return (
    <div className="dashboard-container">
      <header className="page-header">
        <div className="header-main">
          <h1 className="gradient-text">IELTS Alchemist</h1>
          <p className="subtitle">雅思 7.5 分多维能力精进平台</p>
        </div>
        <div className="quick-stats">
          <div className="stat-item">
            <span className="stat-val">{vocabCount}</span>
            <span className="stat-lbl">词汇积累</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">{history.length}</span>
            <span className="stat-lbl">练习总次</span>
          </div>
        </div>
      </header>

      {/* 每日金句 */}
      <div className="glass-card daily-banner">
        <div className="banner-glow-effect"></div>
        <div className="quote-container">
          <div className="quote-icon">“</div>
          <div className="quote-content">
            <p className="quote-text">{dailyQuote.text}</p>
            <p className="quote-translation">{dailyQuote.translation}</p>
          </div>
        </div>
      </div>

      <div className="grid-main">
        {/* 雷达图与总分看板 */}
        <section className="glass-card chart-card">
          <h2 className="card-title">雅思水平能力画像</h2>
          <p className="card-subtitle">根据近期专项练习评估，实时调整</p>
          <div className="chart-wrapper">
            <RadarChart scores={scores} />
          </div>
          <div className="score-summary">
            <div className="score-desc">
              <h3>当前预估分: <span className="highlight">{scores.overall.toFixed(1)}</span></h3>
              <p>距离 7.5 目标还需重点攻克: {scores.writing < 7.5 || scores.speaking < 7.5 ? '输出项(口语与写作)' : '各项状态良好'}</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setActiveTab('settings')}>调整设定</button>
          </div>
        </section>

        {/* 每日推荐学习与热力图 */}
        <div className="right-dashboard-column">
          {dailyWord && (
            <section className="glass-card vocab-card interactive" onClick={() => setActiveTab('vocab')}>
              <div className="badge badge-purple">每日重点词</div>
              <h3 className="vocab-word">{dailyWord.word}</h3>
              <span className="vocab-phonetic">{dailyWord.phonetic}</span>
              <p className="vocab-def">{dailyWord.definition}</p>
              <div className="vocab-example">
                <p className="example-en">"{dailyWord.sentence}"</p>
                <p className="example-cn">{dailyWord.translation}</p>
              </div>
            </section>
          )}

          {/* 活跃热力图 */}
          <section className="glass-card heatmap-card">
            <h2 className="card-title">学习活跃度 (近期打卡)</h2>
            <div className="heatmap-grid">
              {heatmapDays.map((day, idx) => (
                <div 
                  key={idx} 
                  className={`heatmap-box level-${day.level}`}
                  title={`${day.dateStr} - 活跃等级: ${day.level}`}
                />
              ))}
            </div>
            <div className="heatmap-legend">
              <span>Less</span>
              <div className="heatmap-box level-0"></div>
              <div className="heatmap-box level-1"></div>
              <div className="heatmap-box level-2"></div>
              <div className="heatmap-box level-3"></div>
              <span>More</span>
            </div>
          </section>
        </div>
      </div>

      {/* 练习历史记录与专项特训快捷入口 */}
      <div className="grid-secondary">
        <section className="glass-card history-card">
          <h2 className="card-title">近期评估历史</h2>
          {history.length === 0 ? (
            <div className="empty-state">
              <p>暂无评估记录，快开始您的第一次特训吧！</p>
            </div>
          ) : (
            <div className="history-list">
              {history.slice(0, 3).map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-meta">
                    <span className={`badge ${
                      item.type === 'speaking' ? 'badge-blue' :
                      item.type === 'writing' ? 'badge-purple' :
                      item.type === 'reading' ? 'badge-green' : 'badge-yellow'
                    }`}>{
                      item.type === 'speaking' ? '口语' :
                      item.type === 'writing' ? '写作' :
                      item.type === 'reading' ? '精读' : '精听'
                    }</span>
                    <span className="history-date">{item.date}</span>
                  </div>
                  <div className="history-title-row">
                    <h4 className="history-title">{item.title}</h4>
                    <span className="history-score">{item.score.toFixed(1)}分</span>
                  </div>
                  <p className="history-feedback">{item.feedback.split('\n')[0]}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-card action-card">
          <h2 className="card-title">雅思 7.5 特训航站楼</h2>
          <div className="action-links">
            <div className="action-link-item" onClick={() => setActiveTab('speaking')}>
              <div className="action-icon speaking">🎙️</div>
              <div className="action-info">
                <h4>AI 口语真考陪练</h4>
                <p>模拟 Part 1-3，考官反馈并输出 7.5+ Model Answer</p>
              </div>
            </div>
            <div className="action-link-item" onClick={() => setActiveTab('writing')}>
              <div className="action-icon writing">✍️</div>
              <div className="action-info">
                <h4>AI 写作双模批改</h4>
                <p>Task 1/2 模拟机考，逐句高分重写诊断</p>
              </div>
            </div>
            <div className="action-link-item" onClick={() => setActiveTab('reading')}>
              <div className="action-icon reading">📖</div>
              <div className="action-info">
                <h4>学术精读与长句剖析</h4>
                <p>双击取词，主谓宾主干拆解，突破阅读 8.0+</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <style>{`
        .dashboard-container {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .header-main h1 {
          font-size: 2.2rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          margin-bottom: 0.25rem;
        }

        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1.5rem;
        }

        .quick-stats {
          display: flex;
          gap: 1.5rem;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .stat-val {
          font-size: 1.8rem;
          font-weight: 700;
          color: white;
          line-height: 1.1;
        }

        .stat-lbl {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .daily-banner {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
          border-color: rgba(139, 92, 246, 0.15);
          position: relative;
        }

        .quote-container {
          display: flex;
          gap: 1rem;
          position: relative;
          z-index: 2;
        }

        .quote-icon {
          font-size: 2.5rem;
          color: var(--color-primary);
          line-height: 1;
          font-family: serif;
        }

        .quote-content {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .quote-text {
          font-size: 1.15rem;
          font-weight: 500;
          color: white;
          font-style: italic;
        }

        .quote-translation {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .grid-main {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        @media (min-width: 1024px) {
          .grid-main {
            grid-template-columns: 1.2fr 1fr;
          }
        }

        .card-title {
          font-size: 1.15rem;
          font-weight: 600;
          color: white;
          margin-bottom: 0.5rem;
        }

        .card-subtitle {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 1.5rem;
        }

        .chart-card {
          display: flex;
          flex-direction: column;
        }

        .chart-wrapper {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem 0;
        }

        .score-summary {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid var(--glass-border);
          padding-top: 1.25rem;
          margin-top: auto;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .score-desc h3 {
          font-size: 1.1rem;
          color: white;
          font-weight: 600;
        }

        .score-desc .highlight {
          color: var(--color-accent);
          font-size: 1.4rem;
        }

        .score-desc p {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 0.2rem;
        }

        .right-dashboard-column {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .vocab-card {
          cursor: pointer;
        }

        .vocab-word {
          font-size: 1.6rem;
          font-weight: 700;
          color: white;
          margin-top: 0.75rem;
        }

        .vocab-phonetic {
          font-size: 0.85rem;
          color: var(--color-primary);
          display: block;
          margin-bottom: 0.75rem;
        }

        .vocab-def {
          font-size: 0.95rem;
          color: var(--text-primary);
          margin-bottom: 1rem;
        }

        .vocab-example {
          background: rgba(0, 0, 0, 0.2);
          border-left: 2px solid var(--color-secondary);
          padding: 0.75rem;
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }

        .example-en {
          font-size: 0.85rem;
          color: white;
          font-style: italic;
        }

        .example-cn {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }

        .heatmap-card {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .heatmap-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 0.5rem;
        }

        .heatmap-box {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          transition: all 0.2s;
        }
        
        .heatmap-box.level-0 { background: rgba(255, 255, 255, 0.05); }
        .heatmap-box.level-1 { background: rgba(16, 185, 129, 0.25); }
        .heatmap-box.level-2 { background: rgba(16, 185, 129, 0.55); }
        .heatmap-box.level-3 { background: rgba(16, 185, 129, 0.9); box-shadow: 0 0 8px rgba(16, 185, 129, 0.5); }

        .heatmap-legend {
          display: flex;
          align-items: center;
          gap: 6px;
          justify-content: flex-end;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .grid-secondary {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        @media (min-width: 1024px) {
          .grid-secondary {
            grid-template-columns: 1.2fr 1fr;
          }
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .history-item {
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 1rem;
        }
        .history-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .history-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.4rem;
        }

        .history-date {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .history-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.4rem;
        }

        .history-title {
          font-size: 0.95rem;
          font-weight: 600;
          color: white;
        }

        .history-score {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-accent);
        }

        .history-feedback {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .action-links {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .action-link-item {
          display: flex;
          gap: 1rem;
          align-items: center;
          padding: 1rem;
          border-radius: var(--radius-md);
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .action-link-item:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.15);
          transform: translateX(4px);
        }

        .action-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
        }
        .action-icon.speaking { background: rgba(59, 130, 246, 0.15); }
        .action-icon.writing { background: rgba(139, 92, 246, 0.15); }
        .action-icon.reading { background: rgba(16, 185, 129, 0.15); }

        .action-info h4 {
          font-size: 0.95rem;
          font-weight: 600;
          color: white;
        }

        .action-info p {
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 0.2rem;
        }

        .empty-state {
          text-align: center;
          padding: 3rem 1rem;
          color: var(--text-muted);
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  );
};
