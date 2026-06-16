const StatusBadge = ({ status }) => (
  <span className={`badge badge-${status}`}>
    <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
    {status}
  </span>
);

export default StatusBadge;
