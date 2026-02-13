export async function canUseAI(userData:any, type:"summary"|"rewrite") {
  const tier = userData.tier;

  const limits:any = {
    trial: { daily: 2, monthly: 56 },
    standard: { daily: 5, monthly: 300 },
    business: { daily: 10, monthly: 600 }
  };

  const dailyUsed =
    type === "summary"
      ? userData.dailyUsage?.summaries || 0
      : userData.dailyUsage?.rewrites || 0;

  const monthlyUsed = userData.monthlyUsage?.totalActions || 0;

  return (
    dailyUsed < limits[tier].daily &&
    monthlyUsed < limits[tier].monthly
  );
}
