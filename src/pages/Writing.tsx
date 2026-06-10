import React, { useState, useEffect } from 'react';
import { WRITING_TASKS } from '../utils/ieltsData';
import type { WritingTask } from '../utils/ieltsData';
import { evaluateWriting } from '../api/ai';
import type { AIWritingResponse } from '../api/ai';
import { addPracticeHistory } from '../utils/storage';

export const Writing: React.FC = () => {
  const [tasks] = useState<WritingTask[]>(WRITING_TASKS);
  const [selectedTaskIdx] = useState(0);
  const [userEssay, setUserEssay] = useState('');
  
  // 模拟考试计时器 (40分钟 -> 2400秒)
  const [timeLeft, setTimeLeft] = useState(2400);
  const [timerActive, setTimerActive] = useState(false);

  // 评估状态
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<AIWritingResponse | null>(null);

  const task = tasks[selectedTaskIdx];

  // 倒计时
  useEffect(() => {
    let interval: any = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      alert("⏱️ 考试时间已到！请提交您的作文进行批改。");
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getWordCount = (text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return 0;
    return cleanText.split(/\s+/).length;
  };

  const handleEvaluate = async () => {
    const wordCount = getWordCount(userEssay);
    if (wordCount < 50) {
      alert("您的作文太短了（不足 50 词），请继续丰富内容再提交评估！");
      return;
    }

    setIsEvaluating(true);
    setTimerActive(false);

    try {
      const report = await evaluateWriting(task.type, task.title, task.prompt, userEssay);
      setResult(report);

      // 保存到历史中
      addPracticeHistory({
        type: 'writing',
        title: `写作诊断 (${task.type}): ${task.title}`,
        score: report.overallScore,
        feedback: report.suggestions
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const startExamMode = () => {
    setTimeLeft(2400);
    setTimerActive(true);
    setUserEssay('');
    setResult(null);
  };

  return (
    <div className="page-writing">
      <header className="page-header">
        <div>
          <h1 className="gradient-text">雅思写作 AI 评估实验室</h1>
          <p className="subtitle">提供模拟真考机考环境，内置实时词数统计及高精准 AI 阅卷批改诊断系统。</p>
        </div>
      </header>

      <div className="writing-grid">
        {/* 左侧：作文题目与编辑器 */}
        <section className="glass-card editor-card">
          <div className="task-header-row">
            <span className="badge badge-purple">{task.type}</span>
            {timerActive ? (
              <div className="timer-badge active">⏱️ 倒计时: {formatTime(timeLeft)}</div>
            ) : (
              <button className="btn btn-secondary btn-xs" onClick={startExamMode}>
                ⏳ 开启 40 分钟限时模拟考
              </button>
            )}
          </div>

          <div className="task-prompt-box">
            <h3 className="task-title">{task.title}</h3>
            <p className="task-prompt-text">{task.prompt}</p>
          </div>

          {/* 作文文本输入框 */}
          <div className="essay-textarea-wrap">
            <textarea
              className="glass-input essay-textarea"
              placeholder="请在此输入您的作文。雅思 Task 2 要求词数至少为 250 词..."
              value={userEssay}
              onChange={(e) => setUserEssay(e.target.value)}
              rows={16}
              disabled={isEvaluating}
            />
            <div className="textarea-footer">
              <span className={`word-counter ${getWordCount(userEssay) >= 250 ? 'passed' : 'warning'}`}>
                ✍️ 词数统计：<strong>{getWordCount(userEssay)}</strong> / 250 词 (建议)
              </span>
              <button 
                className="btn btn-primary btn-sm" 
                onClick={handleEvaluate}
                disabled={isEvaluating}
              >
                {isEvaluating ? '⏳ 正在进行深度学术批改...' : '🚀 提交 AI 深度诊断'}
              </button>
            </div>
          </div>
        </section>

        {/* 右侧：诊断报告与范文库 */}
        <section className="glass-card diagnostics-card">
          <h3 className="section-title">作文诊断报告</h3>

          {isEvaluating ? (
            <div className="evaluating-skeleton-state">
              <div className="spinner-glow"></div>
              <h4>AI 正在阅卷中...</h4>
              <p>我们将从“任务回应度(TR)”、“逻辑连贯性(CC)”、“学术词汇(LR)”和“语法多样性(GRA)”四个官方维度为您精细打分。</p>
            </div>
          ) : result ? (
            <div className="report-body">
              {/* 总评分卡片 */}
              <div className="score-summary-widget">
                <div className="overall-score-panel">
                  <span>预测总分</span>
                  <span className="score-num">{result.overallScore.toFixed(1)}</span>
                </div>
                <div className="subscores-list">
                  <div className="subscore-item">
                    <span>Task Response (任务回应)</span>
                    <div className="progress-bar-container"><div className="progress-bar-fill" style={{ width: `${(result.scores.taskResponse / 9) * 100}%` }}></div></div>
                    <span className="subscore-num">{result.scores.taskResponse}</span>
                  </div>
                  <div className="subscore-item">
                    <span>Coherence & Cohesion (连贯衔接)</span>
                    <div className="progress-bar-container"><div className="progress-bar-fill" style={{ width: `${(result.scores.coherenceCohesion / 9) * 100}%` }}></div></div>
                    <span className="subscore-num">{result.scores.coherenceCohesion}</span>
                  </div>
                  <div className="subscore-item">
                    <span>Lexical Resource (词汇丰富度)</span>
                    <div className="progress-bar-container"><div className="progress-bar-fill" style={{ width: `${(result.scores.lexicalResource / 9) * 100}%` }}></div></div>
                    <span className="subscore-num">{result.scores.lexicalResource}</span>
                  </div>
                  <div className="subscore-item">
                    <span>Grammatical Range (语法精确度)</span>
                    <div className="progress-bar-container"><div className="progress-bar-fill" style={{ width: `${(result.scores.grammaticalAccuracy / 9) * 100}%` }}></div></div>
                    <span className="subscore-num">{result.scores.grammaticalAccuracy}</span>
                  </div>
                </div>
              </div>

              {/* 逐句修改 */}
              <div className="corrections-section">
                <h4 className="block-title">🔍 逐句精修诊断与学术升级</h4>
                <div className="corrections-list">
                  {result.corrections.map((corr, idx) => (
                    <div key={idx} className="correction-item-card">
                      <div className="corr-orig">
                        <span className="corr-badge orig">原句</span>
                        <p>{corr.original}</p>
                      </div>
                      <div className="corr-new">
                        <span className="corr-badge new">7.5+ 级改法</span>
                        <p>{corr.corrected}</p>
                      </div>
                      <p className="corr-exp">💡 <strong>学术解释：</strong>{corr.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 改进建议 */}
              <div className="suggestions-section mt-4">
                <h4 className="block-title">💡 备考突破方向建议</h4>
                <div className="feedback-essay-box">{result.suggestions}</div>
              </div>

              {/* 满分范文 */}
              <div className="band9-section mt-4">
                <h4 className="block-title">👑 Band 9 级学术范文推荐</h4>
                <div className="band9-essay-box">{result.sampleBand9}</div>
              </div>
            </div>
          ) : (
            <div className="empty-diagnostics-state">
              <div className="doc-icon">✍️</div>
              <h4>未提交作文</h4>
              <p>请在左侧编辑器中撰写您对该写作题目的论述，输入完成后点击“提交 AI 深度诊断”即可查看评测。</p>
            </div>
          )}
        </section>
      </div>

      <style>{`
        .writing-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
          margin-top: 1.5rem;
        }

        @media (min-width: 1200px) {
          .writing-grid {
            grid-template-columns: 1.2fr 1fr;
          }
        }

        .editor-card {
          padding: 2rem;
        }

        .task-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .timer-badge {
          background: rgba(239, 68, 68, 0.15);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.3);
          padding: 0.35rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          font-weight: 600;
        }

        .timer-badge.active {
          animation: text-pulse 1s infinite alternate;
        }

        @keyframes text-pulse {
          from { opacity: 0.7; }
          to { opacity: 1; }
        }

        .task-prompt-box {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          padding: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .task-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: white;
          margin-bottom: 0.5rem;
        }

        .task-prompt-text {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .essay-textarea-wrap {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .essay-textarea {
          font-size: 1.05rem;
          line-height: 1.6;
          font-family: inherit;
          resize: vertical;
        }

        .textarea-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .word-counter {
          font-size: 0.85rem;
        }
        .word-counter.passed { color: var(--color-accent); }
        .word-counter.warning { color: var(--color-warning); }

        .diagnostics-card {
          padding: 1.5rem;
          max-height: 850px;
          overflow-y: auto;
        }

        .empty-diagnostics-state {
          text-align: center;
          padding: 8rem 1rem;
          color: var(--text-muted);
        }

        .evaluating-skeleton-state {
          text-align: center;
          padding: 6rem 1rem;
        }

        .spinner-glow {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 3px solid transparent;
          border-top-color: var(--color-primary);
          border-bottom-color: var(--color-secondary);
          animation: spin 1s linear infinite;
          margin: 0 auto 1.5rem auto;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .evaluating-skeleton-state h4 {
          font-size: 1.05rem;
          color: white;
          margin-bottom: 0.5rem;
        }

        .evaluating-skeleton-state p {
          font-size: 0.8rem;
          line-height: 1.5;
          color: var(--text-secondary);
        }

        .score-summary-widget {
          display: flex;
          gap: 1.5rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          padding: 1.25rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .overall-score-panel {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: rgba(16, 185, 129, 0.06);
          border: 1px solid var(--color-accent);
          border-radius: var(--radius-md);
          padding: 1rem 1.5rem;
          min-width: 100px;
          flex-shrink: 0;
        }

        .overall-score-panel span {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .overall-score-panel .score-num {
          font-size: 2.2rem;
          font-weight: 800;
          color: var(--color-accent);
        }

        .subscores-list {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          min-width: 200px;
        }

        .subscore-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .subscore-item span:first-child {
          width: 140px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .subscore-item .progress-bar-container {
          flex: 1;
          height: 6px;
        }

        .subscore-num {
          font-weight: 700;
          color: white;
          width: 20px;
          text-align: right;
        }

        .corrections-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1rem;
        }

        .correction-item-card {
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          padding: 1rem;
        }

        .corr-orig, .corr-new {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-bottom: 0.6rem;
          font-size: 0.9rem;
        }

        .corr-badge {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 0.15rem 0.5rem;
          border-radius: var(--radius-sm);
          flex-shrink: 0;
        }
        .corr-badge.orig { background: rgba(239, 68, 68, 0.15); color: #f87171; }
        .corr-badge.new { background: rgba(16, 185, 129, 0.15); color: #34d399; }

        .corr-orig p {
          color: var(--text-secondary);
          text-decoration: line-through;
        }

        .corr-new p {
          color: white;
          font-weight: 500;
        }

        .corr-exp {
          font-size: 0.8rem;
          color: var(--text-secondary);
          border-top: 1px dashed var(--glass-border);
          padding-top: 0.5rem;
          margin-top: 0.5rem;
        }

        .feedback-essay-box, .band9-essay-box {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--glass-border);
          padding: 1rem;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.6;
          text-align: justify;
        }

        .band9-essay-box {
          color: #e2e8f0;
          font-style: italic;
          border-color: rgba(59, 130, 246, 0.25);
        }
      `}</style>
    </div>
  );
};
