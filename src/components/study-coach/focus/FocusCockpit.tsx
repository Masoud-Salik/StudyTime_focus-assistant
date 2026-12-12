import { useEffect, useMemo, useState } from "react";
import { Activity, Clock3, Pause, Play, RotateCcw, Maximize2, Minimize2, Target, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGlobalTimer } from "@/contexts/GlobalTimerContext";
import { useSoundscape, SOUNDSCAPES, SoundscapeId } from "@/hooks/useSoundscape";
import { useDistractionTracker } from "@/hooks/useDistractionTracker";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useToast } from "@/hooks/use-toast";
import { CalmStudyBackground } from "../CalmStudyBackground";
import { StudyAtmosphereSwitcher } from "../StudyAtmosphereSwitcher";
import { FocusRing } from "./FocusRing";
import { PreFlight, Energy } from "./PreFlight";
import { BreathingPrimer } from "./BreathingPrimer";
import { SessionDebrief } from "./SessionDebrief";
import { FocusStatsStrip } from "./FocusStatsStrip";
import { SmartBreakCard } from "./SmartBreakCard";
import { FloatingAIChat } from "@/components/study-coach/FloatingAIChat";
import { calcFocusScore } from "@/utils/focusScore";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface Props {
  userId: string | null;
  streak: number;
  todayMinutes: number;
  level: number;
  xpInLevel: number;
  xpForLevel: number;
  dailyGoalMinutes?: number;
  onSessionLogged?: (payload: { minutes: number; intent: string; distractions: number; focusScore: number }) => void;
}

const TINT_BY_SOUND: Record<SoundscapeId, "primary" | "rain" | "warm" | "night"> = {
  silence: "primary",
  brown: "warm",
  rain: "rain",
  binaural: "night",
};

export function FocusCockpit({
  userId, streak, todayMinutes, level, xpInLevel, xpForLevel, dailyGoalMinutes = 240, onSessionLogged,
}: Props) {
  const { state, startPomodoro, startBreak, pause, resume, stop, stopAlarm, dismissDoneCard } = useGlobalTimer();
  const sound = useSoundscape();
  const { toast } = useToast();

  const [theater, setTheater] = useState(false);
  const [primer, setPrimer] = useState<null | { config: LaunchConfig }>(null);
  const [intent, setIntent] = useState<string>("");
  const [energy, setEnergy] = useState<Energy>("mid");
  const [debriefShown, setDebriefShown] = useState(false);

  const isActive = state.type === "pomodoro";
  const isRunning = isActive && state.isRunning;
  const isAlarm = isActive && state.isAlarmPlaying;
  const isBreak = isActive && !!state.pomodoroData?.isBreak;
  const showDoneCard = isActive && state.showDoneCard;
  const elapsed = isActive ? state.elapsedSeconds : 0;
  const total = isActive ? state.totalSeconds : 0;
  const timeLeft = Math.max(0, total - elapsed);

  // Distraction tracking only during actual focus (not break, not alarm)
  const trackerActive = isRunning && !isBreak;
  const { distractions, reset: resetDistractions } = useDistractionTracker(trackerActive);
  const [distractionWarned, setDistractionWarned] = useState(false);

  useEffect(() => {
    if (!trackerActive) { setDistractionWarned(false); return; }
    if (distractions >= 3 && !distractionWarned) {
      setDistractionWarned(true);
      navigator.vibrate?.([10, 40, 10]);
      toast({
        title: "Focus drifting",
        description: `${distractions} tab-switches — close distractions and breathe.`,
      });
    }
  }, [distractions, trackerActive, distractionWarned, toast]);

  // Duck soundscape during alarm
  useEffect(() => {
    if (isAlarm) sound.duck(0.2);
    else sound.restore();
  }, [isAlarm]); // eslint-disable-line react-hooks/exhaustive-deps

  // Show debrief after a finished focus block
  useEffect(() => {
    if (showDoneCard && !isBreak && !debriefShown) setDebriefShown(true);
  }, [showDoneCard, isBreak, debriefShown]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const finishText = useMemo(() => {
    if (!isActive) return undefined;
    const finish = new Date(Date.now() + timeLeft * 1000);
    return finish.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }, [isActive, timeLeft]);

  type LaunchConfig = { intent: string; energy: Energy; minutes: number; soundscape: SoundscapeId; breathing: boolean };

  const launchFromPreFlight = (config: LaunchConfig) => {
    setIntent(config.intent);
    setEnergy(config.energy);
    if (config.soundscape !== sound.active) sound.start(config.soundscape);
    if (config.breathing) {
      setPrimer({ config });
    } else {
      beginSession(config);
    }
  };

  const beginSession = (config: LaunchConfig) => {
    setPrimer(null);
    setDebriefShown(false);
    resetDistractions();
    startPomodoro(config.minutes * 60, "study");
  };

  const handlePauseResume = () => {
    if (!isActive) return;
    if (isRunning) pause();
    else if (!isAlarm) resume();
  };

  const handleReset = () => { stop(); setDebriefShown(false); };

  const logSession = () => {
    const { score } = calcFocusScore({ elapsedSeconds: elapsed, plannedSeconds: total, distractions });
    onSessionLogged?.({
      minutes: Math.round(elapsed / 60),
      intent,
      distractions,
      focusScore: score,
    });
  };

  const handleDebriefContinue = (_rating: 1 | 2 | 3, _note: string) => {
    logSession();
    setDebriefShown(false);
    dismissDoneCard();
    startBreak(5 * 60);
  };

  const handleDebriefBreak = () => {
    logSession();
    setDebriefShown(false);
    dismissDoneCard();
    startBreak(5 * 60);
  };

  const handleDebriefEnd = () => {
    logSession();
    setDebriefShown(false);
    stop();
    sound.stop();
  };

  useKeyboardShortcuts({
    space: handlePauseResume,
    r: handleReset,
    f: () => setTheater((t) => !t),
    m: () => sound.setVolume(sound.volume > 0 ? 0 : 0.45),
    escape: () => setTheater(false),
  }, true);

  const tint = TINT_BY_SOUND[sound.active] || "primary";
  const progress = total > 0 ? elapsed / total : 0;
  const goalProgress = Math.min(1, todayMinutes / Math.max(1, dailyGoalMinutes));
  const pulse = isRunning && timeLeft <= 10 && timeLeft > 0;

  // Idle state — show PreFlight
  if (!isActive && !primer) {
    return (
      <div className="relative w-full max-w-full overflow-hidden flex flex-col items-center gap-3 py-3">
        <FocusStatsStrip
          streak={streak}
          todayMinutes={todayMinutes}
          goalMinutes={dailyGoalMinutes}
          level={level}
          xpInLevel={xpInLevel}
          xpForLevel={xpForLevel}
        />
        <PreFlight
          userId={userId}
          defaultMinutes={45}
          defaultSoundscape={sound.active}
          onLaunch={launchFromPreFlight}
        />
        <p className="hidden sm:block text-[10px] text-muted-foreground/70 italic">
          Tip: Space = pause · F = theater · M = mute
        </p>
      </div>
    );
  }

  // Breathing primer
  if (primer) {
    return (
      <div className="relative w-full flex flex-col items-center gap-2 py-6">
        <BreathingPrimer
          onDone={() => beginSession(primer.config)}
          onSkip={() => beginSession(primer.config)}
        />
        <p className="text-xs text-muted-foreground italic max-w-xs text-center">
          "{primer.config.intent}" · {primer.config.minutes} minutes
        </p>
      </div>
    );
  }

  // Active session
  return (
    <div className={cn(
      "relative w-full max-w-full overflow-x-hidden flex flex-col items-center gap-3 py-3 px-1 transition-all lg:mx-auto lg:max-w-6xl lg:grid lg:grid-cols-[minmax(180px,1fr)_auto_minmax(180px,1fr)] lg:items-center lg:gap-x-8 lg:gap-y-4 lg:px-6",
      theater && "fixed isolate inset-0 z-50 max-w-none bg-background pt-16 overflow-y-auto"
    )}>
      {theater && <CalmStudyBackground mode="focus" />}
      {theater && (
        <div className="fixed left-4 top-4 z-50">
          <StudyAtmosphereSwitcher />
        </div>
      )}

      {!theater && (
        <div className="w-full lg:col-span-3 lg:row-start-1">
          <FocusStatsStrip
            streak={streak}
            todayMinutes={todayMinutes + Math.round(elapsed / 60)}
            goalMinutes={dailyGoalMinutes}
            level={level}
            xpInLevel={xpInLevel}
            xpForLevel={xpForLevel}
          />
        </div>
      )}

      {/* Theater mode exit (mobile-friendly) */}
      {theater && (
        <button
          onClick={() => setTheater(false)}
          className="study-glass fixed right-3 top-3 z-50 flex h-11 w-11 items-center justify-center rounded-full tap-effect"
          aria-label="Exit theater"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {!debriefShown && (
        <>
          <section className="study-glass flex w-full max-w-md items-center justify-between gap-3 rounded-xl px-3 py-2.5 lg:hidden" aria-label="Current session">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Target className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> Intention
              </div>
              <p className="mt-1 truncate text-xs font-semibold text-foreground">{isBreak ? "Restore your attention" : intent || "Deep work"}</p>
            </div>
            <div className="shrink-0 text-right">
              <div className="flex items-center justify-end gap-1.5 text-[11px] font-semibold text-foreground">
                <span className={cn("h-2 w-2 rounded-full", isRunning ? "bg-primary" : "bg-warning")} />
                {isBreak ? "On break" : isRunning ? "Focusing" : "Paused"}
              </div>
              <p className="mt-1 text-[10px] tabular-nums text-muted-foreground">Finishes {finishText ?? "—"}</p>
            </div>
          </section>

          <aside className="study-glass hidden w-full max-w-56 rounded-xl p-4 lg:col-start-1 lg:row-start-2 lg:flex lg:flex-col lg:gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Target className="h-3.5 w-3.5 text-primary" /> Current intention
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug text-foreground">{isBreak ? "Restore your attention" : intent || "Deep work"}</p>
            </div>
            <div className="border-t border-border/70 pt-3">
              <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                <span className={cn("h-2 w-2 rounded-full", isRunning ? "bg-primary" : "bg-warning")} />
                {isBreak ? "On a smart break" : isRunning ? "Focus in progress" : "Session paused"}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">One outcome. One block. Everything else can wait.</p>
            </div>
          </aside>

          <aside className="study-glass hidden w-full max-w-56 rounded-xl p-4 lg:col-start-3 lg:row-start-2 lg:block lg:justify-self-end">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Activity className="h-3.5 w-3.5 text-primary" /> Session signals
            </div>
            <dl className="mt-3 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-1.5 text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> Finish</dt>
                <dd className="font-semibold tabular-nums text-foreground">{finishText ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Completed</dt>
                <dd className="font-semibold tabular-nums text-foreground">{Math.round(progress * 100)}%</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Distractions</dt>
                <dd className="font-semibold tabular-nums text-foreground">{distractions}</dd>
              </div>
            </dl>
          </aside>
        </>
      )}

      <div className="study-glass flex max-w-full justify-center rounded-full p-2 lg:col-start-2 lg:row-start-2">
      <FocusRing
        size={theater ? 380 : 300}
        progress={progress}
        goalProgress={goalProgress}
        pulse={pulse}
        intent={isBreak ? "Break" : intent}
        timeText={formatTime(timeLeft)}
        finishText={finishText}
        distractions={distractions}
        variant={isBreak ? "break" : "focus"}
      >
        {isAlarm ? (
          <button
            onClick={() => stopAlarm()}
            className="h-14 w-14 rounded-full flex items-center justify-center bg-destructive text-destructive-foreground animate-pulse shadow-xl"
            aria-label="Stop alarm"
          >
            <VolumeX className="h-6 w-6" />
          </button>
        ) : !debriefShown ? (
          <button
            onClick={handlePauseResume}
            className={cn(
              "rounded-full flex items-center justify-center shadow-xl transition-all tap-effect active:scale-95",
              isRunning ? "h-12 w-12 bg-card border border-border text-foreground" : "h-14 w-14 bg-primary text-primary-foreground ring-4 ring-primary/20"
            )}
            aria-label={isRunning ? "Pause" : "Resume"}
          >
            {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-6 w-6 ml-0.5" />}
          </button>
        ) : null}
      </FocusRing>
      </div>

      {/* Secondary controls */}
      {!debriefShown && (
        <div className="flex items-center gap-1.5 lg:col-span-3 lg:row-start-3 lg:justify-center">
          <button
            onClick={handleReset}
            className="study-glass flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors tap-effect hover:border-primary/40 hover:text-foreground"
            aria-label="Reset"
            title="Reset (R)"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* Soundscape quick switch */}
          <Sheet>
            <SheetTrigger asChild>
              <button
                className="study-glass flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors tap-effect hover:border-primary/40"
                aria-label="Soundscape mixer"
              >
                <span className="text-base leading-none">
                  {SOUNDSCAPES.find((s) => s.id === sound.active)?.emoji}
                </span>
                <span className="hidden sm:inline">{SOUNDSCAPES.find((s) => s.id === sound.active)?.label}</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-2xl">
              <div className="space-y-4 pt-2">
                <div>
                  <div className="text-sm font-bold mb-2">Soundscape</div>
                  <div className="grid grid-cols-4 gap-2">
                    {SOUNDSCAPES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => sound.start(s.id)}
                        className={cn(
                          "min-h-14 rounded-xl border px-2 py-3 text-[11px] font-semibold transition-all tap-effect",
                          sound.active === s.id
                            ? "bg-primary/10 border-primary"
                            : "bg-card border-border text-muted-foreground hover:border-primary/40"
                        )}
                      >
                        <div className="text-xl">{s.emoji}</div>
                        <div className="mt-0.5">{s.label}</div>
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2 italic">
                    {SOUNDSCAPES.find((s) => s.id === sound.active)?.description}
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold">Volume</span>
                    <span className="text-xs text-muted-foreground">{Math.round(sound.volume * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-muted-foreground" />
                    <Slider
                      value={[sound.volume * 100]}
                      onValueChange={([v]) => sound.setVolume(v / 100)}
                      max={100}
                      step={5}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    Binaural beats need headphones to work properly.
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <button
            onClick={() => setTheater((t) => !t)}
            className="study-glass flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors tap-effect hover:border-primary/40 hover:text-foreground"
            aria-label="Theater mode"
            title="Theater (F)"
          >
            {theater ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      )}

      {debriefShown && (
        <div className="w-full lg:col-span-3">
          <SessionDebrief
            elapsedSeconds={elapsed}
            plannedSeconds={total}
            distractions={distractions}
            intent={intent}
            onContinue={handleDebriefContinue}
            onBreak={handleDebriefBreak}
            onEnd={handleDebriefEnd}
          />
        </div>
      )}

      {/* Smart break card during break */}
      {isBreak && !debriefShown && (
        <div className="w-full lg:col-span-3">
          <SmartBreakCard intent={intent} />
        </div>
      )}

      {!debriefShown && isRunning && !isBreak && distractions === 0 && (
        <p className="hidden sm:block text-xs text-muted-foreground italic max-w-[260px] text-center animate-fade-in lg:col-span-3 lg:max-w-none">
          🌱 Deep work is being deposited.
        </p>
      )}

      {/* Mid-session quick chat */}
      {userId && isRunning && !isBreak && !debriefShown && !theater && (
        <FloatingAIChat
          anchor="focus-active"
          taskContext={{ intent, elapsedSeconds: elapsed, plannedMinutes: Math.round(total / 60) }}
        />
      )}
    </div>
  );
}