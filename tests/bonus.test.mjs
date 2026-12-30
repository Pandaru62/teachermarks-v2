import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({ configFile:false, server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true} });
const { skillProgression } = await vite.ssrLoadModule("/src/utils/calculations/skill-progression.ts");
const { annualAverage, getRetainedBonuses, getAverageSkillById, getAverageBySkillByTrimester, getStudentAverageByTrimester } =
  await vite.ssrLoadModule('/src/utils/calculations/average.function.tsx');
await vite.close();

const row=(mark,level,isBonus=false,trimester='TR1')=>({
  mark, isAbsent:false, isUnmarked:false,
  test:{scale:20,coefficient:1,trimester,isBonus},
  studenttesthasskill:[{skill:{id:1},level}]
});

test('note et compétence sont évaluées indépendamment',()=>{
  const tests=[row(12,'LVL2'),row(8,'LVL4',true),row(18,'LVL1',true)];
  assert.equal(getStudentAverageByTrimester(tests)[0].average,15);
  assert.equal(getAverageSkillById(tests,1).average,3);
  assert.equal(getAverageBySkillByTrimester(tests,[{id:1}])[0].skills[0].result,3);
});
test('un bonus seul reste sans moyenne et les niveaux non notés sont ignorés',()=>{
  const tests=[row(10,'NN'),row(0,'ABS'),row(18,'LVL4',true,'TR2')];
  assert.ok(Number.isNaN(getAverageSkillById(tests,1).average));
  const averages=getStudentAverageByTrimester(tests);
  assert.ok(Number.isNaN(averages[1].average));
  assert.equal(averages[3].average,5);
});

test('les bonus restent attachés au trimestre et à chaque compétence', () => {
  const tests = [
    row(10,'LVL3'), row(14,'LVL2',true), row(20,'LVL0',false,'TR2')
  ].map((item,id)=>({...item,id}));
  tests[0].studenttesthasskill.push({skill:{id:2},level:'LVL1'});
  tests[1].studenttesthasskill.push({skill:{id:2},level:'LVL4'});
  const trimester = getRetainedBonuses(tests);
  assert.deepEqual([...trimester.marks],[1]);
  assert.equal(trimester.skills.get(1).has(1),false);
  assert.equal(trimester.skills.get(2).has(1),true);
  assert.equal(getStudentAverageByTrimester(tests)[3].average,16);
  const skills = getAverageBySkillByTrimester(tests,[{id:1},{id:2}]);
  assert.equal(annualAverage(skills.map(t => t.skills[0].result)),1.5);
  assert.equal(annualAverage(skills.map(t => t.skills[1].result)),2.5);
});

test('après le meilleur bonus, une égalité et un bonus sans référence sont exclus', () => {
  const tests = [
    row(10,'LVL2'), row(15,'LVL3',true), row(20,'LVL4',true), row(20,'LVL4',true,'TR2')
  ].map((item,id)=>({...item,id}));
  const result = getRetainedBonuses(tests);
  assert.deepEqual([...result.marks],[2]);
  assert.deepEqual([...result.skills.get(1)],[2]);
});

test('les trimestres ont le même poids, même avec une moyenne nulle', () => {
  const tests=[row(10,'LVL2'),row(20,'LVL4'),row(0,'LVL0',false,'TR2')];
  assert.equal(getStudentAverageByTrimester(tests)[3].average,7.5);
  assert.ok(Number.isNaN(annualAverage([undefined,NaN])));
});

test('progression chronologique avec niveaux manquants et bonus non retenus', () => {
  const tests=[row(5,'LVL0',true),row(12,'NN'),row(16,'LVL4'),row(0,'ABS')];
  tests[1].studenttesthasskill.push({skill:{id:2,name:'B'},level:'LVL3'});
  tests.forEach(({test},i)=>{test.date='2026-01-0'+(4-i)});
  const history=skillProgression(tests);
  assert.deepEqual(history.lines.map(line=>line.data),[[4,null,0],[null,3,null]]);
});
