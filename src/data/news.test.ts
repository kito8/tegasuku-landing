import { test } from "node:test";
import assert from "node:assert/strict";
import { NEWS, displayDate } from "./news.ts";

test("お知らせは新しい順に並んでいる", () => {
  const dates = NEWS.map((n) => n.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test("日付は実在する YYYY-MM-DD", () => {
  for (const { date } of NEWS) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date);
  }
});

test("アンカーは重複せず、URL にそのまま使える", () => {
  const ids = NEWS.map((n) => n.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]*$/);
});

test("表示用の日付はスラッシュ区切り", () => {
  assert.equal(displayDate("2026-12-26"), "2026/12/26");
});
