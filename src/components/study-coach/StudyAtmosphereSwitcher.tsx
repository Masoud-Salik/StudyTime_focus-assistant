import { Check, ChevronDown, Images } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useStudyAtmosphere } from "@/hooks/useStudyAtmosphere";
import { STUDY_ATMOSPHERES } from "./studyAtmospheres";

export function StudyAtmosphereSwitcher() {
  const { atmosphere, atmosphereId, setAtmosphere } = useStudyAtmosphere();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="study-glass flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 lg:px-3"
          aria-label={`Study atmosphere: ${atmosphere.label}`}
          title="Change study atmosphere"
        >
          <Images className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="hidden max-w-32 truncate xl:inline">{atmosphere.label}</span>
          <ChevronDown className="hidden h-3 w-3 text-muted-foreground xl:block" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="study-glass w-[min(22rem,calc(100vw-1.5rem))] rounded-xl p-2.5">
        <div className="px-2 pb-2 pt-1">
          <p className="text-sm font-semibold text-foreground">Study atmosphere</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Choose a space that helps you settle in.</p>
        </div>
        <div className="space-y-1" role="radiogroup" aria-label="Background scene">
          {STUDY_ATMOSPHERES.map((preset) => {
            const selected = preset.id === atmosphereId;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setAtmosphere(preset.id);
                  navigator.vibrate?.(10);
                }}
                className={cn(
                  "flex min-h-16 w-full items-center gap-3 rounded-lg border p-1.5 text-left transition-colors",
                  selected
                    ? "border-primary/50 bg-primary/10"
                    : "border-transparent hover:border-border hover:bg-background/60",
                )}
                title={`Photo by ${preset.photographer} on Pexels`}
              >
                <img
                  src={preset.image}
                  alt=""
                  width={72}
                  height={52}
                  className="h-[52px] w-[72px] shrink-0 rounded-md bg-muted object-cover"
                  style={{ objectPosition: preset.position }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-foreground">{preset.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">{preset.description}</span>
                </span>
                {selected && <Check className="mr-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <p className="px-2 pb-1 pt-2 text-[10px] text-muted-foreground">
          Curated photography from Pexels · saved on this device
        </p>
      </PopoverContent>
    </Popover>
  );
}
