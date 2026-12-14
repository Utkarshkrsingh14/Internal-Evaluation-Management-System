export const formatSubmissionStatus = (submittedAt, deadline) => {
  if (!submittedAt) return { status: 'Pending', isLate: false };

  const submittedDate = new Date(submittedAt);
  const deadlineDate = deadline ? new Date(deadline) : null;

  const isLate =
    Number.isNaN(submittedDate.getTime()) ||
    (deadlineDate && !Number.isNaN(deadlineDate.getTime())
      ? submittedDate > deadlineDate
      : false);

  return {
    status: isLate ? 'Submitted Late' : 'Submitted On Time',
    isLate,
  };
};
