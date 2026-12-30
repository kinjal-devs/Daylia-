const arrays = ["classes","records","assignments","folders","notebooks","notes","events","streakHistory","stickers"];
const objectArrays = ["classes","records","assignments","notebooks","notes","events"];
const isObject = value => !!value && typeof value === "object" && !Array.isArray(value);
const hasStrings = (value, keys) => isObject(value) && keys.every(key => typeof value[key] === "string");
const hasId = value => isObject(value) && (typeof value.id === "string" || typeof value.id === "number");
const validDateKey = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};
const validTime = value => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export function isValidDayliaBackup(data, allowedPalettes, allowedFonts) {
  if (!isObject(data) || data.version !== 2) return false;
  if (arrays.some(key => !Array.isArray(data[key]))) return false;
  if (objectArrays.some(key => data[key].some(item => !isObject(item)))) return false;
  if (data.classes.some(item => !hasId(item) || !hasStrings(item, ["subject","day","start","end","room"]) || !validTime(item.start) || !validTime(item.end))) return false;
  if (data.records.some(item => !hasStrings(item, ["subject","date"]) || !("classId" in item) || !validDateKey(item.date) || !["Present","Absent","Cancelled"].includes(item.status))) return false;
  if (data.assignments.some(item => !hasStrings(item, ["id","title","subject","dueDate","folder","description"]) || typeof item.completed !== "boolean")) return false;
  if (data.notebooks.some(item => !hasStrings(item, ["id","name"]))) return false;
  if (data.notes.some(item => !hasStrings(item, ["id","notebookId","title","content","updatedAt"]) || typeof item.pinned !== "boolean" || (item.tags !== undefined && (!Array.isArray(item.tags) || item.tags.some(tag => typeof tag !== "string"))))) return false;
  if (data.events.some(item => !hasStrings(item, ["id","title","date","category","description"]) || !validDateKey(item.date))) return false;
  if (data.folders.some(item => typeof item !== "string") || data.streakHistory.some(item => !validDateKey(item)) || data.stickers.some(item => typeof item !== "string")) return false;
  for (const key of ["profileName","profileCourse","photo","motto","palette","font"]) if (data[key] !== undefined && typeof data[key] !== "string") return false;
  if (typeof data.photo === "string" && data.photo.length > 7 * 1024 * 1024) return false;
  if (data.mode !== "dark" && data.mode !== "light") return false;
  if (!isObject(data.reminders) || ["all","assignment","calendar","attendance"].some(key => typeof data.reminders[key] !== "boolean")) return false;
  if (typeof data.palette !== "string" || !allowedPalettes.includes(data.palette)) return false;
  if (typeof data.font !== "string" || !allowedFonts.includes(data.font)) return false;
  return true;
}
