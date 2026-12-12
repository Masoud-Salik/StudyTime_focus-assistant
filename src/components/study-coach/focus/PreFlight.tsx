import { useEffect, useState } from "react";
import {
  AudioLines,
  BatteryLow,
  BatteryMedium,
  CloudRain,
  Flame,
  Sparkles,
  Target,
  VolumeX,
  Waves,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SOUNDSCAPES, SoundscapeId } from "@/hooks/useSoundscape";
import { suggestDuration, Suggestion } from "@/utils/adaptiveDuration";

export type Energy = "low" | "mid" | "high";

interface Props {
  userId: string | null;
  defaultMinutes: number;
  defaultSoundscape: SoundscapeId;
  onLaunch: (config: { intent: string; energy: Energy; minutes: number; soundscape: SoundscapeId; breathing: boolean }) => void;
}

const ENERGIES = [
  { id: "low" as const, icon: BatteryLow, label: "Low" },
  { id: "mid" as const, icon: BatteryMedium, label: "Steady" },
  { id: "high" as const, icon: Flame, label: "Peak" },
];

const SOUND_ICONS = {
  silence: VolumeX,
  brown: Waves,
  rain: CloudRain,
  binaural: AudioLines,
} satisfies Record<SoundscapeId, typeof VolumeX>;

const DURATIONS = [20, 25, 45, 60, 90];

export function PreFlight({ userId, defaultMinutes, defaultSoundscape, onLaunch }: Props) {
  const [intent, setIntent] = useState<string>(() => localStorage.getItem("focus.lastIntent") || "");
  const [energy, setEnergy] = useState<Energy>("mid");
  const [minutes, setMinutes] = useState<number>(defaultMinutes);
  const [soundscape, setSoundscape] = useState<SoundscapeId>(defaultSoundscape);
  const [breathing, setBreathing] = useState<boolean>(true);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);

  useEffect(() => {
    let cancelled = false;
    suggestDuration(userId, energy).then((s) => { if (!cancelled) setSuggestion(s); });
    return () => { cancelled = true; };
  }, [userId, energy]);

  const launch = () => {
    localStorage.setItem("focus.lastIntent", intent.trim());
    navigator.vibrate?.(10);
    onLaunch({ intent: intent.trim() || "Deep work", energy, minutes, soundscape, breathing });
  };

  return (
    <div className="mx-auto w-full max-w-md animate-fade-in space-y-3 px-1 lg:grid lg:max-w-6xl lg:grid-cols-12 lg:items-stretch lg:gap-5 lg:space-y-0 lg:px-0">
      <section className="study-glass space-y-3 rounded-xl p-3 lg:col-span-4 lg:flex lg:flex-col lg:justify-between lg:p-5">
        <div className="space-y-2">
          <label htmlFor="focus-intent" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Target className="h-3.5 w-3.5" /> Session intention
          </label>
          <input
            id="focus-intent"
            value={intent}
            onChange={(e) => setIntent(e.target.value.slice(0, 80))}
            placeholder="What are you focusing on?"
            className="min-h-11 w-full rounded-lg border border-border bg-background/80 px-3 py-2.5 text-sm font-medium outline-none transition-colors placeholder:text-muted-foreground/80 focus:border-primary lg:min-h-12"
          />
          <p className="hidden text-xs leading-relaxed text-muted-foreground lg:block">
            One clear outcome gives your attention somewhere precise to land.
          </p>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Energy level</p>
          <div className="grid grid-cols-3 gap-1.5">
            {ENERGIES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { setEnergy(item.id); navigator.vibrate?.(10); }}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-all tap-effect",
                  energy === item.id
                    ? "border-primary bg-primary/10 text-foreground shadow-sm"
                    : "border-border bg-background/70 text-muted-foreground hover:border-primary/40",
                )}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="study-glass space-y-3 rounded-xl p-3 lg:col-span-4 lg:flex lg:flex-col lg:p-5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Focus duration</label>
          {suggestion && suggestion.minutes !== minutes && (
            <button
              type="button"
              onClick={() => { setMinutes(suggestion.minutes); navigator.vibrate?.(10); }}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/20 tap-effect"
              title={suggestion.reason}
            >
              <Sparkles className="h-3 w-3" /> {suggestion.minutes}m
            </button>
          )}
        </div>
        <div className="hidden flex-1 items-center justify-center py-3 lg:flex">
          <div className="text-center">
            <div className="font-mono text-6xl font-semibold tabular-nums tracking-tight text-foreground">{minutes}</div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">minutes</div>
          </div>
        </div>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 snap-x lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {DURATIONS.map((duration) => (
            <button
              key={duration}
              type="button"
              onClick={() => { setMinutes(duration); navigator.vibrate?.(10); }}
              className={cn(
                "min-h-11 shrink-0 snap-start rounded-lg border px-3 py-2 text-xs font-bold transition-all tap-effect lg:px-1",
                minutes === duration
                  ? "border-primary bg-primary text-primary-foreground shadow"
                  : "border-border/70 bg-background/70 text-muted-foreground hover:border-primary/40",
              )}
            >
              {duration}m
            </button>
          ))}
        </div>
      </section>

      <section className="study-glass space-y-3 rounded-xl p-3 lg:col-span-4 lg:flex lg:flex-col lg:p-5">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Soundscape</label>
          <p className="mt-1 hidden text-xs text-muted-foreground lg:block">A steady audio floor can soften sudden distractions.</p>
        </div>
        <div className="grid flex-1 grid-cols-4 gap-1.5 lg:grid-cols-2 lg:content-center">
          {SOUNDSCAPES.map((item) => {
            const Icon = SOUND_ICONS[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { setSoundscape(item.id); navigator.vibrate?.(10); }}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2 text-xs font-semibold transition-all tap-effect lg:min-h-[72px] lg:flex-row lg:gap-2",
                  soundscape === item.id
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-background/70 text-muted-foreground hover:border-primary/40",
                )}
                title={item.description}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="study-glass sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 flex items-center gap-2 rounded-2xl p-2 lg:static lg:col-span-12 lg:mx-auto lg:mt-1 lg:w-full lg:max-w-xl lg:p-0">
        <label className="study-glass flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={breathing}
            onChange={(e) => setBreathing(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          60s breath
        </label>
        <button
          type="button"
          onClick={launch}
          className="min-h-12 flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-lg tap-effect transition-all active:scale-[0.98]"
        >
          Begin Focus — {minutes}m
        </button>
      </div>
    </div>
  );
}
