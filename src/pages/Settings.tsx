import React, { useState } from 'react';
import { getApiSettings, saveApiSettings, getIELTSScores, saveIELTSScores } from '../utils/storage';
import type { ApiSettings, IELTSScores } from '../utils/storage';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<ApiSettings>(getApiSettings());
  const [scores, setScores] = useState<IELTSScores>(getIELTSScores());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'idle' | 'testing' | 'success' | 'error'; message: string }>({ status: 'idle', message: '' });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveApiSettings(settings);
    saveIELTSScores(scores);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleTestConnection = async () => {
    if (!settings.apiKey) {
      setTestResult({ status: 'error', message: '请先输入 API 密钥 (API Key)' });
      return;
    }

    setTestResult({ status: 'testing', message: '正在测试与 AI 服务商的连接...' });

    try {
      const response = await fetch(`${settings.endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [{ role: 'user', content: 'Say hello in 3 words.' }],
          max_tokens: 10
        })
      });

      if (response.ok) {
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || '连接成功';
        setTestResult({ status: 'success', message: `连接成功！AI 响应："${reply}"` });
      } else {
        const errText = await response.text();
        setTestResult({ status: 'error', message: `连接失败 (${response.status}): ${errText.substring(0, 100)}` });
      }
    } catch (err) {
      setTestResult({ status: 'error', message: `连接异常: ${err instanceof Error ? err.message : String(err)}` });
    }
  };

  // 快捷配置预设
  const applyPreset = (provider: 'gemini' | 'deepseek' | 'openai') => {
    switch (provider) {
      case 'deepseek':
        setSettings({
          provider: 'deepseek',
          apiKey: settings.apiKey,
          endpoint: 'https://api.deepseek.com/v1',
          model: 'deepseek-chat'
        });
        break;
      case 'gemini':
        setSettings({
          provider: 'gemini',
          apiKey: settings.apiKey,
          endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai', // 新版 Gemini 兼容 OpenAI 格式
          model: 'gemini-1.5-flash'
        });
        break;
      case 'openai':
        setSettings({
          provider: 'openai',
          apiKey: settings.apiKey,
          endpoint: 'https://api.openai.com/v1',
          model: 'gpt-4o-mini'
        });
        break;
    }
  };

  // 备份与恢复功能
  const exportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(localStorage));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ielts_alchemist_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          Object.keys(parsed).forEach(key => {
            localStorage.setItem(key, parsed[key]);
          });
          alert("数据导入成功！页面即将刷新。");
          window.location.reload();
        } catch (err) {
          alert("无效的备份文件！");
        }
      };
    }
  };

  const resetAllData = () => {
    if (confirm("🚨 警告：此操作将清空您所有的学习历史记录、自建词汇表和 API 配置！确定继续吗？")) {
      localStorage.clear();
      alert("所有数据已重置。");
      window.location.reload();
    }
  };

  return (
    <div className="page-settings">
      <header className="page-header">
        <h1 className="gradient-text">系统参数设置</h1>
        <p className="subtitle">在此配置您的专属大模型接口密钥，支持直连 AI 陪练；所有数据均保存在本地浏览器中，绝对隐私安全。</p>
      </header>

      <div className="settings-grid">
        <form onSubmit={handleSave} className="glass-card settings-form">
          <h2 className="section-title">AI 服务商接口配置</h2>
          
          <div className="preset-row">
            <span className="preset-label">快捷预设:</span>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => applyPreset('deepseek')}>DeepSeek</button>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => applyPreset('gemini')}>Gemini</button>
            <button type="button" className="btn btn-secondary btn-xs" onClick={() => applyPreset('openai')}>OpenAI (Mini)</button>
          </div>

          <div className="form-group">
            <label className="form-label">API 服务商</label>
            <select
              className="glass-input"
              value={settings.provider}
              onChange={(e) => setSettings({ ...settings, provider: e.target.value as any })}
            >
              <option value="deepseek">DeepSeek</option>
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI</option>
              <option value="custom">自定义 (Custom)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">API 密钥 (API Key)</label>
            <input
              type="password"
              className="glass-input"
              placeholder="请输入您的 API 密钥..."
              value={settings.apiKey}
              onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
            />
            <span className="form-help">密钥将以加密字符串的形式缓存在您本地电脑的 LocalStorage 中，不会上传给第三方。</span>
          </div>

          <div className="form-group">
            <label className="form-label">API 代理端点 (Endpoint)</label>
            <input
              type="text"
              className="glass-input"
              placeholder="例如: https://api.openai.com/v1"
              value={settings.endpoint}
              onChange={(e) => setSettings({ ...settings, endpoint: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">对话模型名称 (Model ID)</label>
            <input
              type="text"
              className="glass-input"
              placeholder="例如: gpt-4o-mini 或 deepseek-chat"
              value={settings.model}
              onChange={(e) => setSettings({ ...settings, model: e.target.value })}
            />
          </div>

          <div className="button-group">
            <button type="submit" className="btn btn-primary">保存配置</button>
            <button type="button" className="btn btn-secondary" onClick={handleTestConnection} disabled={testResult.status === 'testing'}>
              {testResult.status === 'testing' ? '正在测试...' : '测试接口连通性'}
            </button>
          </div>

          {testResult.status !== 'idle' && (
            <div className={`test-status ${testResult.status}`}>
              <span className="test-icon">
                {testResult.status === 'testing' && '⏳'}
                {testResult.status === 'success' && '✅'}
                {testResult.status === 'error' && '❌'}
              </span>
              <p className="test-message">{testResult.message}</p>
            </div>
          )}

          {savedSuccess && (
            <div className="save-toast">
              ✨ 设置已保存成功！
            </div>
          )}
        </form>

        <div className="right-panel">
          <div className="glass-card target-scores-card">
            <h2 className="section-title">我的初始水平/目标设定</h2>
            <div className="score-inputs">
              <div className="score-input-group">
                <label>听力 (Listening)</label>
                <input 
                  type="number" step="0.5" min="1.0" max="9.0" className="glass-input"
                  value={scores.listening} onChange={(e) => setScores({ ...scores, listening: parseFloat(e.target.value) || 1.0 })}
                />
              </div>
              <div className="score-input-group">
                <label>阅读 (Reading)</label>
                <input 
                  type="number" step="0.5" min="1.0" max="9.0" className="glass-input"
                  value={scores.reading} onChange={(e) => setScores({ ...scores, reading: parseFloat(e.target.value) || 1.0 })}
                />
              </div>
              <div className="score-input-group">
                <label>写作 (Writing)</label>
                <input 
                  type="number" step="0.5" min="1.0" max="9.0" className="glass-input"
                  value={scores.writing} onChange={(e) => setScores({ ...scores, writing: parseFloat(e.target.value) || 1.0 })}
                />
              </div>
              <div className="score-input-group">
                <label>口语 (Speaking)</label>
                <input 
                  type="number" step="0.5" min="1.0" max="9.0" className="glass-input"
                  value={scores.speaking} onChange={(e) => setScores({ ...scores, speaking: parseFloat(e.target.value) || 1.0 })}
                />
              </div>
            </div>
            <div className="overall-preview">
              <span>预估总分 (Overall)</span>
              <span className="overall-score-num">
                {((scores.listening + scores.reading + scores.writing + scores.speaking) / 4).toFixed(1)}
              </span>
            </div>
          </div>

          <div className="glass-card maintenance-card">
            <h2 className="section-title">数据维护与灾备</h2>
            <p className="card-help">您可以备份您全部的词汇本和练习历史为本地 JSON 文件，以便重装系统或更换电脑时无缝导入。</p>
            <div className="backup-btn-group">
              <button className="btn btn-secondary w-full" onClick={exportBackup}>
                📥 备份并导出全部数据
              </button>
              <label className="btn btn-secondary w-full file-label">
                📤 导入备份 JSON 文件
                <input type="file" accept=".json" onChange={importBackup} style={{ display: 'none' }} />
              </label>
              <button className="btn btn-danger w-full" onClick={resetAllData}>
                🚨 清除浏览器全部数据
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .settings-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
          margin-top: 2rem;
        }

        @media (min-width: 1200px) {
          .settings-grid {
            grid-template-columns: 1.3fr 1fr;
          }
        }

        .section-title {
          font-size: 1.2rem;
          font-weight: 600;
          color: white;
          margin-bottom: 1.5rem;
          border-left: 3px solid var(--color-primary);
          padding-left: 0.75rem;
        }

        .preset-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .preset-label {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .btn-xs {
          padding: 0.35rem 0.75rem;
          font-size: 0.8rem;
          border-radius: var(--radius-sm);
        }

        .form-group {
          margin-bottom: 1.25rem;
        }

        .form-label {
          display: block;
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: 0.5rem;
          color: var(--text-primary);
        }

        .form-help {
          display: block;
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 0.4rem;
        }

        .button-group {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }

        .test-status {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-top: 1.5rem;
          padding: 1rem;
          border-radius: var(--radius-md);
          border: 1px solid transparent;
        }
        
        .test-status.testing {
          background: rgba(59, 130, 246, 0.05);
          border-color: rgba(59, 130, 246, 0.2);
          color: #93c5fd;
        }

        .test-status.success {
          background: rgba(16, 185, 129, 0.05);
          border-color: rgba(16, 185, 129, 0.2);
          color: #34d399;
        }

        .test-status.error {
          background: rgba(239, 68, 68, 0.05);
          border-color: rgba(239, 68, 68, 0.2);
          color: #f87171;
        }

        .test-icon {
          font-size: 1.2rem;
        }

        .test-message {
          font-size: 0.85rem;
          word-break: break-all;
        }

        .save-toast {
          margin-top: 1rem;
          padding: 0.75rem;
          border-radius: var(--radius-sm);
          background: rgba(16, 185, 129, 0.2);
          border: 1px solid var(--color-accent);
          color: white;
          font-size: 0.9rem;
          text-align: center;
          animation: fade-in 0.3s ease-out;
        }

        .right-panel {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .score-inputs {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .score-input-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .score-input-group label {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .overall-preview {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid var(--glass-border);
          padding-top: 1.25rem;
        }

        .overall-preview span:first-child {
          font-size: 0.95rem;
          color: var(--text-secondary);
        }

        .overall-score-num {
          font-size: 1.8rem;
          font-weight: 700;
          color: var(--color-accent);
          text-shadow: 0 0 10px var(--color-accent-glow);
        }

        .card-help {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 1.5rem;
        }

        .backup-btn-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .w-full {
          width: 100%;
        }

        .file-label {
          text-align: center;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
