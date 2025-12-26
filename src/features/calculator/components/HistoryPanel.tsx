import React, { useEffect, useRef, useCallback } from 'react';
import { Trash2, History, RotateCcw, Download } from 'lucide-react';
import type { HistoryItem } from '../types';
import { downloadHistoryAsCSV, downloadHistoryAsJSON } from '../engine/export';

interface HistoryPanelProps {
  history: HistoryItem[];
  onRestoreHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onRestoreHistory,
  onClearHistory,
}) => {
  const historyEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history]);

  const handleExportCSV = useCallback(() => {
    downloadHistoryAsCSV(history);
  }, [history]);

  const handleExportJSON = useCallback(() => {
    downloadHistoryAsJSON(history);
  }, [history]);

  return (
    <div className="diagram-canvas w-full lg:w-80 h-[300px] lg:h-[600px] flex flex-col transition-all duration-300">
      <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-foreground" />
          <span className="font-bold text-sm tracking-wide uppercase">History Log</span>
        </div>
        {history.length > 0 && (
          <div className="flex gap-1">
            <button
              onClick={handleExportCSV}
              className="p-2 border border-border hover:bg-foreground hover:text-background transition-colors"
              title="Export CSV"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handleExportJSON}
              className="p-2 border border-border hover:bg-foreground hover:text-background transition-colors text-[10px] font-mono"
              title="Export JSON"
            >
              JSON
            </button>
            <button
              onClick={onClearHistory}
              className="p-2 border border-border hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors"
              title="Clear History"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground/40 p-8 text-center">
            <History className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-xs font-mono uppercase">No records found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 pb-2">
            {history.map((item) => (
              <button
                key={item.id}
                onClick={() => onRestoreHistory(item)}
                className="group flex flex-col w-full p-3 border border-border text-left transition-all duration-200 hover:bg-foreground hover:text-background hover:border-foreground active:translate-y-[1px]"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider opacity-60">
                    [{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}]
                  </span>
                  <RotateCcw className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="font-mono text-xs opacity-80 truncate w-full mb-1">
                  {item.expression} =
                </div>
                <div className="font-mono-data text-lg font-medium tracking-tight truncate w-full">
                  {item.result}
                </div>
              </button>
            ))}
            <div ref={historyEndRef} />
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
