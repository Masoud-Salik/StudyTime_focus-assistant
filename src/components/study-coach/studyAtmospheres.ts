import nordicDawn from "@/assets/atmosphere-nordic-dawn.jpg.asset.json";
import goldenTwilight from "@/assets/atmosphere-golden-twilight.jpg.asset.json";
import rainyLibrary from "@/assets/atmosphere-rainy-library.jpg.asset.json";
import deepNightStudio from "@/assets/atmosphere-deep-night-studio.jpg.asset.json";

export const STUDY_ATMOSPHERES = [
  {
    id: "nordic-dawn",
    label: "Nordic Dawn",
    description: "Warm timber and quiet morning light",
    image: nordicDawn.url,
    position: "center 54%",
    photographer: "Abdullah Öğük",
    source: "https://www.pexels.com/photo/cozy-wooden-cabin-with-sunlit-porch-in-forest-31493933/",
  },
  {
    id: "golden-twilight",
    label: "Golden Twilight",
    description: "A mountain lake beneath amber skies",
    image: goldenTwilight.url,
    position: "center 48%",
    photographer: "Sena",
    source: "https://www.pexels.com/photo/golden-sunset-over-serene-mountain-lake-28901394/",
  },
  {
    id: "rainy-library",
    label: "Rainy Library",
    description: "Soft lamps, old books, and sheltered calm",
    image: rainyLibrary.url,
    position: "center 46%",
    photographer: "Janko Ferlic",
    source: "https://www.pexels.com/photo/light-inside-library-590493/",
  },
  {
    id: "deep-night-studio",
    label: "Deep Night Studio",
    description: "A low-lit desk for late, quiet work",
    image: deepNightStudio.url,
    position: "center 52%",
    photographer: "Julien Bachelet",
    source: "https://www.pexels.com/photo/turned-on-black-desk-lamp-on-top-of-table-923311/",
  },
] as const;

export type StudyAtmosphereId = (typeof STUDY_ATMOSPHERES)[number]["id"];
export type StudyAtmosphere = (typeof STUDY_ATMOSPHERES)[number];

export const DEFAULT_STUDY_ATMOSPHERE: StudyAtmosphereId = "nordic-dawn";

export function isStudyAtmosphereId(value: string | null): value is StudyAtmosphereId {
  return STUDY_ATMOSPHERES.some((atmosphere) => atmosphere.id === value);
}
