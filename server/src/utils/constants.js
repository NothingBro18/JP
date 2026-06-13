const ROLES = Object.freeze({
  ADMIN: 'admin',
  STUDENT: 'student',
  COMPANY: 'company',
});

const APPLICATION_STATUS = Object.freeze({
  APPLIED: 'Applied',
  SHORTLISTED: 'Shortlisted',
  SELECTED: 'Selected',
  REJECTED: 'Rejected',
  PLACED: 'Placed',
});

const JOB_STATUS = Object.freeze({
  OPEN: 'Open',
  CLOSED: 'Closed',
  FILLED: 'Filled',
});

module.exports = { ROLES, APPLICATION_STATUS, JOB_STATUS };
