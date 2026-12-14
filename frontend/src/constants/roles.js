export const ROLES = {
  ADMIN: 'admin',
  FACULTY: 'faculty',
  STUDENT: 'student',
};

export const getRoleLabel = (role) => {
  const labels = {
    admin: 'System Administrator',
    faculty: 'Faculty Evaluator',
    student: 'Student Candidate',
  };
  return labels[role] || 'Guest User';
};
