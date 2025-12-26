import React from 'react';
import { HistoryPanel } from './HistoryPanel';
import { useCalculator } from '../hooks/useCalculator';
import { useCalculatorKeyboard } from '../hooks/useCalculatorKeyboard';
import { Settings2, Undo2, Redo2 } from 'lucide-react';

type ButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary';

interface ButtonConfig {
  label: string;
  variant: ButtonVariant;
}

const scientificCol1: ButtonConfig[] = [
  { label: 'sin', variant: 'secondary' },
  { label: 'tan', variant: 'secondary' },
  { label: 'ln', variant: 'secondary' },
  { label: 'x²', variant: 'secondary' },
  { label: 'xʸ', variant: 'secondary' },
];

const scientificCol2: ButtonConfig[] = [
  { label: 'cos', variant: 'secondary' },
  { label: 'log', variant: 'secondary' },
  { label: '1/x', variant: 'secondary' },
  { label: '√', variant: 'secondary' },
  { label: 'π', variant: 'secondary' },
];

const mainButtons: ButtonConfig[][] = [
  [{ label: 'C', variant: 'destructive' }, { label: '±', variant: 'secondary' }, { label: '%', variant: 'secondary' }, { label: '÷', variant: 'default' }],
  [{ label: '7', variant: 'outline' }, { label: '8', variant: 'outline' }, { label: '9', variant: 'outline' }, { label: '×', variant: 'default' }],
  [{ label: '4', variant: 'outline' }, { label: '5', variant: 'outline' }, { label: '6', variant: 'outline' }, { label: '-', variant: 'default' }],
  [{ label: '1', variant: 'outline' }, { label: '2', variant: 'outline' }, { label: '3', variant: 'outline' }, { label: '+', variant: 'default' }],
  [{ label: 'e', variant: 'secondary' }, { label: '0', variant: 'outline' }, { label: '.', variant: 'outline' }, { label: '=', variant: 'default' }],
];

export const Calculator: React.FC = () => {
  const {
    display,
    expression,
    history,
    mode,
    canUndo,
    canRedo,
    handleButtonClick,
    restoreFromHistory,
    clearHistory,
    undo,
    redo,
    dispatch,
  } = useCalculator();

  useCalculatorKeyboard(dispatch);

  const isScientific = mode === 'scientific';

  const getButtonStyles = (variant: ButtonVariant) => {
    const base = "h-14 sm:h-16 text-lg sm:text-xl font-mono-data flex items-center justify-center transition-all duration-200";
    switch (variant) {
      case 'default':
        return `${base} btn-blueprint-primary`;
      case 'destructive':
        return `${base} btn-blueprint-destructive`;
      case 'secondary':
        return `${base} btn-blueprint-secondary`;
      case 'outline':
        return `${base} btn-blueprint`;
      default:
        return base;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full max-w-7xl mx-auto transition-all duration-500 ease-out p-4">
      
      <div className="diagram-canvas w-full max-w-[720px] z-10">
        <div className="flex items-end justify-between border-b border-border pb-4 mb-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground uppercase leading-none">Calculator</h1>
            <div className="text-[10px] font-mono text-muted-foreground mt-1.5 tracking-wider">
              SYS_MODE: {isScientific ? 'SCIENTIFIC_EXT' : 'BASIC_STD'}
            </div>
          </div>
          <div className="flex gap-1">
            <button 
              onClick={() => handleButtonClick('mode')}
              className="p-2 border border-border hover:bg-foreground hover:text-background transition-colors group"
              title="Toggle Mode"
            >
              <Settings2 className="w-4 h-4 transition-transform duration-500 group-hover:rotate-180" />
            </button>
            <button
              onClick={undo}
              disabled={!canUndo}
              className="p-2 border border-border hover:bg-foreground hover:text-background transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              className="p-2 border border-border hover:bg-foreground hover:text-background transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="border border-border bg-white p-4 mb-6 relative min-h-[140px] flex flex-col justify-end">
          <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
             <span className="text-[10px] font-mono text-muted-foreground/50">ADDR: 0x00A1</span>
             <span className="text-[10px] font-mono text-muted-foreground">OUT_BUFFER</span>
          </div>
          
          <div className="text-muted-foreground text-sm sm:text-base font-mono-data text-right mb-1 h-6 transition-all opacity-70">
            {expression}
          </div>
          
          <div className="text-4xl sm:text-5xl font-mono-data font-light tracking-tight text-foreground break-all transition-all text-right">
            {display}
          </div>
        </div>

        <div className="relative pt-4">
          <div className="absolute top-0 left-0 text-[10px] font-mono text-muted-foreground bg-background px-1 ml-2 -translate-y-1/2">
            INPUT_GRID
          </div>
          
          <div className="flex gap-2 border border-border p-2">
            <div 
              className="flex gap-2 overflow-hidden transition-all duration-500 ease-out"
              style={{ 
                width: isScientific ? '33.333%' : '0%',
                opacity: isScientific ? 1 : 0
              }}
            >
              <div className="flex-1 flex flex-col gap-2 min-w-0">
                {scientificCol1.map((btn) => (
                  <button
                    key={btn.label}
                    onClick={() => handleButtonClick(btn.label)}
                    className={getButtonStyles(btn.variant)}
                    tabIndex={isScientific ? 0 : -1}
                  >
                    <span className="whitespace-nowrap">{btn.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex-1 flex flex-col gap-2 min-w-0">
                {scientificCol2.map((btn) => (
                  <button
                    key={btn.label}
                    onClick={() => handleButtonClick(btn.label)}
                    className={getButtonStyles(btn.variant)}
                    tabIndex={isScientific ? 0 : -1}
                  >
                    <span className="whitespace-nowrap">{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-2">
              {mainButtons.map((row, rowIndex) => (
                <div key={rowIndex} className="grid grid-cols-4 gap-2">
                  {row.map((btn) => (
                    <button
                      key={btn.label}
                      onClick={() => handleButtonClick(btn.label)}
                      className={getButtonStyles(btn.variant)}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-border flex justify-between items-center text-[10px] font-mono text-muted-foreground">
            <span>STATUS: READY</span>
            <span>MEM: {history.length} ITEMS</span>
        </div>
      </div>

      <div className="w-full lg:w-auto transition-all duration-500 delay-100">
        <HistoryPanel
          history={history}
          onRestoreHistory={restoreFromHistory}
          onClearHistory={clearHistory}
        />
      </div>
      
    </div>
  );
};

export default Calculator;
