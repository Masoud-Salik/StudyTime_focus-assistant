import { Flame, Trophy, Clock } from "lucide-react";

interface Props {
  streak: number;
  todayMinutes: number;
  goalMinutes: number;
  level: number;
  xpInLevel: number;
  xpForLevel: number;
  liveCount?: number;
}

export function FocusStatsStrip({
  streak, todayMinutes, goalMinutes, level, xpInLevel, xpForLevel, liveCount,
}: Props) {
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, goalMinutes)) * 100));
  const xpPct = Math.min(100, Math.round((xpInLevel / Math.max(1, xpForLevel)) * 100));
  return (
    <div className="study-glass mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs lg:max-w-none lg:px-5 lg:py-3">
      <div className="flex items-center gap-1.5 font-semibold lg:min-w-36">
        <Flame className="h-4 w-4 text-warning" aria-hidden="true" />
        <span className="tabular-nums">{streak}</span>
        <span className="hidden text-muted-foreground lg:inline">day streak</span>
      </div>
      <div className="min-w-0 flex-1 lg:max-w-xl">
        <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{todayMinutes}m / {goalMinutes}m</span>
            <span className="hidden lg:inline">daily goal</span>
          </span>
          <span className="font-semibold tabular-nums text-foreground">{goalPct}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all duration-500" style={{ width: `${goalPct}%` }} />
        </div>
      </div>
      <div className="flex min-w-[58px] flex-col items-end lg:min-w-32">
        <div className="inline-flex items-center gap-1.5 font-semibold">
          <Trophy className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> Lv {level}
        </div>
        <div className="mt-1 h-1 w-12 overflow-hidden rounded-full bg-muted lg:w-24">
          <div className="h-full bg-primary/80" style={{ width: `${xpPct}%` }} />
        </div>
      </div>
      {typeof liveCount === "number" && liveCount > 0 && (
        <div className="hidden items-center gap-1 border-l border-border/60 pl-2 text-xs text-muted-foreground sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          {liveCount} focusing
        </div>
      )}
    </div>
  );
}
