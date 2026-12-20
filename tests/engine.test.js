const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../engine.js");

test("доступны четыре разных плана по пять шагов", () => {
  assert.equal(M.scenarios.length, 4);
  assert.equal(new Set(M.scenarios.map(s => s.id)).size, 4);
  for (const s of M.scenarios) {
    assert.equal(s.steps.length, 5);
    assert.ok(s.urgent && s.steps.every(step => step.length === 3 && step.every(Boolean)));
  }
});
test("отметки дают корректный прогресс, повтор не увеличивает счёт", () => {
  let s = M.toggle(M.blank(), "phishing", 0, true);
  s = M.toggle(s, "phishing", 0, true);
  assert.deepEqual(M.progress(s,"phishing"),{done:1,total:5,percent:20});
  s = M.toggle(s,"phishing",0,false);
  assert.equal(M.progress(s,"phishing").percent,0);
});
test("выбор плана не стирает отметки другого сценария", () => {
  let s = M.toggle(M.blank(),"phishing",1,true);
  s = M.setActive(s,"account");
  s = M.toggle(s,"account",2,true);
  assert.equal(M.progress(s,"phishing").done,1);
  assert.equal(M.progress(s,"account").done,1);
  assert.equal(s.active,"account");
});
test("сброс действует только на выбранный план", () => {
  let s=M.toggle(M.toggle(M.blank(),"phishing",0,true),"account",1,true);
  s=M.reset(s,"phishing");
  assert.equal(M.progress(s,"phishing").done,0);
  assert.equal(M.progress(s,"account").done,1);
});
test("повреждённые и посторонние значения отфильтровываются", () => {
  assert.deepEqual(M.normalize(null),M.blank());
  assert.deepEqual(M.normalize({active:"wrong",checks:{phishing:[0,0,-1,9,"2",2],wrong:[0]}}),{active:"phishing",checks:{phishing:[0,2]}});
  assert.deepEqual(M.toggle(M.blank(),"bad",99,true),M.blank());
});
test("полный план даёт 100% и корректный отчёт", () => {
  let s=M.blank();
  for(let i=0;i<5;i++)s=M.toggle(s,"leak",i,true);
  assert.equal(M.progress(s,"leak").percent,100);
  const r=M.report(s,"leak");
  assert.ok(r.includes("5 из 5 (100%)"));
  assert.equal(r.split("\n").filter(l=>l.startsWith("[x]")).length,5);
  assert.ok(r.includes("не подтверждённое устранение"));
});
