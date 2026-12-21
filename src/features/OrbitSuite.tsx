import { useState } from "react";
import type { CSSProperties } from "react";
import { usePersistentState } from "../hooks/usePersistentState";
import { ChevronLeft, ChevronRight, Download, Folder, ImagePlus, Leaf, Plus, Trash2, Upload } from "lucide-react";

type Tab = "Attendance" | "Assignments" | "Calendar" | "Notebooks";
type ClassItem = { id: string | number; subject: string; day: string; start: string; end: string; room: string };
type Attendance = { classId: string | number; subject: string; date: string; status: "Present" | "Absent" | "Cancelled" };
type Assignment = { id: string; title: string; subject: string; dueDate: string; folder: string; description: string; completed: boolean };
type Notebook = { id: string; name: string };
type Note = { id: string; notebookId: string; title: string; content: string; pinned: boolean; updatedAt: string };
type CalendarEvent = { id: string; title: string; date: string; category: string; description: string };
type ReminderPrefs = { all: boolean; assignment: boolean; calendar: boolean; attendance: boolean };
const readLegacy = <T,>(key: string, fallback: T): T => {
  try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw) as T; } catch { return fallback; }
};
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
const legacyFonts = ["Default","Classic","Rounded","Monospace","Camellia","Tulip","Wisteria","Lotus","Rosemary","Petunia","Alpinia","Orchid","Freesia","Verbena","Lavender","Daisy","Oxalis","Forsythia","Marigold","Gardenia","Pansy","Daffodil","Peony","Sunflower","Amaryllis"];
const fontStack = (font: string) => font === "Classic" ? "Georgia,serif" : font === "Rounded" ? "'Trebuchet MS',sans-serif" : font === "Monospace" ? "monospace" : font === "Default" ? "inherit" : `"${font}",cursive`;

export default function OrbitSuite({ section }: { section: Tab }) {
  const tab = section;
  const [classes,setClasses] = usePersistentState<ClassItem[]>("daylia.orbit.timetable", () => readLegacy("orbitTimetable", []));
  const [records,setRecords] = usePersistentState<Attendance[]>("daylia.orbit.attendance", () => readLegacy("orbitAttendanceRecords", []));
  const [assignments,setAssignments] = usePersistentState<Assignment[]>("daylia.orbit.assignments", () => readLegacy("orbitAssignments", []));
  const [folders,setFolders] = usePersistentState<string[]>("daylia.orbit.folders", () => readLegacy("orbitAssignmentFolders", []));
  const [notebooks,setNotebooks] = usePersistentState<Notebook[]>("daylia.orbit.notebooks", () => readLegacy("orbitNotebooks", [{id:"college",name:"College"},{id:"personal",name:"Personal"}]));
  const [notes,setNotes] = usePersistentState<Note[]>("daylia.orbit.notes", () => readLegacy("orbitNotes", []));
  const [events,setEvents] = usePersistentState<CalendarEvent[]>("daylia.orbit.events", () => readLegacy("orbitCalendarEvents", []));
  const [streakHistory,setStreakHistory] = usePersistentState<string[]>("daylia.orbit.streak", () => {
    const old = readLegacy<Record<string,unknown>>("orbitStudyStreak", {});
    return Object.keys(old).filter(k => old[k] === true || typeof old[k] === "number" || typeof old[k] === "string").filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k));
  });
  const [selectedDate,setSelectedDate] = useState(todayKey());
  const [month,setMonth] = useState(new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const [classDraft,setClassDraft] = useState({subject:"",day:"Monday",start:"09:00",end:"10:00",room:""});
  const [editingClass,setEditingClass] = useState<string|number|null>(null);
  const [assignmentDraft,setAssignmentDraft] = useState({title:"",subject:"",dueDate:"",folder:"General",description:""});
  const [editingAssignment,setEditingAssignment] = useState<string|null>(null);
  const [folderFilter,setFolderFilter] = useState("all");
  const [activeNotebook,setActiveNotebook] = useState("all");
  const [noteDraft,setNoteDraft] = useState({id:"",notebookId:"college",title:"",content:""});
  const [eventDraft,setEventDraft] = useState({title:"",date:todayKey(),category:"College",description:""});
  const [search,setSearch] = useState("");
  const [showClassForm,setShowClassForm] = useState(false);
  const [showAssignmentForm,setShowAssignmentForm] = useState(false);
  const [showNoteForm,setShowNoteForm] = useState(false);
  const [showEventForm,setShowEventForm] = useState(false);

  const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const dateObj = new Date(selectedDate+"T12:00:00");
  const todaysClasses = classes.filter(c=>c.day===dayNames[dateObj.getDay()]).sort((a,b)=>a.start.localeCompare(b.start));
  const validRecords = records.filter(r=>r.status==="Present"||r.status==="Absent");
  const presentCount = validRecords.filter(r=>r.status==="Present").length;
  const attendanceRate = validRecords.length ? Math.round(presentCount/validRecords.length*100) : 0;
  const subjectStats = [...new Set(classes.map(c=>c.subject))].map(subject=>{
    const rows=validRecords.filter(r=>r.subject===subject); const present=rows.filter(r=>r.status==="Present").length;
    return {subject,present,total:rows.length,rate:rows.length?Math.round(present/rows.length*100):0};
  });
  const pendingAssignments = assignments.filter(a=>!a.completed);
  const filteredAssignments = assignments.filter(a=>(folderFilter==="all"||a.folder===folderFilter)&&(`${a.title} ${a.subject} ${a.description}`.toLowerCase().includes(search.toLowerCase())));
  const notebookNotes = notes.filter(n=>(activeNotebook==="all"||n.notebookId===activeNotebook)).sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.updatedAt.localeCompare(a.updatedAt));
  const exportBackup = () => {
    const payload={version:2,exportedAt:new Date().toISOString(),classes,records,assignments,folders,notebooks,notes,events};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="Daylia-student-backup.json";a.click();URL.revokeObjectURL(url);
  };
  const markAttendance = (item:ClassItem,status:Attendance["status"]) => setRecords(old=>[...old.filter(r=>!(String(r.classId)===String(item.id)&&r.date===selectedDate)),{classId:item.id,subject:item.subject,date:selectedDate,status}]);
  const saveClass = () => {if(!classDraft.subject.trim())return;const item={...classDraft,id:editingClass??uid()};setClasses(old=>editingClass===null?[...old,item]:old.map(c=>String(c.id)===String(editingClass)?item:c));setShowClassForm(false);setEditingClass(null);setClassDraft({subject:"",day:"Monday",start:"09:00",end:"10:00",room:""});};
  const saveAssignment = () => {if(!assignmentDraft.title.trim())return;const item:Assignment={...assignmentDraft,id:editingAssignment??uid(),completed:assignments.find(a=>a.id===editingAssignment)?.completed??false};setAssignments(old=>editingAssignment?old.map(a=>a.id===editingAssignment?item:a):[...old,item]);setShowAssignmentForm(false);setEditingAssignment(null);setAssignmentDraft({title:"",subject:"",dueDate:"",folder:folderFilter==="all"?"General":folderFilter,description:""});};
  const saveNote = () => {if(!noteDraft.title.trim())return;const item:Note={...noteDraft,pinned:notes.find(n=>n.id===noteDraft.id)?.pinned??false,updatedAt:new Date().toISOString()};setNotes(old=>noteDraft.id?old.map(n=>n.id===noteDraft.id?item:n):[item,...old]);setShowNoteForm(false);setNoteDraft({id:"",notebookId:notebooks[0]?.id??"college",title:"",content:""});};
  const saveEvent = () => {if(!eventDraft.title.trim()||!eventDraft.date)return;setEvents(old=>[...old,{...eventDraft,id:uid()}]);setShowEventForm(false);setEventDraft({title:"",date:todayKey(),category:"College",description:""});};

  return <section className="orbit-suite">
    <header className="orbit-suite-heading"><div><span className="orbit-kicker">YOUR DAYLIA SPACE</span><h1>{tab==="Attendance"?"Attendance":tab==="Assignments"?"Assignments":tab==="Calendar"?"Calendar":"Notebooks"}</h1><p>{tab==="Attendance"?"Your timetable, attendance records and subject overview.":tab==="Assignments"?"Keep coursework, folders and due dates organised.":tab==="Calendar"?"Keep college and personal dates together.":"Your notebooks and saved study notes."}</p></div><button className="orbit-backup-button" onClick={exportBackup}><Download size={15}/> Backup</button></header>
