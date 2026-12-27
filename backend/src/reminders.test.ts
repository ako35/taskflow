import assert from "node:assert/strict";
import { test } from "node:test";
import { getNextMonthlyReminder, normalizeReminder } from "./reminders";

// Tarihler Türkiye saatiyle (+03:00) yazılıyor.
const at = (value: string) => new Date(`${value}:00+03:00`);

test("vadesi gelen hatırlatıcı sıradaki aya geçer", () => {
  const due = at("2026-12-28T06:39");
  assert.deepEqual(getNextMonthlyReminder(due, 28, due), at("2027-01-28T06:39"));
});

test("aylar geride kalmış hatırlatıcı en yakın gelecek tarihe gelir", () => {
  const now = at("2026-12-27T13:00");
  assert.deepEqual(
    getNextMonthlyReminder(at("2026-10-28T06:39"), 28, now),
    at("2026-12-28T06:39"),
  );
  assert.deepEqual(
    getNextMonthlyReminder(at("2026-11-09T12:00"), 9, now),
    at("2027-01-09T12:00"),
  );
});

test("ayın 31'i kısa aydan sonra yine 31 olur", () => {
  const february = getNextMonthlyReminder(
    at("2027-01-31T09:00"),
    31,
    at("2027-01-31T09:00"),
  );
  assert.deepEqual(february, at("2027-02-28T09:00"));
  assert.deepEqual(
    getNextMonthlyReminder(february, 31, february),
    at("2027-03-31T09:00"),
  );
});

test("gece yarısından sonraki saatte gün Türkiye'ye göre belirlenir", () => {
  // UTC'de bir önceki gün (31 Aralık) olsa da kullanıcı için ayın 1'i.
  const result = normalizeReminder(
    at("2027-01-01T01:30"),
    true,
    at("2027-01-15T10:00"),
  );
  assert.deepEqual(result, {
    remindAt: at("2027-02-01T01:30"),
    remindMonthly: true,
    remindMonthDay: 1,
  });
});

test("tekrar yoksa tarih değişmez, tarih yoksa tekrar kapanır", () => {
  const past = at("2026-11-09T12:00");
  const now = at("2026-12-27T13:00");
  assert.deepEqual(normalizeReminder(past, false, now), {
    remindAt: past,
    remindMonthly: false,
    remindMonthDay: null,
  });
  assert.equal(normalizeReminder(null, true, now).remindMonthly, false);
});
