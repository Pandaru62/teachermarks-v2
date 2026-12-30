import { useState } from 'react';
import {
  Chart,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  LinearScale,
  CategoryScale
} from 'chart.js';
import { Line, Radar } from 'react-chartjs-2';
import type { AverageBySkillByTrimesterInterface } from '../../utils/calculations/average.function';
import type { StudentTestByStudentInterface } from '../../interfaces/student-test.interface';
import { skillProgression } from '../../utils/calculations/skill-progression';

Chart.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  LinearScale,
  CategoryScale
);
const colors = ['#076a87', '#e7612e', '#6855b5'];

export default function ResultCharts({
  skills,
  tests
}: {
  skills: AverageBySkillByTrimesterInterface[];
  tests: StudentTestByStudentInterface[];
}) {
  const [showHistory, setProgression] = useState(false);
  const history = skillProgression(tests);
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

  if (!datasets.length && !history.lines.length) return <p>Aucune compétence évaluée.</p>;
  const progression = showHistory || !datasets.length;
  const labels = skills[0]?.skills.map((s) => s.name) ?? [];
  const options = { responsive: true, maintainAspectRatio: false };
  return (
    <div className="min-w-0 w-full flex flex-col gap-3">
      <div role="group" aria-label="Diagramme" className="flex rounded-lg bg-gray-100 p-1">
        {['Compétences', 'Progression'].map((title, i) => (
          <button
            type="button"
            key={title}
            aria-pressed={progression === !!i}
            onClick={() => setProgression(!!i)}
            disabled={!i && !datasets.length}
            className={
              'flex-1 rounded-md py-2 text-sm font-bold disabled:opacity-40 ' +
              (progression === !!i ? 'bg-white text-[#076a87] shadow-sm' : 'text-gray-700')
            }
          >
            {title}
          </button>
        ))}
      </div>
      <div className="relative w-full h-72">
        {progression ? (
          history.lines.length ? (
            <Line
              aria-label="Évolution des compétences par évaluation sur 4"
              data={{
                labels: history.tests.map(test => new Date(test.date).toLocaleDateString('fr-FR', {
                  day: '2-digit', month: '2-digit'
                })),
                datasets: history.lines.map((line, i) => {
                  const color = colors[i] ?? `hsl(${(i * 137.5) % 360}, 72%, 36%)`;
                  return {
                    ...line,
                    borderColor: color,
                    backgroundColor: color,
                    borderWidth: 2,
                    pointRadius: 3,
                    spanGaps: true
                  };
                })
              }}
              options={{
                ...options,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: { labels: { boxWidth: 12 } },
                  tooltip: {
                    callbacks: {
                      title: ([item]) => {
                        const test = history.tests[item.dataIndex];
                        return item.label + ' · ' + test.name;
                      },
                      label: item => item.dataset.label + ' · ' + item.formattedValue + '/4'
                    }
                  }
                },
                scales: {
                  y: { min: 0, max: 4, ticks: { stepSize: 1 } },
                  x: { offset: true, grid: { display: false }, ticks: { maxTicksLimit: 7 } }
                }
              }}
            />
          ) : (
            <p>Aucune compétence évaluée.</p>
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
