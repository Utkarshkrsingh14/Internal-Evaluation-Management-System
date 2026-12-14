export const formatAuditEntry = ({ action, actor, timestamp } = {}) => {
  const parsedTimestamp = timestamp ? new Date(timestamp) : null;
  const time =
    parsedTimestamp && !Number.isNaN(parsedTimestamp.getTime())
      ? parsedTimestamp.toLocaleString()
      : 'Unknown time';

  return `[${time}] ${actor || 'System'} performed ${action || 'action'}`;
};
