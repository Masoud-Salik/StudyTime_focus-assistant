import { useState } from "react";
import { Check, ChevronDown, Images } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useStudyAtmosphere } from "@/hooks/useStudyAtmosphere";
import { STUDY_ATMOSPHERES } from "./studyAtmospheres";

export function StudyAtmosphereSwitcher() {
  const { atmosphere, atmosphereId, setAtmosphere } = useStudyAtmosphere();
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const trigger = (
    <button
      type="button"
      className="study-glass flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 tap-effect"
      aria-label={`Study atmosphere: ${atmosphere.label}`}
      title="Change study atmosphere"
    >
      <Images className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="hidden min-[360px]:inline xl:hidden">Mood</span>
      <span className="hidden max-w-32 truncate xl:inline">{atmosphere.label}</span>
      <ChevronDown className="hidden h-3 w-3 text-muted-foreground xl:block" aria-hidden="true" />
    </button>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent
          side="bottom"
          className="study-glass max-h-[85dvh] overflow-y-auto rounded-t-3xl border-x-0 border-b-0 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] [&>button]:right-3 [&>button]:top-3 [&>button]:flex [&>button]:h-11 [&>button]:w-11 [&>button]:items-center [&>button]:justify-center"
        >
          <SheetHeader className="pr-12 text-left">
            <SheetTitle>Choose your study mood</SheetTitle>
            <SheetDescription className="text-xs">
              A quieter space for your attention. Your choice is saved on this device.
            </SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Background scene">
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
                    setOpen(false);
                  }}
                  className={cn(
                    "relative min-w-0 overflow-hidden rounded-xl border p-1.5 text-left transition-colors tap-effect",
                    selected
                      ? "border-primary bg-primary/10"
                      : "border-border/70 bg-background/60 hover:border-primary/40",
                  )}
                  title={`Photo by ${preset.photographer} on Pexels`}
                >
                  <div className="relative">
                    <img
                      src={preset.image}
                      alt=""
                      width={320}
                      height={180}
                      className="h-20 w-full rounded-lg bg-muted object-cover"
                      style={{ objectPosition: preset.position }}
                    />
                    {selected && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <span className="mt-2 block px-1 text-xs font-semibold leading-tight text-foreground">
                    {preset.label}
                  </span>
                  <span className="mt-1 block px-1 pb-1 text-[11px] leading-snug text-muted-foreground">
                    {preset.description}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-center text-[10px] text-muted-foreground">
            Curated photography from Pexels
          </p>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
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
