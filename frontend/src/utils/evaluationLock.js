export const canEditEvaluation = (evaluation) => {
  if (!evaluation) return false;
  return !evaluation.isLocked && evaluation.status !== 'finalized';
};
