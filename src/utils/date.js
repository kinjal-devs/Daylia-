export function localDateKey(date) {
  return date.getFullYear() + "-" + String(date.getMonth()+1).padStart(2,"0") + "-" + String(date.getDate()).padStart(2,"0");
}

export function getWeek(today) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase(), date: localDateKey(date), number: date.getDate() };
  });
}

export function formatClassTime(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return value || "Time not set";
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return "Time not set";
  return String(hour % 12 || 12).padStart(2,"0") + ":" + String(minute).padStart(2,"0") + " " + (hour >= 12 ? "PM" : "AM");
}

export function durationLabel(start, end) {
  const valid = /^(\d{2}):(\d{2})$/;
  if (!valid.test(start) || !valid.test(end)) return "";
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  if (sh > 23 || eh > 23 || sm > 59 || em > 59) return "";
  const minutes = eh * 60 + em - sh * 60 - sm;
  if (minutes <= 0) return "";
  if (minutes < 60) return minutes + " min";
  return Math.floor(minutes / 60) + " hr" + (minutes % 60 ? " " + (minutes % 60) + " min" : "");
}

export function classesForDate(classes, date) {
  const day = date.toLocaleDateString("en-US", { weekday: "long" });
  return classes.filter(item => item.day === day).slice().sort((a,b) => a.start.localeCompare(b.start));
}
