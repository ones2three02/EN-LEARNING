import React from 'react';
import type { IELTSScores } from '../utils/storage';

interface RadarChartProps {
  scores: IELTSScores;
}

export const RadarChart: React.FC<RadarChartProps> = ({ scores }) => {
  const maxScore = 9.0;
  const size = 300;
  const center = size / 2;
  const radius = 100;

  // 坐标映射逻辑：
  // 顶 0: 听力 (Listening) -> 12点方向 (150, 150 - r)
  // 顶 1: 阅读 (Reading) -> 3点方向 (150 + r, 150)
  // 顶 2: 写作 (Writing) -> 6点方向 (150, 150 + r)
  // 顶 3: 口语 (Speaking) -> 9点方向 (150 - r, 150)
  
  const getPoint = (index: number, score: number) => {
    const r = (score / maxScore) * radius;
    switch (index) {
      case 0: return { x: center, y: center - r }; // 听力
      case 1: return { x: center + r, y: center }; // 阅读
      case 2: return { x: center, y: center + r }; // 写作
      case 3: return { x: center - r, y: center }; // 口语
      default: return { x: center, y: center };
    }
  };

  const listeningPt = getPoint(0, scores.listening);
  const readingPt = getPoint(1, scores.reading);
  const writingPt = getPoint(2, scores.writing);
  const speakingPt = getPoint(3, scores.speaking);

  const pointsString = `${listeningPt.x},${listeningPt.y} ${readingPt.x},${readingPt.y} ${writingPt.x},${writingPt.y} ${speakingPt.x},${speakingPt.y}`;

  // 背景圆圈层数（3分、6分、9分线）
  const gridLevels = [3, 6, 9];

  return (
    <div className="radar-chart-container">
      <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`}>
        <defs>
          {/* 雷达图填充渐变 */}
          <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--color-secondary)" stopOpacity="0.1" />
          </radialGradient>
          {/* 边缘发光滤镜 */}
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. 背景同心十字坐标轴 */}
        <line x1={center - radius} y1={center} x2={center + radius} y2={center} stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" strokeDasharray="3" />
        <line x1={center} y1={center - radius} x2={center} y2={center + radius} stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" strokeDasharray="3" />

        {/* 2. 背景等分多边形网格 */}
        {gridLevels.map((lvl) => {
          const r = (lvl / maxScore) * radius;
          return (
            <polygon
              key={lvl}
              points={`${center},${center - r} ${center + r},${center} ${center},${center + r} ${center - r},${center}`}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
            />
          );
        })}

        {/* 网格刻度标注 */}
        {gridLevels.map((lvl) => {
          const r = (lvl / maxScore) * radius;
          return (
            <text key={lvl} x={center + 5} y={center - r + 12} fill="var(--text-muted)" fontSize="8" fontWeight="bold">
              {lvl}
            </text>
          );
        })}

        {/* 3. 数据覆盖区域 */}
        <polygon
          points={pointsString}
          fill="url(#radar-glow)"
          stroke="var(--color-primary)"
          strokeWidth="2"
          filter="url(#glow)"
        />

        {/* 四个顶角的小圆点 */}
        <circle cx={listeningPt.x} cy={listeningPt.y} r="4" fill="var(--color-primary)" />
        <circle cx={readingPt.x} cy={readingPt.y} r="4" fill="var(--color-primary)" />
        <circle cx={writingPt.x} cy={writingPt.y} r="4" fill="var(--color-secondary)" />
        <circle cx={speakingPt.x} cy={speakingPt.y} r="4" fill="var(--color-secondary)" />

        {/* 4. 能力文本标签 */}
        {/* 听力 (0) */}
        <text x={center} y={center - radius - 12} textAnchor="middle" fill="white" fontSize="11" fontWeight="600">
          听力: {scores.listening.toFixed(1)}
        </text>
        {/* 阅读 (1) */}
        <text x={center + radius + 15} y={center + 4} textAnchor="start" fill="white" fontSize="11" fontWeight="600">
          阅读: {scores.reading.toFixed(1)}
        </text>
        {/* 写作 (2) */}
        <text x={center} y={center + radius + 22} textAnchor="middle" fill="white" fontSize="11" fontWeight="600">
          写作: {scores.writing.toFixed(1)}
        </text>
        {/* 口语 (3) */}
        <text x={center - radius - 15} y={center + 4} textAnchor="end" fill="white" fontSize="11" fontWeight="600">
          口语: {scores.speaking.toFixed(1)}
        </text>

        {/* 核心分显示 */}
        <circle cx={center} cy={center} r="20" fill="var(--bg-primary)" stroke="var(--glass-border)" />
        <text x={center} y={center + 4} textAnchor="middle" fill="var(--color-accent)" fontSize="12" fontWeight="700">
          {scores.overall.toFixed(1)}
        </text>
      </svg>

      <style>{`
        .radar-chart-container {
          width: 100%;
          max-width: 280px;
          margin: 0 auto;
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </div>
  );
};
