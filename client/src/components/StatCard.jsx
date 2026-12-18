const StatCard = ({ label, value, icon: Icon, iconBg, iconColor }) => {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <div
          className="stat-icon"
          style={{ backgroundColor: iconBg || '#eff6ff', color: iconColor || '#2563eb' }}
        >
          <Icon size={18} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
    </div>
  );
};

export default StatCard;
