/* Run with node test-routes.cjs. No browser, dependencies or saved games needed. */
'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const ctx = vm.createContext({});
for (const file of ['story.js', 'sunday.js']) {
  vm.runInContext(readFileSync(join(__dirname, file), 'utf8'), ctx, { filename: file });
}
const { cast, chapters, jobs, notes, reviews, activities, forks, returns, plans, endings, shots, Sunday, walkMap, eggSurvey } =
  vm.runInContext('({cast, chapters, jobs, notes, reviews, activities, forks, returns, plans, endings, shots, Sunday, walkMap, eggSurvey})', ctx);

function text(value) {
  if (typeof value !== 'string' || !value.trim() ||
      /\b(?:undefined|null|NaN|Infinity)\b|\[object Object\]|\$\{|\uFFFD/.test(value)) {
    throw Error('Missing or invalid text: ' + JSON.stringify(value));
  }
}
function art(id) {
  assert.match(id, /^[a-r][0-3]$/);
}
function storyChecks() {
  assert.equal(chapters.length, 8);
  assert.equal(jobs.length, chapters.length * 4);
  assert.equal(reviews.length, chapters.length);
  assert.equal(notes.length, chapters.length);
  assert.equal(shots.length, 4);
  assert.equal(Object.keys(activities).length, 8);
  for (const [id, name] of Object.entries(activities)) {
    text(name);
    assert.equal(jobs.filter(j => j[1] === id).length, 4, id);
    assert.ok(cast.slice(0, 4).some(person => person.slice(3).includes(id)));
  }
  for (const [scene, type, speaker, ...lines] of jobs) {
    art(scene);
    assert.ok(activities[type] && cast[speaker]);
    assert.equal(lines.length, 5);
    lines.forEach(text);
  }
  for (const shot of shots) shot.forEach(text);
  for (let i = 0; i < chapters.length; ++i) {
    chapters[i].slice(0, 5).forEach(text);
    const crew = chapters[i][5] || [0, 1, 2, 3];
    assert.ok(crew.length >= 2 && crew.every(k => cast[k]));
    const [question, options, key, recap] = reviews[i];
    [question, notes[i], recap, ...options].forEach(text);
    assert.equal(options.length, 3);
    assert.equal(new Set(options).size, 3);
    assert.ok(Number.isInteger(key) && options[key]);
  }
  assert.equal(forks.length, 15);
  assert.equal(Object.keys(returns).length, forks.length);
  assert.deepEqual(Object.values(returns).map(x => x[0]).sort((a,b) => a-b),
    Array.from({length:forks.length}, (_,i) => i));
  for (const [j, [i, cover, guide]] of Object.entries(returns)) {
    assert.ok(+j > 2*i+1 && +j < jobs.length, 'A callback must follow the decision');
    assert.equal(forks[i].length, 5);
    [...forks[i], cover, guide].forEach(text);
    assert.notEqual(cover, guide);
  }
  assert.equal(plans.length, 3);
  assert.equal(endings.length, 6);
  assert.equal(new Set(endings.map(e => e[0])).size, 6);
  for (const plan of plans) {
    plan.forEach(text);
    assert.doesNotMatch(plan.join(' '), /Ready\.|Short of help/i);
  }
  for (const [title, picture, story, after] of endings) {
    art(picture);
    [title, story, after].forEach(text);
    assert.match(story + after, /\bYan\b/);
    assert.match(after, /lessons/);
  }
}

// Zero-based decision numbers for the three physical areas. The reference
// is ordered independently of the arrays used by Sunday.local().
const sites = [[1, 2, 3, 8, 12], [5, 9, 10, 11, 14], [0, 4, 6, 7, 13]];
function routeChecks() {
  assert.equal(Sunday.stops.length, forks.length);
  assert.equal(new Set(Sunday.stops).size, forks.length);
  assert.equal(Sunday.districts.length, plans.length);
  Sunday.stops.forEach(text);
  for (const [i, district] of Sunday.districts.entries()) {
    assert.deepEqual([...district.places].sort((a,b) => a-b), sites[i]);
    [district.name, district.example].forEach(text);
  }
  // The school and ferry landing belong to distinct legs.
  assert.match(Sunday.stops[11], /school/i);
  assert.match(forks[11].join(' '), /school|kindergarten/i);
  assert.match(Sunday.stops[4], /ferry/i);
  assert.match(forks[4].join(' '), /Kowloon/);
  // Exact reproduction of the old market bug. Only the school changes.
  const one = {plan:0, forks:[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1]};
  for (const change of [11, 4]) {
    const two = {...one, forks:one.forks.slice()};
    two.forks[change] ^= 1;
    assert.notEqual(Sunday.roster(one), Sunday.roster(two));
    for (const plan of [0, 1, 2]) {
      if (sites[plan].includes(change)) continue;
      assert.deepEqual(Sunday.local(one, plan), Sunday.local(two, plan));
      for (const moves of [[0,0], [0,1], [1,0], [1,1]]) {
        const s = {...one, moves, plan}, t = {...two, moves, plan};
        assert.equal(Sunday.ending(s), Sunday.ending(t));
        assert.equal(Sunday.support(s), Sunday.support(t));
        assert.deepEqual(Sunday.survey(s), Sunday.survey(t));
      }
    }
  }
  for (let count = 0; count <= forks.length; ++count) {
    const s = {forks:one.forks.slice(0,count)};
    const list = Sunday.roster(s);
    text(list);
    assert.equal((list.match(/To come/g) || []).length, forks.length-count);
    sites.forEach((ps,i) => {
      const d = Sunday.local(s,i);
      assert.equal(d.c+d.g, ps.filter(j=>j<count).length);
      text(Sunday.position(s,i));
    });
  }
  const tests=[7,14,24,28];
  assert.equal(Sunday.fieldBook({n:0,tests:{}}), '');
  for (const m of tests) {
    assert.equal(Sunday.fieldBook({n:m-1,tests:{}},m), '');
    for (const answer of [true,false]) text(Sunday.fieldBook({n:m-1,tests:{[m]:answer}},m));
    text(Sunday.fieldBook({n:m},m));
  }
  for (const plan of [0,1,2]) {
    for (const moves of [[],[0],[1],[0,0],[0,1],[1,0],[1,1]]) {
      const map=walkMap({...one,plan,moves});
      text(map);
      assert.match(map,/role="img"/);
    }
    for (const move of [0,1]) {
      const scene = Sunday.phase({...one,plan,moves:[]},move);
      assert.ok([...tests,16,27,29].includes(scene.note));
      text(Sunday.fieldBook({...one,n:31},scene.note));
      art(scene.art);
      assert.equal(scene.options.length, 2);
      assert.ok([0,1].includes(scene.best));
      [scene.title, scene.line, scene.yes, scene.no, ...scene.options.flat()].forEach(text);
      assert.notEqual(scene.yes, scene.no);
    }
  }
}

function exhaustive() {
  const outcomes = [0,0,0,0,0,0], backups = [0,0,0];
  const histories = 1 << forks.length;
  const pairs = [[0,0], [0,1], [1,0], [1,1]];
  for (let bits=0; bits<histories; ++bits) {
    const choices = Array.from({length:forks.length}, (_,i)=>(bits>>i)&1);
    const s = {forks:choices, n:31, plan:0, moves:[]};
    text(Sunday.roster(s));
    for (const plan of [0,1,2]) {
      s.plan = plan;
      const local = Sunday.local(s,plan);
      const covers = sites[plan].filter(j => choices[j]===0);
      const guides = sites[plan].filter(j => choices[j]===1);
      assert.deepEqual([...local.covers].sort((a,b)=>a-b), covers);
      assert.deepEqual([...local.guides].sort((a,b)=>a-b), guides);
      assert.equal(local.c, covers.length);
      assert.equal(local.g, guides.length);
      const backup = [covers.length>=3, guides.length>=3, covers.length>=2 && guides.length>=2][plan];
      assert.equal(local.buffer, backup);
      backups[plan] += Number(backup);
      text(Sunday.position(s,plan));
      let successes = 0;
      for (const moves of pairs) {
        s.moves=moves;
        const first=Sunday.phase(s,0), second=Sunday.phase(s,1);
        assert.equal(first.good, first.best===moves[0]);
        assert.equal(second.good, second.best===moves[1]);
        const count=Number(first.good)+Number(second.good);
        const expected=count===2 || (count===1 && backup);
        const id=Sunday.ending(s);
        assert.equal(id,2*plan+Number(expected));
        text(first.good?first.yes:first.no);
        text(second.good?second.yes:second.no);
        text(Sunday.support(s));
        const eggs=Sunday.survey(s);
        assert.equal(eggs.length,2);
        const report=eggSurvey(s);
        text(report);
        assert.ok(report.includes('Market') && report.includes('Gate lane'));
        assert.ok(eggs.every(n=>Number.isSafeInteger(n)&&n>=0));
        assert.ok(expected ? eggs[0]+eggs[1]<=2 : eggs[0]+eggs[1]>=4);
        successes += id%2;
        outcomes[id]++;
      }
      // Even with perfect preparations both outcomes must stay playable.
      assert.equal(successes,backup?3:1);
    }
  }
  assert.deepEqual(backups,[16384,16384,20480]);
  assert.deepEqual(outcomes,[65536,65536,65536,65536,57344,73728]);
  console.log('All', histories, 'histories × 3 routes × 4 responses passed.',
    outcomes.reduce((a,b)=>a+b,0), 'results across six endings:', outcomes.join(', '));
}
storyChecks();
routeChecks();
exhaustive();
