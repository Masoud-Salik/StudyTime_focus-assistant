import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Music, Play, Pause, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGlobalMusic } from "@/contexts/GlobalMusicContext";

export function BackgroundMusicPlayer({ compact = true }: { compact?: boolean }) {
  const { playing, volume, toggle, setVolume } = useGlobalMusic();

  if (compact) {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={toggle}
        aria-label={playing ? "Pause study music" : "Play study music"}
        title={playing ? "Pause study music" : "Play study music"}
        className={cn(
          "study-glass h-11 w-11 gap-1 rounded-full p-0 text-foreground transition-colors tap-effect",
          playing && "border-primary/40 bg-primary/10 text-primary"
        )}
      >
        <Music className="h-4 w-4" aria-hidden="true" />
        {playing ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card">
      <Button
        variant={playing ? "default" : "outline"}
        size="icon"
        className="h-9 w-9 shrink-0"
        onClick={toggle}
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">Study Music</p>
        <p className="text-[10px] text-muted-foreground">Persian Ambient • 528 Hz</p>
      </div>
      <div className="flex items-center gap-2 w-24">
        <Volume2 className="h-3 w-3 text-muted-foreground shrink-0" />
        <Slider
          value={[volume * 100]}
          onValueChange={([v]) => setVolume(v / 100)}
          max={100}
          step={5}
          className="w-full"
        />
      </div>
    </div>
  );
}
