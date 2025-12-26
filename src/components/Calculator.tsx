import React, { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, History } from "lucide-react";

interface CalculatorProps {
  display: string;
  expression: string;
  history: Array<{ id: string; expression: string; result: string; timestamp: number }>;
  onButtonClick: (value: string) => void;
  onRestoreHistory: (item: { id: string; expression: string; result: string; timestamp: number }) => void;
  onClearHistory: () => void;
}

const Calculator: React.FC<CalculatorProps> = ({ 
  display, 
  expression, 
  history, 
  onButtonClick,
  onRestoreHistory,
  onClearHistory
}) => {
  const buttons = [
    { label: "C", variant: "destructive" as const, span: 1 },
    { label: "±", variant: "secondary" as const, span: 1 },
    { label: "%", variant: "secondary" as const, span: 1 },
    { label: "÷", variant: "default" as const, span: 1 },
    { label: "7", variant: "outline" as const, span: 1 },
    { label: "8", variant: "outline" as const, span: 1 },
    { label: "9", variant: "outline" as const, span: 1 },
    { label: "×", variant: "default" as const, span: 1 },
    { label: "4", variant: "outline" as const, span: 1 },
    { label: "5", variant: "outline" as const, span: 1 },
    { label: "6", variant: "outline" as const, span: 1 },
    { label: "-", variant: "default" as const, span: 1 },
    { label: "1", variant: "outline" as const, span: 1 },
    { label: "2", variant: "outline" as const, span: 1 },
    { label: "3", variant: "outline" as const, span: 1 },
    { label: "+", variant: "default" as const, span: 1 },
    { label: "0", variant: "outline" as const, span: 2 },
    { label: ".", variant: "outline" as const, span: 1 },
    { label: "=", variant: "default" as const, span: 1 },
  ];

  const historyEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [history]);

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start justify-center p-4 max-w-5xl mx-auto w-full transition-all duration-300">
      <Card className="w-full max-w-[340px] shadow-2xl bg-card border-border mx-auto lg:mx-0 overflow-hidden ring-1 ring-black/5 dark:ring-white/10 shrink-0">
        <div className="p-6 pb-2 bg-gradient-to-b from-muted/50 to-background/0">
          <div className="
            relative h-32 w-full 
            bg-secondary/20 dark:bg-secondary/10 
            rounded-xl border border-input/20 
            shadow-[inset_0_2px_4px_rgba(0,0,0,0.05)] 
            flex flex-col items-end justify-end p-5
            overflow-hidden group
          ">
             <span className="text-sm sm:text-base text-muted-foreground font-mono truncate w-full text-right h-6 mb-1 opacity-80 select-none">
               {expression}
             </span>
            <span className="text-4xl sm:text-5xl font-mono font-medium tracking-tight text-foreground truncate w-full text-right select-all">
              {display}
            </span>
            <span className="text-xs text-muted-foreground mt-1 font-medium opacity-0 group-hover:opacity-50 transition-opacity absolute bottom-2 left-4 select-none">
              CASIO-STYLE
            </span>
          </div>
        </div>

        <CardContent className="p-6 pt-4">
          <div className="grid grid-cols-4 gap-3">
            {buttons.map((btn) => (
              <Button
                key={btn.label}
                variant={btn.variant}
                onClick={() => onButtonClick(btn.label)}
                className={`
                  h-14 text-xl sm:text-2xl font-normal transition-all duration-150
                  active:scale-95 hover:-translate-y-0.5 shadow-sm
                  ${btn.span === 2 ? "col-span-2 w-full" : "w-full aspect-square sm:aspect-auto"}
                  ${btn.variant === 'default' ? 'shadow-primary/20 hover:shadow-primary/40' : ''}
                  ${btn.variant === 'outline' ? 'bg-background hover:bg-muted/50 border-input/50' : ''}
                  ${btn.variant === 'secondary' ? 'bg-secondary/50 hover:bg-secondary/80 text-secondary-foreground' : ''}
                `}
              >
                {btn.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="w-full lg:max-w-xs shadow-xl bg-card border-border overflow-hidden h-auto lg:h-[536px] flex flex-col ring-1 ring-black/5 dark:ring-white/5">
        <CardHeader className="flex flex-row items-center justify-between py-4 px-6 border-b bg-muted/20">
          <CardTitle className="text-base font-medium flex items-center gap-2 text-foreground/80">
            <History className="w-4 h-4 text-muted-foreground" />
            History
          </CardTitle>
          {history.length > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClearHistory}
              className="h-8 px-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              Clear
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0 scrollbar-none">
          {history.length === 0 ? (
            <div className="h-40 lg:h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center opacity-50">
              <History className="w-10 h-10 mb-3 stroke-1 opacity-50" />
              <p className="text-sm font-medium">No history yet</p>
              <p className="text-xs mt-1">Calculations will appear here</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {history.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => onRestoreHistory(item)}
                  className="
                    flex flex-col p-4 px-6 border-b last:border-0 border-border/50
                    hover:bg-muted/50 transition-colors cursor-pointer 
                    group relative overflow-hidden active:bg-muted
                  "
                >
                  <div className="text-xs text-muted-foreground mb-1 font-mono truncate text-right w-full opacity-70">
                    {item.expression} =
                  </div>
                  <div className="text-xl font-medium text-foreground font-mono text-right w-full group-hover:text-primary transition-colors">
                    {item.result}
                  </div>
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform origin-center" />
                </div>
              ))}
              <div ref={historyEndRef} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Calculator;
