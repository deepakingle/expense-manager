const categoryColors = {
  FOOD: "bg-orange-100 text-orange-700",
  TRANSPORT: "bg-blue-100 text-blue-700",
  UTILITIES: "bg-yellow-100 text-yellow-700",
  HEALTH: "bg-green-100 text-green-700",
  ENTERTAINMENT: "bg-purple-100 text-purple-700",
  SHOPPING: "bg-pink-100 text-pink-700",
  EDUCATION: "bg-indigo-100 text-indigo-700",
  RENT: "bg-red-100 text-red-700",
  EMI: "bg-cyan-100 text-cyan-700",
  OTHER: "bg-gray-100 text-gray-700",
};

const roleColors = {
  ADMIN: "bg-primary-100 text-primary-700",
  USER: "bg-gray-100 text-gray-700",
};

const tradeColors = {
  PROFIT: "bg-green-100 text-green-700",
  LOSS: "bg-red-100 text-red-700",
};

export default function Badge({ type = "category", value, className = "" }) {
  let colorClass = "bg-gray-100 text-gray-700";

  if (type === "category") colorClass = categoryColors[value] || "bg-gray-100 text-gray-700";
  else if (type === "role") colorClass = roleColors[value] || "bg-gray-100 text-gray-700";
  else if (type === "trade") colorClass = tradeColors[value] || "bg-gray-100 text-gray-700";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass} ${className}`}>
      {value}
    </span>
  );
}
