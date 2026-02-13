import { getDocByPath, setDocByPath, incrementField } from "./firestore";

const today = () => new Date().toISOString().slice(0,10);

export const getDailyUsage = async (teamId: string) => {
  return getDocByPath(["dailyUsage", today(), teamId]);
};

export const initDailyUsage = async (teamId: string) => {
  await setDocByPath(["dailyUsage", today(), teamId], {
    summariesUsed: 0,
    hashtagsUsed: 0,
    translationsUsed: 0,
    lastUpdated: new Date()
  });
};

export const incrementUsage = async (teamId: string, field: string) => {
  await incrementField(["dailyUsage", today(), teamId], field);
};