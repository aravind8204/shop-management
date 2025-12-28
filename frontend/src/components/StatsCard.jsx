const StatsCard = ({ label, value, icon: Icon, color = "text-gray-900", subtext }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between mb-2">
        <span className="text-sm text-gray-600">{label}</span>
        {Icon && <Icon className={color} size={20} />}
      </div>
      <div className={`text-3xl font-bold ${color}`}>{value}</div>
      {subtext && <div className="text-xs text-gray-500">{subtext}</div>}
    </div>
  );
};

export default StatsCard;
