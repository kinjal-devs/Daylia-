import { useMemo, useState } from "react";
import { EmptyState, ProgressBar, SectionHeading, TaskItem } from "./components/ui";
import FeaturePages from "./features/FeaturePages";
import { usePersistentState } from "./hooks/usePersistentState";
import type { DayliaTask } from "./features/overview/types";
import {
  Activity, ArrowDownRight, ArrowRight, Bell, BookOpen, CalendarDays,
  CheckCheck, ChevronDown, Clock3, Coffee,
  GraduationCap, LayoutDashboard, LayoutGrid, Menu, MessageCircle, MoreHorizontal,
  Plus, Search, Sparkles, Target, Users, X
} from "lucide-react";

type NavItem = { label: string; icon: typeof LayoutDashboard };

const navItems: NavItem[] = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My academics", icon: GraduationCap },
  { label: "Timetable", icon: CalendarDays },
  { label: "Tasks & goals", icon: CheckCheck },
  { label: "Student toolkit", icon: LayoutGrid },
  { label: "Campus life", icon: Users },
];

const initialTasks: DayliaTask[] = [
  { id: 1, title: "Finish the research notes", course: "Environmental Studies", time: "10:30 AM", done: false, tone: "lavender" },
  { id: 2, title: "Revise chapter four", course: "Data Structures", time: "12:00 PM", done: false, tone: "yellow" },
  { id: 3, title: "Submit design assignment", course: "UI / UX Studio", time: "4:00 PM", done: true, tone: "pink" },
];

const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
const formatClassTime = (value: string) => { const [hour, minute] = value.split(":").map(Number); if (!Number.isFinite(hour) || !Number.isFinite(minute)) return value; const suffix = hour >= 12 ? "PM" : "AM"; return `${String(hour % 12 || 12).padStart(2,"0")}:${String(minute).padStart(2,"0")} ${suffix}`; };
const getWeek = (today: Date) => {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      day: date.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase(),
      date: localDateKey(date),
      number: date.getDate(),
    };
  });
};

function App() {
  const [activeNav, setActiveNav] = useState("Overview");
  const [tasks, setTasks] = usePersistentState<DayliaTask[]>("daylia.tasks.v1", initialTasks);
  const [timetable] = usePersistentState<{ id: string | number; subject: string; day: string; start: string; end: string; room: string }[]>("daylia.orbit.timetable", []);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedDay, setSelectedDay] = useState(() => { const d = new Date(); return localDateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7))); });
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const completed = useMemo(() => tasks.filter((task) => task.done).length, [tasks]);
  const progress = Math.round((completed / tasks.length) * 100) || 0;
  const visibleTasks = tasks.filter((task) => `${task.title} ${task.course}`.toLowerCase().includes(quickSearch.toLowerCase()));
  const week = getWeek(new Date());
  const selectedDate = new Date(selectedDay + "T12:00:00");
  const selectedSchedule = timetable.filter(item => item.day === selectedDate.toLocaleDateString("en-US", { weekday: "long" })).sort((a,b) => a.start.localeCompare(b.start)).map(item => {
    const [startHour, startMinute] = item.start.split(":").map(Number);
    const [endHour, endMinute] = item.end.split(":").map(Number);
    const minutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
    const formatted = formatClassTime(item.start);
    return { time: formatted.replace(/ (AM|PM)$/, ""), period: formatted.slice(-2), title: item.subject, detail: item.room ? `Class · ${item.room}` : "Class · Room not set", duration: minutes > 0 ? minutes >= 60 ? `${Math.floor(minutes / 60)} hr${minutes % 60 ? ` ${minutes % 60} min` : ""}` : `${minutes} min` : "", tone: "lavender" };
  });

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks((current) => [...current, {
      id: Date.now(), title: newTask.trim(), course: "Personal", time: "Today",
      done: false, tone: "blue",
    }]);
    setNewTask("");
    setShowAddTask(false);
  };

  const addFeatureTask = (draft: { title: string; category: string; priority: "low" | "medium" | "high"; dueDate: string }) => {
    if (!draft.title.trim()) return;
    setTasks((current) => [...current, {
      id: Date.now(),
      title: draft.title.trim(),
      course: draft.category,
      time: draft.dueDate ? `Due ${draft.dueDate}` : "Anytime",
      done: false,
      tone: draft.priority === "high" ? "pink" : draft.priority === "medium" ? "yellow" : "blue",
      category: draft.category,
      priority: draft.priority,
      dueDate: draft.dueDate,
      subtasks: [],
    }]);
  };

  const updateFeatureTask = (id: number, updates: Partial<DayliaTask>) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, ...updates } : task));
  };

  const deleteFeatureTask = (id: number) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  const toggleTask = (id: number) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark">d.</div>
          <div><span className="brand-name">daylia</span><span className="brand-caption">YOUR SPACE TO GROW</span></div>
          <button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <div className="workspace-label">YOUR SPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-link ${activeNav === label ? "active" : ""}`} onClick={() => { setActiveNav(label); setMobileNav(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === "Tasks & goals" && <span className="nav-count">{tasks.filter((task) => !task.done).length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-divider" />
        <div className="workspace-label">YOUR WELLBEING</div>
        <nav className="main-nav">
          <button className={`nav-link ${activeNav === "Wellbeing" ? "active" : ""}`} onClick={() => { setActiveNav("Wellbeing"); setMobileNav(false); }}><Activity size={18} /><span>Wellbeing</span></button>
          <button className={`nav-link ${activeNav === "My community" ? "active" : ""}`} onClick={() => { setActiveNav("My community"); setMobileNav(false); }}><MessageCircle size={18} /><span>My community</span></button>
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-quote">
          <span className="quote-sparkle"><Sparkles size={16} /></span>
          <p>Little steps make a lovely journey.</p>
          <span className="quote-author">A DAYLIA REMINDER</span>
          <div className="quote-orbit orbit-one" /><div className="quote-orbit orbit-two" />
        </div>
        <button className={`profile-button ${activeNav === "My profile" ? "profile-active" : ""}`} onClick={() => { setActiveNav("My profile"); setMobileNav(false); }}>
          <div className="avatar">K</div>
          <div className="profile-copy"><strong>Your profile</strong><span>Make it your own</span></div>
          <MoreHorizontal size={19} />
        </button>
      </aside>

      {mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="breadcrumb"><span>My space</span><span className="breadcrumb-slash">/</span><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <button className={`icon-button search-toggle ${searchOpen ? "selected" : ""}`} onClick={() => setSearchOpen(!searchOpen)} aria-label="Search"><Search size={19} /></button>
            {searchOpen && <input className="quick-search" autoFocus value={quickSearch} onChange={(event) => setQuickSearch(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks" />}
            <button className={`icon-button notification-button ${notificationsOpen ? "selected" : ""}`} aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Bell size={19} /><i /></button>
            {notificationsOpen && <div className="notification-popover"><strong>Your little reminders</strong><p>{tasks.filter((task) => !task.done).length ? `You have ${tasks.filter((task) => !task.done).length} tasks still waiting for you.` : "Your task list is all caught up."}</p><button onClick={() => { setActiveNav("Tasks & goals"); setNotificationsOpen(false); }}>View tasks <ArrowRight size={14} /></button></div>}
            <div className="topbar-divider" />
            <button className="date-chip" onClick={() => setActiveNav("Timetable")}><CalendarDays size={15} /> {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" })} <ChevronDown size={14} /></button>
          </div>
        </header>

        {activeNav === "Overview" ? (<div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).toUpperCase()}</div>
              <h1>A little progress,<br /><em>a lot of possibility.</em></h1>
              <p className="welcome-subtitle">Your day, your pace. Let's make today count.</p>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="sun-disc" /><div className="art-flower flower-a">✳</div><div className="art-flower flower-b">✿</div>
              <div className="art-note">make room<br />for good things</div>
              <div className="art-squiggle" />
            </div>
          </section>

          <section className="quick-stats" aria-label="Your day at a glance">
            <article className="stat-card stat-pink">
              <div className="stat-top"><span className="stat-icon"><BookOpen size={18} /></span><span className="stat-label">ACADEMIC FOCUS</span></div>
              <div className="stat-value">04 <span>hrs</span></div>
              <div className="stat-foot">A little time for your goals <ArrowDownRight size={15} /></div>
              <div className="stat-decoration">✳</div>
            </article>
            <article className="stat-card stat-yellow">
              <div className="stat-top"><span className="stat-icon"><CheckCheck size={18} /></span><span className="stat-label">TASKS COMPLETED</span></div>
              <div className="stat-value">{String(completed).padStart(2, "0")}<span> / {String(tasks.length).padStart(2, "0")}</span></div>
              <div className="stat-foot">You're finding your rhythm <ArrowRight size={15} /></div>
              <div className="mini-progress"><ProgressBar value={progress} label="Tasks completed" /></div>
            </article>
            <article className="stat-card stat-blue">
              <div className="stat-top"><span className="stat-icon"><Clock3 size={18} /></span><span className="stat-label">NEXT UP</span></div>
              <div className="stat-value next-value">11:30 <span>AM</span></div>
              <div className="stat-foot">Data Structures · Room 204</div>
              <div className="stat-decoration clock-decoration">◷</div>
            </article>
          </section>

          <div className="content-grid">
            <section className="panel tasks-panel">
              <SectionHeading eyebrow="YOUR LITTLE WINS" title="Today's tasks" action={<button className="text-action" onClick={() => setActiveNav("Tasks & goals")}>See all <ArrowRight size={15} /></button>} />
              <div className="task-list">
                {visibleTasks.slice(0, 5).map((task) => (
                  <TaskItem key={task.id} title={task.title} subtitle={task.course} time={task.time} tone={task.tone} done={task.done} onToggle={() => toggleTask(task.id)} />
                ))}
                {tasks.length === 0 && <EmptyState title="A fresh page." description="Add your first task and make a little progress today." />}
                {tasks.length > 0 && visibleTasks.length === 0 && <EmptyState title="No matching tasks." description="Try another word or clear your search." />}
              </div>
              {showAddTask ? (
                <form className="add-task-form" onSubmit={(event) => { event.preventDefault(); addTask(); }}>
                  <input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="What would you like to get done?" autoFocus />
                  <button type="submit" className="add-submit">Add</button>
                  <button type="button" className="icon-button" onClick={() => setShowAddTask(false)} aria-label="Cancel"><X size={16} /></button>
                </form>
              ) : (
                <button className="add-task-button" onClick={() => setShowAddTask(true)}><Plus size={16} /> Add a task</button>
              )}
            </section>

            <section className="panel week-panel">
              <SectionHeading eyebrow="A WEEK AT A GLANCE" title="Your week" action={<button className="icon-button subtle-more" aria-label="Open full timetable" onClick={() => setActiveNav("Timetable")}><MoreHorizontal size={20} /></button>} />
              <div className="week-strip">
                {week.map((item) => <button key={item.date} onClick={() => setSelectedDay(item.date)} className={`week-day ${selectedDay === item.date ? "day-selected" : ""}`}><span>{item.day}</span><strong>{item.number}</strong><i /></button>)}
              </div>
              <div className="schedule-label"><span>{new Date(selectedDay + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }).toUpperCase()}</span><span>{selectedSchedule.length} PLANNED</span></div>
              {selectedSchedule.length ? selectedSchedule.map((item) => (
                <div className="schedule-item" key={item.time + item.title}>
                  <div className="schedule-time">{item.time}<span>{item.period}</span></div>
                  <div className={`schedule-bar schedule-${item.tone}`} />
                  <div className="schedule-copy"><strong>{item.title}</strong><span>{item.detail}</span></div>
                  <span className="schedule-duration">{item.duration}</span>
                </div>
              )) : <EmptyState title="A little breathing room." description="No classes planned for this day." />}
              <button className="calendar-link" onClick={() => setActiveNav("Timetable")}>Open timetable <ArrowRight size={15} /></button>
            </section>
          </div>

          <section className="bottom-grid">
            <article className="focus-card">
              <div className="focus-copy"><span className="focus-kicker"><Target size={15} /> YOUR WEEKLY INTENTION</span><h3>Show up for<br /><em>your future self.</em></h3><p>Small, steady effort is still a beautiful kind of ambition.</p><button onClick={() => setActiveNav("Tasks & goals")}>Set an intention <ArrowRight size={15} /></button></div>
              <div className="focus-illustration"><div className="focus-circle"><div className="focus-leaf">✿</div></div><span className="focus-star star-one">✦</span><span className="focus-star star-two">✧</span><span className="focus-stem" /></div>
            </article>
            <article className="campus-card">
              <div className="campus-icon"><Coffee size={20} /></div><div className="eyebrow small-eyebrow">BEYOND THE CLASSROOM</div><h3>College is more than<br />just a timetable.</h3><p>Find your people, discover campus moments, and make memories along the way.</p><button onClick={() => setActiveNav("Campus life")}>Explore campus life <ArrowRight size={15} /></button><div className="campus-spark">✳</div>
            </article>
          </section>

          <footer className="page-footer"><span>DAYLIA <i>✳</i> YOUR DAY. YOUR WORLD. YOUR GROWTH.</span><span>Made for the journey, not just the destination.</span></footer>
        </div>) : <FeaturePages page={activeNav} tasks={tasks} onToggleTask={toggleTask} onAddTask={addFeatureTask} onUpdateTask={updateFeatureTask} onDeleteTask={deleteFeatureTask} />}
      </main>
    </div>
  );
}

export default App;