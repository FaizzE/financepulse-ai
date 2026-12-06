"use client";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Filler,
  Tooltip,
  Legend,
  type Plugin,
  type ScriptableContext,
} from "chart.js";
import { useEffect, useState } from "react";
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Filler,
  Tooltip,
  Legend,
);
interface Expense {
  date: string;
  amount: number;
  category: string;
}
const money = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });
export default function BarChart({ records }: { records: Expense[] }) {
  const [mode, setMode] = useState<"bars" | "trend">("bars");
  const [reduce, setReduce] = useState(
    () =>
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const groups = new Map<string, { cents: number; categories: string[] }>();
  for (const record of records) {
    const key = new Date(record.date).toISOString().slice(0, 10);
    const item = groups.get(key) || { cents: 0, categories: [] };
    item.cents += Math.round(record.amount * 100);
    if (!item.categories.includes(record.category))
      item.categories.push(record.category);
    groups.set(key, item);
  }
  const days = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  const values = days.map(([, day]) => day.cents / 100);
  const peak = Math.max(0, ...values);
  const peakIndex = values.indexOf(peak);
  const total = days.reduce((sum, [, day]) => sum + day.cents, 0) / 100;
  const labels = days.map(([date]) =>
    new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }),
  );
  const peakLabel: Plugin<"bar"> = {
    id: "recordedPeakLabel",
    afterDatasetsDraw(chart) {
      if (peakIndex < 0 || peak <= 0) return;
      const bar = chart.getDatasetMeta(0).data[peakIndex];
      if (!bar) return;
      const { ctx, chartArea } = chart;
      const label = money(peak);
      ctx.save();
      ctx.font = "500 12px sans-serif";
      const width = ctx.measureText(label).width + 20;
      const x = Math.min(
        chartArea.right - width,
        Math.max(chartArea.left, bar.x - width / 2),
      );
      const y = Math.max(0, bar.y - 35);
      ctx.fillStyle = "#173e32";
      ctx.beginPath();
      ctx.roundRect(x, y, width, 25, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bar.x - 4, y + 24);
      ctx.lineTo(bar.x, y + 29);
      ctx.lineTo(bar.x + 4, y + 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + width / 2, y + 13);
      ctx.restore();
    },
  };
  const data = {
    labels,
    datasets: [
      {
        label: "Daily spending",
        data: values,
        backgroundColor: (context: ScriptableContext<"bar">) => {
          const area = context.chart.chartArea;
          if (context.dataIndex !== peakIndex || !area)
            return context.dataIndex === peakIndex ? "#205c45" : "#adc59b";
          const gradient = context.chart.ctx.createLinearGradient(
            0,
            area.top,
            0,
            area.bottom,
          );
          gradient.addColorStop(0, "#205c45");
          gradient.addColorStop(1, "#bad2ad");
          return gradient;
        },
        hoverBackgroundColor: "#164632",
        borderRadius: { topLeft: 12, topRight: 12 },
        borderSkipped: "bottom" as const,
        maxBarThickness: 66,
        categoryPercentage: 0.78,
        barPercentage: 0.82,
      },
    ],
  };
  const lineData = {
    labels,
    datasets: [
      {
        label: "Daily spending",
        data: values,
        borderColor: "#205c45",
        backgroundColor: "#205c450c",
        pointBackgroundColor: "#fff",
        pointBorderColor: "#205c45",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.2,
        fill: true,
      },
    ],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: reduce
      ? (false as const)
      : {
          duration: 460,
          easing: "easeOutQuart" as const,
          delay: (context: {
            type: string;
            mode?: string;
            dataIndex?: number;
          }) =>
            mode === "bars" &&
            context.type === "data" &&
            context.mode === "default"
              ? Math.min((context.dataIndex ?? 0) * 30, 150)
              : 0,
        },
    layout: { padding: { top: 33, right: 3 } },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#173e32",
        titleColor: "#fff",
        bodyColor: "#edf4ed",
        displayColors: false,
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: { dataIndex: number }) => [
            money(values[context.dataIndex]),
            days[context.dataIndex][1].categories.join(", "),
          ],
        },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: {
          maxTicksLimit: 7,
          maxRotation: 0,
          color: "#66766a",
          font: { size: 12 },
        },
      },
      y: {
        beginAtZero: true,
        grace: "12%",
        border: { display: false },
        grid: { color: "#e4ebe1", drawTicks: false },
        ticks: {
          padding: 10,
          maxTicksLimit: 5,
          color: "#66766a",
          font: { size: 12 },
          callback: (value: string | number) => "$" + value,
        },
      },
    },
  };
  return (
    <>
      <div className="expense-chart-toolbar">
        <div className="expense-chart-total">
          <strong>{money(total)}</strong>
          <span>Recorded spending</span>
        </div>
        <div
          className="expense-chart-switch"
          role="group"
          aria-label="Chart style"
        >
          <button
            aria-pressed={mode === "bars"}
            onClick={() => setMode("bars")}
          >
            Bars
          </button>
          <button
            aria-pressed={mode === "trend"}
            onClick={() => setMode("trend")}
          >
            Trend
          </button>
        </div>
      </div>
      <div className="expense-chart-canvas">
        {mode === "bars" ? (
          <Bar
            data={data}
            options={options}
            plugins={[peakLabel]}
            role="img"
            aria-label="Daily spending in US dollars. The highest recorded day is highlighted. Same figures available in chart data below."
          />
        ) : (
          <Line
            data={lineData}
            options={options}
            role="img"
            aria-label="Trend across recorded expense dates in US dollars. Missing dates are not represented."
          />
        )}
      </div>
      <div className="expense-chart-footer">
        <span className="expense-chart-legend">
          <i />
          {mode === "bars"
            ? "Highest recorded day"
            : "Totals on recorded dates"}
        </span>
        <details className="expense-chart-data">
          <summary>View chart data</summary>
          <div>
            <table>
              <caption className="sr-only">Daily expense totals</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Categories</th>
                  <th scope="col">Amount</th>
                </tr>
              </thead>
              <tbody>
                {days.map(([date, day]) => (
                  <tr key={date}>
                    <td>{date}</td>
                    <td>{day.categories.join(", ")}</td>
                    <td>{money(day.cents / 100)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </>
  );
}
