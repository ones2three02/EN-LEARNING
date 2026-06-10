import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { Dashboard } from './pages/Dashboard';
import { Speaking } from './pages/Speaking';
import { Writing } from './pages/Writing';
import { Reading } from './pages/Reading';
import { Listening } from './pages/Listening';
import { Vocab } from './pages/Vocab';
import { Settings } from './pages/Settings';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'speaking':
        return <Speaking />;
      case 'writing':
        return <Writing />;
      case 'reading':
        return <Reading />;
      case 'listening':
        return <Listening />;
      case 'vocab':
        return <Vocab />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="app-container">
      {/* 桌面端左侧侧边栏 */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* 移动端吸底栏 */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* 主界面内容渲染区域 */}
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
