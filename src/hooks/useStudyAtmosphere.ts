import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_STUDY_ATMOSPHERE,
  STUDY_ATMOSPHERES,
  isStudyAtmosphereId,
  type StudyAtmosphereId,
} from "@/components/study-coach/studyAtmospheres";

const STORAGE_KEY = "studytime.study-atmosphere";
const CHANGE_EVENT = "studytime:atmosphere-change";

function readStoredAtmosphere(): StudyAtmosphereId {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isStudyAtmosphereId(stored) ? stored : DEFAULT_STUDY_ATMOSPHERE;
  } catch {
    return DEFAULT_STUDY_ATMOSPHERE;
  }
}

export function useStudyAtmosphere() {
  const [atmosphereId, setAtmosphereId] = useState<StudyAtmosphereId>(readStoredAtmosphere);

  useEffect(() => {
    const syncAtmosphere = () => setAtmosphereId(readStoredAtmosphere());
    window.addEventListener(CHANGE_EVENT, syncAtmosphere);
    window.addEventListener("storage", syncAtmosphere);
    return () => {
      window.removeEventListener(CHANGE_EVENT, syncAtmosphere);
      window.removeEventListener("storage", syncAtmosphere);
    };
  }, []);

  const setAtmosphere = useCallback((next: StudyAtmosphereId) => {
    setAtmosphereId(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The visual preference still works for this visit when storage is unavailable.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const atmosphere = useMemo(
    () => STUDY_ATMOSPHERES.find((item) => item.id === atmosphereId) ?? STUDY_ATMOSPHERES[0],
    [atmosphereId],
  );

  return { atmosphere, atmosphereId, setAtmosphere };
}
