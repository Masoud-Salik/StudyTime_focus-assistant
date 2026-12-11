import { useStudyAtmosphere } from "@/hooks/useStudyAtmosphere";

export function CalmStudyBackground({ mode }: { mode: "focus" | "blueprint" }) {
  const { atmosphere } = useStudyAtmosphere();

  return (
    <div
      className="calm-study-background"
      aria-hidden="true"
      data-study-background={mode}
      data-atmosphere={atmosphere.id}
    >
      <img
        key={atmosphere.id}
        src={atmosphere.image}
        alt=""
        width={1920}
        height={1280}
        decoding="async"
        className="calm-study-image"
        style={{ objectPosition: atmosphere.position }}
      />
      <div className="calm-study-warmth" />
      <div className="calm-study-scrim" />
    </div>
  );
}
