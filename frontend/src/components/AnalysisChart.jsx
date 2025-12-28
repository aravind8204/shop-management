import { useState, useMemo } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { groupBills } from "../utils/analysisUtils";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

const AnalysisChart = ({ bills }) => {
  const [view, setView] = useState("day");
  const [selectedDate, setSelectedDate] = useState(new Date());

  /** ⚡ Memoized data (very important for performance) */
  const chartData = useMemo(
    () => groupBills(bills, view, selectedDate),
    [bills, view, selectedDate]
  );

  const isDayEmpty = view === "day" && (!chartData || chartData.length === 0);
  const isWeekEmpty = view === "week" && (!chartData || chartData.length === 0);
  const isMonthEmpty = view === "month" && (!chartData || chartData.length === 0);



  const data = {
    labels: chartData.map(d => d.date),
    datasets: [
      {
        label: "Revenue",
        data: chartData.map(d => d.revenue),
        backgroundColor: "rgba(59,130,246,0.8)",
        borderRadius: 6,
        barThickness: 22,
      },
      {
        label: "Profit",
        data: chartData.map(d => d.profit),
        backgroundColor: "rgba(16,185,129,0.8)",
        borderRadius: 6,
        barThickness: 22,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false, // 🚀 disables lag
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#374151",
          font: { size: 12 },
        },
      },
      tooltip: {
        backgroundColor: "#111827",
        titleColor: "#E5E7EB",
        bodyColor: "#FFFFFF",
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#6B7280" },
      },
      y: {
        grid: { color: "#E5E7EB" },
        ticks: { color: "#6B7280" },
      },
    },
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">
            Revenue & Profit Analysis
          </h3>
          <p className="text-sm text-gray-500">
            View performance by day, week, or month
          </p>
        </div>

        <div className="flex items-center gap-3">
          {["day", "week", "month"].map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-4 py-1.5 text-sm rounded-full transition
                ${
                  view === v
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              {v.toUpperCase()}
            </button>
          ))}

          <DatePicker
            selected={selectedDate}
            onChange={date => setSelectedDate(date)}
            className="border rounded-lg px-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {/* CHART */}
      <div className="h-85 flex items-center justify-center">
        {isDayEmpty && (
          <div className="text-center">
            <p className="text-gray-400 text-sm">No bills on this date</p>
          </div>
        )}

        {isWeekEmpty && (
          <div className="text-center">
            <p className="text-gray-400 text-sm">No bills this week</p>
          </div>
        )}

        {isMonthEmpty && (
          <div className="text-center">
            <p className="text-gray-400 text-sm">No bills this month</p>
          </div>
        )}

        {!isDayEmpty && !isWeekEmpty && !isMonthEmpty && (
          <Bar data={data} options={options} />
        )}
      </div>
    </div>
  );
};

export default AnalysisChart;
