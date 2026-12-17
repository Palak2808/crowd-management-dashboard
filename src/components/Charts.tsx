import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import type { SeriesPoint } from '../types';
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ArcElement
);
function pointLabel(p: SeriesPoint, i: number) {
  return (
    p.hour ||
    p.time ||
    (p.timestamp
      ? new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : `${i + 8}:00`)
  );
}
function count(p: SeriesPoint, keys: string[]) {
  for (const key of keys) if (typeof p[key] === 'number') return p[key] as number;
  return 0;
}
export function OccupancyChart({ points }: { points: SeriesPoint[] }) {
  const data = {
    labels: points.map(pointLabel),
    datasets: [
      {
        label: 'Occupancy',
        data: points.map((p) =>
          count(p, ['occupancy', 'count', 'averageOccupancy', 'avgOccupancy'])
        ),
        borderColor: '#80b6b2',
        backgroundColor: 'rgba(127,185,180,.12)',
        fill: true,
        tension: 0.32,
        pointRadius: 0,
        borderWidth: 2,
      },
    ],
  };
  return (
    <Line
      data={data}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: '#f0f2f2' }, title: { display: true, text: 'Time' } },
          y: {
            beginAtZero: false,
            grid: { color: '#f0f2f2' },
            title: { display: true, text: 'Count' },
          },
        },
      }}
    />
  );
}
export function DemographicChart({ points }: { points: SeriesPoint[] }) {
  const data = {
    labels: points.map(pointLabel),
    datasets: [
      {
        label: 'Male',
        data: points.map((p) => count(p, ['male', 'maleCount', 'males'])),
        borderColor: '#80b6b2',
        backgroundColor: 'rgba(127,185,180,.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 0,
      },
      {
        label: 'Female',
        data: points.map((p) => count(p, ['female', 'femaleCount', 'females'])),
        borderColor: '#b2ded9',
        backgroundColor: 'rgba(178,222,217,.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 0,
      },
    ],
  };
  return (
    <Line
      data={data}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'top', align: 'end' } },
        scales: {
          x: { grid: { color: '#f0f2f2' }, title: { display: true, text: 'Time' } },
          y: {
            beginAtZero: true,
            grid: { color: '#f0f2f2' },
            title: { display: true, text: 'Count' },
          },
        },
      }}
    />
  );
}
export function GenderDonut({ male, female }: { male: number; female: number }) {
  const total = male + female;
  const data = {
    labels: ['Male', 'Female'],
    datasets: [
      {
        data: total ? [male, female] : [0, 0],
        backgroundColor: ['#80b6b2', '#b2ded9'],
        borderWidth: 0,
        spacing: 3,
        borderRadius: 8,
      },
    ],
  };
  return (
    <div className="relative mx-auto h-[220px] max-w-[240px]">
      <Doughnut data={data} options={{ cutout: '72%', plugins: { legend: { display: false } } }} />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center text-sm text-gray-500">
        Total Crowd<strong className="text-xl text-black">{total ? '100%' : '—'}</strong>
      </div>
    </div>
  );
}
