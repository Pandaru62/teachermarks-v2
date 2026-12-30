import { Document, Page, Text, View, StyleSheet, Svg, Path } from '@react-pdf/renderer';
import { SkillLevelEnum, StudentTestByStudentInterface } from '../../interfaces/student-test.interface';
import StudentInterface from '../../interfaces/student.interface';
import { getAverageBySkillByTrimester, annualAverage, getRetainedBonuses, StudentAverageByTrimesterInterface } from '../../utils/calculations/average.function';
import ReportInterface from '../../interfaces/report.interface';

interface StudentReportPdfProps {
  tests: StudentTestByStudentInterface[];
  student: StudentInterface;
  reports: ReportInterface[];
  uniqueSkills: { id: number; name: string; abbr: string }[];
  averages: StudentAverageByTrimesterInterface[];
}

const TRIMESTERS = ['TR1', 'TR2', 'TR3'] as const;
const C = {
  navy: '#24516c', ink: '#243746', muted: '#64748b', line: '#dce3ea',
  pale: '#f3f6f9', blue: '#e2edf5', green: '#247b56', red: '#bb4538',
};

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
function valid(value: unknown, max: number): value is number {
  return finite(value) && value >= 0 && value <= max;
}
function format(value: number | undefined, digits = 2) {
  return value === undefined ? '—' : value.toFixed(digits).replace('.', ',');
}
export function getSkillColor(level: SkillLevelEnum): string {
  switch (level) {
    case SkillLevelEnum.LVL0: return '#000000';
    case SkillLevelEnum.LVL1: return '#F46030';
    case SkillLevelEnum.LVL2: return '#FAC215';
    case SkillLevelEnum.LVL3: return '#54C3B2';
    case SkillLevelEnum.LVL4: return '#558F72';
    default: return '#f0f9ff';
  }
}
function isAssessed(level: SkillLevelEnum | undefined) {
  return level === SkillLevelEnum.LVL0 || level === SkillLevelEnum.LVL1 ||
    level === SkillLevelEnum.LVL2 || level === SkillLevelEnum.LVL3 || level === SkillLevelEnum.LVL4;
}
function skillColor(value: number) {
  return value > 3.6 ? '#558F72' : value > 2.9 ? '#54C3B2' : value > 1.9 ? '#FAC215' : '#F46030';
}
const s = StyleSheet.create({
  page: { padding: 20, paddingBottom: 42, fontFamily: 'Helvetica', fontSize: 9, color: C.ink },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1.5, borderBottomColor: C.navy, paddingBottom: 5, marginBottom: 3 },
  muted: { color: C.muted, fontSize: 8 },
  student: { fontSize: 15, fontWeight: 'bold', flex: 1 },
  section: { fontSize: 10, fontWeight: 'bold', color: C.navy, marginTop: 8, marginBottom: 4 },
  overview: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  resultsColumn: { flex: 1, minWidth: 0 },
  skillsColumn: { flex: 2, minWidth: 0 },
  cards: { flexDirection: 'column', gap: 3 },
  card: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.pale, padding: 4, borderRadius: 4 },
  cardLabel: { flex: 1 },
  compactSkillCell: { flex: 1, alignItems: 'center', paddingVertical: 3, paddingHorizontal: 1 },
  compactSkillHeader: { flex: 1, paddingVertical: 3, paddingHorizontal: 1, fontSize: 8, textAlign: 'center' },
  annualCard: { backgroundColor: C.blue },
  label: { fontSize: 8, color: C.muted, marginBottom: 2 },
  metric: { fontSize: 15, fontWeight: 'bold', color: C.navy },
  unit: { fontSize: 8, color: C.muted },
  trend: { flexDirection: 'row', alignItems: 'center', gap: 3, fontSize: 8 },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 0.5, borderBottomColor: C.line },
  cell: { padding: 3, textAlign: 'center', fontSize: 8 },
  left: { textAlign: 'left' },
  head: { backgroundColor: C.navy, color: '#ffffff', fontWeight: 'bold' },
  even: { backgroundColor: C.pale },
  skillCell: { flex: 1, alignItems: 'center', padding: 3 },
  inline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 2, marginTop: 4, alignItems: 'center' },
  comment: { padding: 3, paddingLeft: 8, color: C.muted, fontSize: 8, borderBottomWidth: 0.5, borderBottomColor: C.line },
  report: { backgroundColor: C.pale, borderLeftWidth: 2, borderLeftColor: C.navy, padding: 5, marginBottom: 3, borderRadius: 3 },
  reportTitle: { fontSize: 8, fontWeight: 'bold', color: C.navy, marginBottom: 2 },
  footer: { position: 'absolute', bottom: 18, left: 27, right: 27, borderTopWidth: 0.5, borderTopColor: C.line, paddingTop: 5, flexDirection: 'row', justifyContent: 'space-between', color: C.muted, fontSize: 7 },
});

// SVG avoids relying on arrow glyphs in the built-in Helvetica font.
function Trend({ current, previous, showDelta = false }: {
  current?: number; previous?: number; showDelta?: boolean;
}) {
  if (current === undefined || previous === undefined) return null;
  const delta = Math.round((current - previous) * 100) / 100;
  const color = delta > 0 ? C.green : delta < 0 ? C.red : C.muted;
  const path = delta > 0 ? 'M2 9 L9 2 M4 2 H9 V7'
    : delta < 0 ? 'M2 2 L9 9 M4 9 H9 V4' : 'M2 5 H9';
  return <View style={s.trend}>
    <Svg width={10} height={10} viewBox="0 0 11 11">
      <Path d={path} stroke={color} strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
    {showDelta && <Text style={{ color }}>{delta > 0 ? '+' : ''}{format(delta)}</Text>}
  </View>;
}

export default function StudentReportPdf({ tests, student, uniqueSkills, averages, reports }: StudentReportPdfProps) {
  const retained = getRetainedBonuses(tests);
  const bonusValue = (value: string, row: StudentTestByStudentInterface, ids?: Set<number>) =>
    row.test.isBonus && !ids?.has(row.id) ? '(' + value + ')' : value;
  const skillByTrimester = getAverageBySkillByTrimester(tests, uniqueSkills);
  // Presence comes from actual assessments, not from a potentially zero-filled aggregate.
  const hasMark = (subset: typeof tests) => subset.some(t =>
    !t.isAbsent && !t.isUnmarked && finite(t.mark) && t.mark >= 0 &&
    finite(t.test.scale) && t.test.scale > 0);
  const hasSkill = (subset: typeof tests, id: number) => subset.some(t =>
    !t.isAbsent && !t.isUnmarked &&
    t.studenttesthasskill.some(x => x.skill.id === id && isAssessed(x.level)));
  const marks = TRIMESTERS.map(tr => {
    const avg = averages.find(a => a.trimester === tr)?.average;
    return hasMark(tests.filter(t => t.test.trimester === tr)) && valid(avg, 20) ? avg : undefined;
  });
  const annualMark = averages.find(a => a.trimester === 'ANNUAL')?.average;
  const annual = hasMark(tests) && valid(annualMark, 20) ? annualMark : undefined;
  const skills = uniqueSkills.map(skill => {
    const results = TRIMESTERS.map(tr => {
      const result = skillByTrimester.find(x => x.trimester === tr)?.skills.find(x => x.id === skill.id)?.result;
      return hasSkill(tests.filter(t => t.test.trimester === tr), skill.id) && valid(result, 4) ? result : undefined;
    });
    const avg = annualAverage(results);
    return { ...skill, results, annual: hasSkill(tests, skill.id) && valid(avg, 4) ? avg : undefined };
  });
  // Only elapsed trimesters are shown; holes inside the elapsed period remain visible.
  const active = TRIMESTERS.filter((_, i) => TRIMESTERS.slice(i).some(tr =>
    tests.some(t => t.test.trimester === tr && (t.isAbsent || t.isUnmarked || hasMark([t]) || skills.some(k => hasSkill([t], k.id)))) ||
    reports.some(r => r.trimester === tr && !!r.description?.trim())
  ));
  const reportList = reports.filter(r => r.description?.trim()).sort((a, b) => a.trimester.localeCompare(b.trimester));
  const className = student.classes?.[0]?.name;
  const skillWidth = { flex: 1 };
  return (
    <Document>
      <Page size="A4" orientation="portrait" style={s.page}>
        <View style={s.header}>
          <Text style={s.student}>{student.firstName} {student.lastName.toUpperCase()}</Text>
          {className && <Text style={{ fontSize: 10, color: C.muted }}>{className}</Text>}
        </View>
        <View style={s.overview} wrap={skills.length > 12}>
          <View style={skills.length > 0 ? s.resultsColumn : { flex: 1 }}>
            <Text style={s.section}>01 — SYNTHÈSE DES RÉSULTATS</Text>
            <View style={s.cards}>
              {active.map((tr, i) => <View key={tr} style={s.card}>
                <View style={s.cardLabel}>
                  <Text style={s.label}>Trimestre {i + 1}</Text>
                  <Trend current={marks[i]} previous={marks[i - 1]} showDelta />
                </View>
                <Text style={s.metric}>{format(marks[i])}<Text style={s.unit}>{marks[i] !== undefined ? ' /20' : ''}</Text></Text>
              </View>)}
              <View style={[s.card, s.annualCard]}>
                <Text style={[s.label, s.cardLabel]}>Année à ce jour</Text>
                <Text style={s.metric}>{format(annual)}<Text style={s.unit}>{annual !== undefined ? ' /20' : ''}</Text></Text>
              </View>
            </View>
          </View>
          {skills.length > 0 && <View style={s.skillsColumn}>
            <Text style={s.section} minPresenceAhead={35}>02 — ÉVOLUTION DES COMPÉTENCES</Text>
            <View style={[s.row, s.head]} wrap={false}>
              <Text style={[s.cell, s.left, { flex: 2 }]}>Compétence</Text>
              {active.map(tr => <Text key={tr} style={s.compactSkillHeader}>{tr}</Text>)}
              <Text style={s.compactSkillHeader}>Année</Text>
            </View>
            {skills.map((skill, i) => <View key={skill.id} style={[s.row, i % 2 === 0 ? s.even : {}]} wrap={false}>
              <Text style={[s.cell, s.left, { flex: 2 }]}>{skill.name}</Text>
              {active.map((tr, j) => <View key={tr} style={s.compactSkillCell}>
                <View style={s.inline}>
                  {skill.results[j] !== undefined && <View style={[s.dot, { backgroundColor: skillColor(skill.results[j]!) }]} />}
                  <Text>{format(skill.results[j])}{skill.results[j] !== undefined ? '/4' : ''}</Text>
                  <Trend current={skill.results[j]} previous={skill.results[j - 1]} />
                </View>
              </View>)}
              <View style={s.compactSkillCell}><Text>{format(skill.annual)}{skill.annual !== undefined ? '/4' : ''}</Text></View>
            </View>)}
            <View style={s.legend}>
              <View style={s.inline}><Trend current={1} previous={0}/><Text style={s.muted}>Progression</Text></View>
              <View style={s.inline}><Trend current={1} previous={1}/><Text style={s.muted}>Stable</Text></View>
              <View style={s.inline}><Trend current={0} previous={1}/><Text style={s.muted}>Recul</Text></View>
              <Text style={s.muted}>— Non évalué</Text>
            </View>
          </View>}
        </View>
        <Text style={s.section} minPresenceAhead={65}>03 — DÉTAIL DES ÉVALUATIONS</Text>
        {tests.some(t => t.test.isBonus) && (
          <Text style={[s.muted, { marginBottom: 4 }]} minPresenceAhead={35}>
            Les notes et niveaux de compétence entre parenthèses ne comptent pas dans la moyenne du trimestre.
          </Text>
        )}
        {/* A wrapping table container limits fixed header repetition to table pages. */}
        <View wrap>
          <View style={[s.row, s.head]} fixed wrap={false}>
            <Text style={[s.cell, { width: 30 }]}>TR</Text>
            <Text style={[s.cell, s.left, { flex: 3 }]}>Évaluation</Text>
            <Text style={[s.cell, { width: 47 }]}>Note</Text>
            {skills.map(k => <Text key={k.id} style={[s.cell, skillWidth, { fontSize: skills.length > 6 ? 6 : 7 }]}>{k.name}</Text>)}
          </View>
          {[...tests].reverse().map((t, i) => <View key={t.id} style={i % 2 === 0 ? s.even : {}}>
            <View style={s.row} wrap={false}>
              <Text style={[s.cell, { width: 30 }]}>{t.test.trimester}</Text>
              <Text style={[s.cell, s.left, { flex: 3 }]}>{t.test.name}{t.test.isBonus ? ' (bonus)' : ''}</Text>
              <Text style={[s.cell, { width: 47, fontWeight: 'bold' }]}>
                {t.isAbsent ? 'ABS' : t.isUnmarked ? 'NN' : finite(t.mark) ? bonusValue(t.mark + '/' + t.test.scale, t, retained.marks) : '—'}
              </Text>
              {skills.map(k => {
                const level = t.studenttesthasskill.find(x => x.skill.id === k.id)?.level;
                return <View key={k.id} style={s.skillCell}>
                  {!t.isAbsent && !t.isUnmarked && isAssessed(level) ? <View style={s.inline}><View style={[s.dot, { backgroundColor: getSkillColor(level!) }]}/><Text>{bonusValue(String(level).slice(3), t, retained.skills.get(k.id))}</Text></View> : <Text style={s.muted}>—</Text>}
                </View>;
              })}
            </View>
            {!!t.comment?.trim() && <Text style={s.comment}>{t.comment.trim()}</Text>}
          </View>)}
          {!tests.length && <Text style={s.muted}>Aucune évaluation enregistrée.</Text>}
        </View>
        {reportList.length > 0 && <View>
          <Text style={s.section} minPresenceAhead={35}>04 — APPRÉCIATIONS</Text>
          {reportList.map(r => <View key={r.id} style={s.report}>
            <Text style={s.reportTitle}>{r.trimester}</Text>
            <Text>{r.description.trim().replace(/\r\n/g, '\n').replace(/\n[ \t]*\n+/g, '\n')}</Text>
          </View>)}
        </View>}
        <View style={s.footer} fixed>
          <Text>TeacherMarks — Suivi pédagogique</Text>
          <Text render={({ pageNumber, totalPages }) => pageNumber + ' / ' + totalPages}/>
        </View>
      </Page>
    </Document>
  );
}
