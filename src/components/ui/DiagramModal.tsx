import { useState } from 'react';
import {
  Chart,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  BarElement,
  LinearScale,
  CategoryScale
} from 'chart.js';
import { Bar, Radar } from 'react-chartjs-2';
import type {
  AverageBySkillByTrimesterInterface,
  StudentAverageByTrimesterInterface
} from '../../utils/calculations/average.function';

Chart.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  BarElement,
  LinearScale,
  CategoryScale
);
const colors = ['#076a87', '#e7612e', '#6855b5'];

export default function ResultCharts({
  skills,
  marks
}: {
  skills: AverageBySkillByTrimesterInterface[];
  marks: StudentAverageByTrimesterInterface[];
}) {
  const [bars, setBars] = useState(false);
  const terms = marks.filter((m) => m.trimester !== 'ANNUAL');
  const datasets = skills
    .map(({ trimester, skills }, i) => ({
      label: trimester,
      data: skills.map((sk) => (Number.isFinite(sk.result) ? sk.result : null)),
      backgroundColor: colors[i] + '22',
      borderColor: colors[i],
      pointBackgroundColor: colors[i],
      borderWidth: 2
    }))
    .filter((d) => d.data.some((v) => v !== null));
  const showBars = bars || !datasets.length;
  const labels = skills[0]?.skills.map((s) => s.name) ?? [];
  const options = { responsive: true, maintainAspectRatio: false };
  return (
    <div className="min-w-0 w-full flex flex-col gap-3">
      <div role="group" aria-label="Diagramme" className="flex rounded-lg bg-gray-100 p-1">
        {['Compétences', 'Progression'].map((title, i) => (
          <button
            type="button"
            key={title}
            aria-pressed={showBars === !!i}
            onClick={() => setBars(!!i)}
            disabled={!i && !datasets.length}
            className={
              'flex-1 rounded-md py-2 text-sm font-bold disabled:opacity-40 ' +
              (showBars === !!i ? 'bg-white text-[#076a87] shadow-sm' : 'text-gray-700')
            }
          >
            {title}
          </button>
        ))}
      </div>
      <div className="relative w-full h-72">
        {showBars ? (
          terms.length ? (
            <Bar
              aria-label="Moyennes trimestrielles sur 20"
              data={{
                labels: terms.map((t) => t.trimester),
                datasets: [
                  {
                    label: 'Moyenne sur 20',
                    data: terms.map((t) => Number(t.average.toFixed(2))),
                    backgroundColor: terms.map(
                      (t) => colors[skills.findIndex((s) => s.trimester === t.trimester)]
                    ),
                    borderRadius: 6,
                    maxBarThickness: 60
                  }
                ]
              }}
              options={{
                ...options,
                plugins: { legend: { display: false } },
                scales: {
                  y: { min: 0, max: 20, ticks: { stepSize: 5 } },
                  x: { grid: { display: false } }
                }
              }}
            />
          ) : (
            <p>Aucune note disponible.</p>
          )
        ) : (
          <Radar
            aria-label="Compétences par trimestre sur 4"
            data={{ labels, datasets }}
            options={{
              ...options,
              scales: {
                r: {
                  min: 0,
                  max: 4,
                  ticks: { stepSize: 1 },
                  pointLabels: {
                    callback: (name) => String(name).match(/.{1,13}/g) ?? '',
                    color: '#21364b'
                  }
                }
              },
              plugins: { legend: { labels: { boxWidth: 12 } } }
            }}
          />
        )}
      </div>
    </div>
  );
}
