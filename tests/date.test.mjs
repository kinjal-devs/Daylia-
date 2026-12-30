import test from "node:test";
import assert from "node:assert/strict";
import { classesForDate, durationLabel, formatClassTime, getWeek, localDateKey } from "../src/utils/date.js";

test("localDateKey uses local calendar components", () => {
  assert.equal(localDateKey(new Date(2026, 11, 30, 23, 30)), "2026-12-30");
});

test("getWeek returns Monday through Sunday across month boundaries", () => {
  const week = getWeek(new Date(2026, 11, 30));
  assert.deepEqual(week.map(day => day.date), ["2026-12-28","2026-12-29","2026-12-30","2026-12-31","2027-01-01","2027-01-02","2027-01-03"]);
});

test("formatClassTime handles midnight, noon and invalid values", () => {
  assert.equal(formatClassTime("00:05"), "12:05 AM");
  assert.equal(formatClassTime("12:00"), "12:00 PM");
  assert.equal(formatClassTime("23:59"), "11:59 PM");
  assert.equal(formatClassTime("25:70"), "Time not set");
});

test("durationLabel handles hour and minute durations and invalid ranges", () => {
  assert.equal(durationLabel("09:15","10:45"), "1 hr 30 min");
  assert.equal(durationLabel("09:00","09:50"), "50 min");
  assert.equal(durationLabel("10:00","09:00"), "");
  assert.equal(durationLabel("bad","10:00"), "");
});

test("classesForDate filters by weekday and sorts by start time without mutating input", () => {
  const input = [{day:"Wednesday",start:"11:00",id:2},{day:"Tuesday",start:"08:00",id:3},{day:"Wednesday",start:"09:00",id:1}];
  const result = classesForDate(input, new Date(2026,11,30));
  assert.deepEqual(result.map(item => item.id), [1,2]);
  assert.deepEqual(input.map(item => item.id), [2,3,1]);
});
