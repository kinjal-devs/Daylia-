import test from "node:test";
import assert from "node:assert/strict";
import { isValidDayliaBackup } from "../src/utils/backupValidation.js";

const palettes = ["strawberry-matcha", "lavender-skies"];
const fonts = ["Default", "Classic"];
const validBackup = () => ({
  version: 2,
  classes: [{ id: 1, subject: "Math", day: "Monday", start: "09:00", end: "10:00", room: "A1" }],
  records: [{ classId: 1, subject: "Math", date: "2026-12-28", status: "Present" }],
  assignments: [{ id: "a1", title: "Worksheet", subject: "Math", dueDate: "", folder: "General", description: "", completed: false }],
  folders: ["General"],
  notebooks: [{ id: "college", name: "College" }],
  notes: [{ id: "n1", notebookId: "college", title: "Note", content: "", pinned: false, updatedAt: "2026-12-30T09:00:00.000Z" }],
  events: [{ id: "e1", title: "Exam", date: "2026-12-31", category: "College", description: "" }],
  streakHistory: ["2026-12-28"],
  stickers: ["✿"],
  profileName: "Student",
  profileCourse: "College student",
  photo: "",
  motto: "Little steps",
  palette: "lavender-skies",
  font: "Default",
  mode: "light",
  reminders: { all: true, assignment: true, calendar: true, attendance: true }
});

test("accepts a complete valid Daylia v2 backup", () => assert.equal(isValidDayliaBackup(validBackup(), palettes, fonts), true));
test("rejects unsupported versions and missing collections", () => {
  const badVersion = validBackup(); badVersion.version = 3;
  assert.equal(isValidDayliaBackup(badVersion, palettes, fonts), false);
  const missing = validBackup(); delete missing.notes;
  assert.equal(isValidDayliaBackup(missing, palettes, fonts), false);
});
test("rejects malformed class, attendance and assignment records", () => {
  const badClass = validBackup(); badClass.classes[0].start = "29:90";
  assert.equal(isValidDayliaBackup(badClass, palettes, fonts), false);
  const badAttendance = validBackup(); badAttendance.records[0].status = "Maybe";
  assert.equal(isValidDayliaBackup(badAttendance, palettes, fonts), false);
  const badAssignment = validBackup(); badAssignment.assignments[0].completed = "false";
  assert.equal(isValidDayliaBackup(badAssignment, palettes, fonts), false);
});
test("rejects impossible dates, invalid preferences and unknown themes", () => {
  const badDate = validBackup(); badDate.events[0].date = "2026-02-31";
  assert.equal(isValidDayliaBackup(badDate, palettes, fonts), false);
  const badReminder = validBackup(); badReminder.reminders.calendar = "yes";
  assert.equal(isValidDayliaBackup(badReminder, palettes, fonts), false);
  const badTheme = validBackup(); badTheme.palette = "unknown";
  assert.equal(isValidDayliaBackup(badTheme, palettes, fonts), false);
});
