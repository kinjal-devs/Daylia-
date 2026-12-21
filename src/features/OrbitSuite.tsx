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
const themes = [
  ["strawberry-matcha", ["#4A6644","#C66F80","#FCEBF1","#9FAA74","#F4C7D0","#D7DAB3"], "strawberry.jpeg"],
  ["sweet-raspberry", ["#823C44","#EAA6AE","#B04859","#D8798A","#F5D5D9","#FBEFF1"], "raspberry.jpeg"],
  ["morning-coffee", ["#A49A98","#9D8A7C","#796254","#523F31","#DCC8B0","#8B725D"], "coffee.jpeg"],
  ["lavender-skies", ["#5B506C","#B1A4C3","#D0BFDD","#E6DDF0","#E2D3F2","#C9BEDA"], "lavender.jpeg"],
  ["sylva-green", ["#455826","#6B7F3A","#92AA58","#B6C77B","#F3F5E3","#DDE3BA"], "sylva.jpeg"],
  ["ocean-blues", ["#B3D2E3","#C4D6D4","#E2ECFB","#B0D2D2","#A8D1F0","#C2D0E9"], "ocean.jpeg"],
  ["midnight-tides", ["#263042","#354E6B","#ACBFD4","#889BB0","#15253F","#566C86"], "midnight.jpeg"],
  ["warm-autumn", ["#9A5937","#958C71","#956361","#7B0E02","#F0CCAC","#F4E2D4"], "autumn.jpeg"],
  ["woodland-kiss", ["#E2B8AD","#87564B","#6D322A","#D2BDAB","#CFA195","#A59383"], "woodland.jpeg"],
  ["dusty-rose", ["#574144","#F9F1E8","#BF7E81","#B79EA1","#FFE4E1"], "dusty.jpeg"],
] as const;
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
    <header className="orbit-suite-heading"><div><span className="orbit-kicker">YOUR DAYLIA SPACE</span><h1>{tab}</h1><p>{tab==="Attendance"?"Your timetable, attendance records and subject overview.":tab==="Assignments"?"Keep coursework, folders and due dates organised.":tab==="Calendar"?"Keep college and personal dates together.":"Your notebooks and saved study notes."}</p></div><button className="orbit-backup-button" onClick={exportBackup}><Download size={15}/> Backup</button></header>
    {tab==="Attendance"&&<div className="orbit-tool-content">
      <div className="orbit-metrics"><article><span>OVERALL ATTENDANCE</span><strong>{attendanceRate}%</strong><small>{presentCount} present of {validRecords.length} marked classes</small></article><article><span>SUBJECTS</span><strong>{subjectStats.length}</strong><small>Subjects in your timetable</small></article><article><span>CLASSES TODAY</span><strong>{todaysClasses.length}</strong><small>{dateObj.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"short"})}</small></article></div>
      <div className="orbit-panel"><div className="orbit-panel-title"><div><span className="orbit-kicker">WEEKLY TIMETABLE</span><h2>Mark your classes</h2></div><button className="orbit-primary" onClick={()=>{setShowClassForm(v=>!v);setEditingClass(null);}}> <Plus size={15}/> Add class</button></div>
        <label className="orbit-date-label">Selected date <input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)}/></label>
        {showClassForm&&<form className="orbit-form-grid" onSubmit={e=>{e.preventDefault();saveClass();}}><input placeholder="Subject" value={classDraft.subject} onChange={e=>setClassDraft({...classDraft,subject:e.target.value})} required/><select value={classDraft.day} onChange={e=>setClassDraft({...classDraft,day:e.target.value})}>{dayNames.slice(1).concat(dayNames[0]).map(d=><option key={d}>{d}</option>)}</select><input type="time" value={classDraft.start} onChange={e=>setClassDraft({...classDraft,start:e.target.value})}/><input type="time" value={classDraft.end} onChange={e=>setClassDraft({...classDraft,end:e.target.value})}/><input placeholder="Room" value={classDraft.room} onChange={e=>setClassDraft({...classDraft,room:e.target.value})}/><button className="orbit-primary">Save class</button></form>}
        <div className="orbit-class-list">{todaysClasses.map(item=>{const rec=records.find(r=>String(r.classId)===String(item.id)&&r.date===selectedDate);return <article className="orbit-class-row" key={item.id}><div><strong>{item.subject}</strong><span>{item.start}–{item.end} · {item.room||"Room not set"}</span></div><div className="orbit-class-actions">{(["Present","Absent","Cancelled"] as const).map(s=><button key={s} className={rec?.status===s?"selected":""} onClick={()=>markAttendance(item,s)}>{s}</button>)}<button onClick={()=>{setClassDraft(item);setEditingClass(item.id);setShowClassForm(true);}}>Edit</button><button aria-label="Delete class" onClick={()=>{setClasses(old=>old.filter(c=>String(c.id)!==String(item.id)));setRecords(old=>old.filter(r=>String(r.classId)!==String(item.id)));}}><Trash2 size={14}/></button></div></article>})}{!todaysClasses.length&&<p className="orbit-empty">No classes for this day yet. Add one to start your timetable.</p>}</div>
      </div>
      <div className="orbit-panel"><span className="orbit-kicker">SUBJECT BREAKDOWN</span><h2>Your attendance by subject</h2>{subjectStats.length?subjectStats.map(s=><div className="orbit-subject" key={s.subject}><div><strong>{s.subject}</strong><b>{s.total?s.rate+"%":"Not marked"}</b></div><div className="orbit-track"><i style={{width:s.rate+"%"}}/></div><small>{s.present} present · {s.total-s.present} absent · {s.total} marked</small></div>):<p className="orbit-empty">Add classes to see subject attendance.</p>}</div>
      <div className="orbit-panel"><span className="orbit-kicker">MONTHLY VIEW</span><h2>Attendance calendar</h2><div className="orbit-month-nav"><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}><ChevronLeft size={17}/></button><strong>{month.toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</strong><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}><ChevronRight size={17}/></button></div><div className="orbit-calendar-grid">{["M","T","W","T","F","S","S"].map((d,i)=><b key={i}>{d}</b>)}{Array.from({length:(month.getDay()+6)%7},(_,i)=><i key={"blank"+i}/>)}{Array.from({length:new Date(month.getFullYear(),month.getMonth()+1,0).getDate()},(_,i)=>{const key=dateKey(new Date(month.getFullYear(),month.getMonth(),i+1));const recs=records.filter(r=>r.date===key);const kind=recs.some(r=>r.status==="Absent")?"absent":recs.some(r=>r.status==="Present")?"present":"";return <button key={key} className={kind} onClick={()=>setSelectedDate(key)}>{i+1}</button>})}</div><p className="orbit-legend"><i className="present"/> Present <i className="absent"/> Absent <i/> Unmarked</p></div>
    </div>}

    {tab==="Assignments"&&<div className="orbit-tool-content"><div className="orbit-panel"><div className="orbit-panel-title"><div><span className="orbit-kicker">YOUR COURSEWORK</span><h2>Assignment tracker</h2></div><button className="orbit-primary" onClick={()=>{setShowAssignmentForm(v=>!v);setEditingAssignment(null);}}><Plus size={15}/> Add assignment</button></div><div className="orbit-metrics compact"><article><span>ALL</span><strong>{assignments.length}</strong></article><article><span>PENDING</span><strong>{pendingAssignments.length}</strong></article><article><span>COMPLETED</span><strong>{assignments.length-pendingAssignments.length}</strong></article></div>
      <input className="orbit-search-input" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search assignments..." aria-label="Search assignments"/><div className="orbit-folder-row"><button className={folderFilter==="all"?"selected":""} onClick={()=>setFolderFilter("all")}>All</button>{folders.map(f=><button className={folderFilter===f?"selected":""} key={f} onClick={()=>setFolderFilter(f)}>{f}</button>)}<button className="orbit-add-folder" onClick={()=>{const name=prompt("Folder name");if(name?.trim())setFolders(old=>old.includes(name.trim())?old:[...old,name.trim()]);}}><Folder size={13}/> New folder</button></div>
      {showAssignmentForm&&<form className="orbit-form-grid" onSubmit={e=>{e.preventDefault();saveAssignment();}}><input placeholder="Assignment title" value={assignmentDraft.title} onChange={e=>setAssignmentDraft({...assignmentDraft,title:e.target.value})} required/><input placeholder="Subject" value={assignmentDraft.subject} onChange={e=>setAssignmentDraft({...assignmentDraft,subject:e.target.value})}/><input type="date" value={assignmentDraft.dueDate} onChange={e=>setAssignmentDraft({...assignmentDraft,dueDate:e.target.value})}/><select value={assignmentDraft.folder} onChange={e=>setAssignmentDraft({...assignmentDraft,folder:e.target.value})}>{["General",...folders].map(f=><option key={f}>{f}</option>)}</select><textarea placeholder="Description" value={assignmentDraft.description} onChange={e=>setAssignmentDraft({...assignmentDraft,description:e.target.value})}/><button className="orbit-primary">Save assignment</button></form>}
      <div className="orbit-assignment-list">{filteredAssignments.map(a=><article className={a.completed?"orbit-assignment done":"orbit-assignment"} key={a.id}><input type="checkbox" checked={a.completed} onChange={()=>setAssignments(old=>old.map(x=>x.id===a.id?{...x,completed:!x.completed}:x))}/><div><strong>{a.title}</strong><span>{a.subject||"No subject"} · {a.dueDate?new Date(a.dueDate+"T12:00:00").toLocaleDateString():"No due date"} · {a.folder}</span>{a.description&&<p>{a.description}</p>}</div><button onClick={()=>{setAssignmentDraft(a);setEditingAssignment(a.id);setShowAssignmentForm(true);}}>Edit</button><button aria-label="Delete assignment" onClick={()=>setAssignments(old=>old.filter(x=>x.id!==a.id))}><Trash2 size={14}/></button></article>)}{!filteredAssignments.length&&<p className="orbit-empty">No assignments in this folder yet.</p>}</div></div></div>}

    {tab==="Calendar"&&<div className="orbit-tool-content"><div className="orbit-panel"><div className="orbit-panel-title"><div><span className="orbit-kicker">YOUR DATES</span><h2>Personal calendar</h2></div><button className="orbit-primary" onClick={()=>setShowEventForm(v=>!v)}><Plus size={15}/> Add event</button></div><div className="orbit-month-nav"><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}><ChevronLeft size={17}/></button><strong>{month.toLocaleDateString("en-IN",{month:"long",year:"numeric"})}</strong><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}><ChevronRight size={17}/></button></div><div className="orbit-calendar-grid">{["M","T","W","T","F","S","S"].map((d,i)=><b key={i}>{d}</b>)}{Array.from({length:(month.getDay()+6)%7},(_,i)=><i key={"blank"+i}/>)}{Array.from({length:new Date(month.getFullYear(),month.getMonth()+1,0).getDate()},(_,i)=>{const key=dateKey(new Date(month.getFullYear(),month.getMonth(),i+1));return <button key={key} className={selectedDate===key?"chosen":events.some(e=>e.date===key)?"has-event":""} onClick={()=>setSelectedDate(key)}>{i+1}</button>})}</div>{showEventForm&&<form className="orbit-form-grid" onSubmit={e=>{e.preventDefault();saveEvent();}}><input placeholder="Event title" value={eventDraft.title} onChange={e=>setEventDraft({...eventDraft,title:e.target.value})} required/><input type="date" value={eventDraft.date} onChange={e=>setEventDraft({...eventDraft,date:e.target.value})}/><select value={eventDraft.category} onChange={e=>setEventDraft({...eventDraft,category:e.target.value})}>{["College","Exam","Personal","Reminder","Other"].map(c=><option key={c}>{c}</option>)}</select><input placeholder="Details" value={eventDraft.description} onChange={e=>setEventDraft({...eventDraft,description:e.target.value})}/><button className="orbit-primary">Save event</button></form>}<h3 className="orbit-subheading">{new Date(selectedDate+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</h3>{events.filter(e=>e.date===selectedDate).map(e=><article className="orbit-event" key={e.id}><div><strong>{e.title}</strong><span>{e.category} · {e.description}</span></div><button onClick={()=>setEvents(old=>old.filter(x=>x.id!==e.id))}><Trash2 size={14}/></button></article>)}{!events.some(e=>e.date===selectedDate)&&<p className="orbit-empty">Nothing planned for this date.</p>}</div></div>}

    {tab==="Notebooks"&&<div className="orbit-tool-content"><div className="orbit-panel"><div className="orbit-panel-title"><div><span className="orbit-kicker">YOUR LIBRARY</span><h2>Notebooks & notes</h2></div><button className="orbit-primary" onClick={()=>{setNoteDraft({id:"",notebookId:notebooks[0]?.id??"college",title:"",content:""});setShowNoteForm(true);}}><Plus size={15}/> New note</button></div><div className="orbit-folder-row"><button className={activeNotebook==="all"?"selected":""} onClick={()=>setActiveNotebook("all")}>All notes</button>{notebooks.map(n=><button className={activeNotebook===n.id?"selected":""} key={n.id} onClick={()=>setActiveNotebook(n.id)}>{n.name}</button>)}<button className="orbit-add-folder" onClick={()=>{const name=prompt("Notebook name");if(name?.trim())setNotebooks(old=>[...old,{id:uid(),name:name.trim()}]);}}><Plus size={13}/> New notebook</button></div>{showNoteForm&&<form className="orbit-note-editor" onSubmit={e=>{e.preventDefault();saveNote();}}><input placeholder="Note title" value={noteDraft.title} onChange={e=>setNoteDraft({...noteDraft,title:e.target.value})} required/><select value={noteDraft.notebookId} onChange={e=>setNoteDraft({...noteDraft,notebookId:e.target.value})}>{notebooks.map(n=><option value={n.id} key={n.id}>{n.name}</option>)}</select><textarea rows={8} placeholder="Write your notes..." value={noteDraft.content} onChange={e=>setNoteDraft({...noteDraft,content:e.target.value})}/><div><button className="orbit-primary">Save note</button><button type="button" onClick={()=>setShowNoteForm(false)}>Cancel</button></div></form>}<div className="orbit-note-list">{notebookNotes.map(n=><article className="orbit-note" key={n.id}><div><strong>{n.title}</strong><small>{notebooks.find(b=>b.id===n.notebookId)?.name??"Unfiled"} · {new Date(n.updatedAt).toLocaleDateString()}</small><p>{n.content}</p></div><div><button title={n.pinned?"Unpin":"Pin"} onClick={()=>setNotes(old=>old.map(x=>x.id===n.id?{...x,pinned:!x.pinned}:x))}> {n.pinned?"★":"☆"} </button><button onClick={()=>{setNoteDraft({id:n.id,notebookId:n.notebookId,title:n.title,content:n.content});setShowNoteForm(true);}}>Edit</button><button onClick={()=>setNotes(old=>old.filter(x=>x.id!==n.id))}><Trash2 size={14}/></button></div></article>)}{!notebookNotes.length&&<p className="orbit-empty">Create a notebook and save your first note.</p>}</div></div></div>}



  </section>;
}
