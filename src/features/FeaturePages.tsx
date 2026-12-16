import { useMemo, useState } from "react";
import { usePersistentState } from "../hooks/usePersistentState";
import type { DayliaTask } from "./overview/types";
import {
  BookOpen, CalendarDays, CheckCircle2, Coffee, GraduationCap,
  Heart, MapPin, MessageCircle, Plus, Sparkles, Target, Users
} from "lucide-react";
import { Button, Card, EmptyState, Eyebrow, ProgressBar, SectionHeading, StatusPill, TaskItem } from "../components/ui";

type FeaturePageProps = { page: string; tasks: DayliaTask[]; onToggleTask: (id: number) => void; onAddTask: (title: string) => void };

const courses = [
  { name: "Data Structures", code: "CS204", detail: "Core subject · 4 credits", progress: 68, tone: "lavender" as const, next: "Linked lists · Wednesday" },
  { name: "Environmental Studies", code: "EVS102", detail: "Foundation · 2 credits", progress: 82, tone: "sage" as const, next: "Research notes · Friday" },
  { name: "UI / UX Studio", code: "DES210", detail: "Practical · 3 credits", progress: 45, tone: "rose" as const, next: "Wireframe critique · Thursday" },
  { name: "Mathematics II", code: "MA202", detail: "Core subject · 4 credits", progress: 56, tone: "butter" as const, next: "Problem set · Monday" },
];

const timetable = [
  { day: "MON", date: "16", classes: [{ time: "09:00", title: "Mathematics II", place: "Lecture hall 3", length: "1 hour", tone: "butter" }, { time: "11:30", title: "Data Structures", place: "Room 204", length: "1 hour", tone: "lavender" }, { time: "14:00", title: "UI / UX Studio", place: "Design lab", length: "90 min", tone: "rose" }] },
  { day: "TUE", date: "17", classes: [{ time: "10:00", title: "Environmental Studies", place: "Room 108", length: "1 hour", tone: "sage" }, { time: "13:00", title: "Mathematics II", place: "Lecture hall 3", length: "1 hour", tone: "butter" }] },
  { day: "WED", date: "18", classes: [{ time: "09:30", title: "Data Structures", place: "Room 204", length: "1 hour", tone: "lavender" }, { time: "12:00", title: "Library study hour", place: "Central library", length: "1 hour", tone: "sage" }] },
  { day: "THU", date: "19", classes: [{ time: "11:00", title: "UI / UX Studio", place: "Design lab", length: "90 min", tone: "rose" }] },
  { day: "FRI", date: "20", classes: [{ time: "10:00", title: "Environmental Studies", place: "Room 108", length: "1 hour", tone: "sage" }, { time: "13:30", title: "Mathematics II", place: "Lecture hall 3", length: "1 hour", tone: "butter" }] },
  { day: "SAT", date: "21", classes: [] },
  { day: "SUN", date: "22", classes: [] },
];

const campusEvents = [
  { title: "Design club open studio", meta: "Creative · Design block", date: "18 Dec", tone: "rose" },
  { title: "Campus book exchange", meta: "Community · Student plaza", date: "20 Dec", tone: "sage" },
  { title: "Winter music evening", meta: "Culture · Amphitheatre", date: "22 Dec", tone: "lavender" },
] as const;

function PageIntro({ kicker, title, subtitle, icon: Icon }: { kicker: string; title: string; subtitle: string; icon: typeof BookOpen }) {
  return <div className="feature-intro"><div><Eyebrow><span className="eyebrow-line" /> {kicker}</Eyebrow><h1>{title}</h1><p>{subtitle}</p></div><div className="feature-intro-icon"><Icon size={27} strokeWidth={1.5} /></div></div>;
}

export default function FeaturePages({ page, tasks, onToggleTask, onAddTask }: FeaturePageProps) {
  const [selectedDay, setSelectedDay] = useState("16");
  const [goal, setGoal] = useState("");
  const [goals, setGoals] = usePersistentState<string[]>("daylia.goals.v1", ["Study for 30 minutes without distractions", "Review this week's lecture notes"]);
  const [taskDraft, setTaskDraft] = useState("");
  const [joined, setJoined] = usePersistentState<string[]>("daylia.saved-events.v1", []);
  const [reflection, setReflection] = usePersistentState<string>("daylia.reflection.v1", "");
  const [savedReflection, setSavedReflection] = usePersistentState<string>("daylia.saved-reflection.v1", "");
  const [newCourseNote, setNewCourseNote] = useState("");
  const [courseNotes, setCourseNotes] = usePersistentState<string[]>("daylia.study-notes.v1", ["Revisit stack and queue examples", "Prepare questions for the next tutorial"]);
  const [profileName, setProfileName] = usePersistentState<string>("daylia.profile-name.v1", "Student");
  const [profileCourse, setProfileCourse] = usePersistentState<string>("daylia.profile-course.v1", "Undergraduate student");
  const [savedProfile, setSavedProfile] = useState(false);

  const day = timetable.find((item) => item.date === selectedDay) ?? timetable[0];
  const completedGoals = useMemo(() => goals.filter((item) => item.startsWith("✓ ")).length, [goals]);

  if (page === "My academics") return <div className="page-content feature-page">
    <PageIntro kicker="YOUR LEARNING SPACE" title="My academics" subtitle="Keep your subjects, study notes and progress in one gentle place." icon={GraduationCap} />
    <div className="feature-stat-row"><Card><span className="feature-stat-label">ENROLLED SUBJECTS</span><strong>04</strong><span>Across this semester</span></Card><Card><span className="feature-stat-label">STUDY PROGRESS</span><strong>63%</strong><ProgressBar value={63} /></Card><Card><span className="feature-stat-label">NEXT DEADLINE</span><strong>18 Dec</strong><span>Design research outline</span></Card></div>
    <SectionHeading eyebrow="THIS SEMESTER" title="Your subjects" />
    <div className="feature-course-grid">{courses.map((course) => <Card key={course.code} className="course-card"><div className="course-card-top"><StatusPill tone={course.tone}>{course.code}</StatusPill><BookOpen size={18} /></div><h3>{course.name}</h3><p>{course.detail}</p><div className="course-progress-label"><span>Learning progress</span><strong>{course.progress}%</strong></div><ProgressBar value={course.progress} /><div className="course-next">{course.next}</div></Card>)}</div>
    <Card className="notes-card"><SectionHeading eyebrow="QUICK STUDY NOTES" title="A place to remember" /><div className="note-list">{courseNotes.map((note, index) => <div className="note-row" key={index}><span className="note-bullet">✳</span>{note}</div>)}</div><form className="feature-inline-form" onSubmit={(event) => { event.preventDefault(); if (newCourseNote.trim()) { setCourseNotes((items) => [...items, newCourseNote.trim()]); setNewCourseNote(""); } }}><input value={newCourseNote} onChange={(event) => setNewCourseNote(event.target.value)} placeholder="Add a study note..." /><Button type="submit" tone="rose"><Plus size={15} /> Add note</Button></form></Card>
  </div>;

  if (page === "Timetable") return <div className="page-content feature-page">
    <PageIntro kicker="MAKE SPACE FOR WHAT MATTERS" title="Your timetable" subtitle="A clear view of your classes, study sessions and breathing room." icon={CalendarDays} />
    <Card className="timetable-card"><div className="timetable-week">{timetable.map((item) => <button key={item.date} className={selectedDay === item.date ? "timetable-day active" : "timetable-day"} onClick={() => setSelectedDay(item.date)}><span>{item.day}</span><strong>{item.date}</strong><i /></button>)}</div><div className="timetable-day-heading"><div><Eyebrow>YOUR SELECTED DAY</Eyebrow><h2>{day.day.charAt(0) + day.day.slice(1).toLowerCase()}, December {day.date}</h2></div><StatusPill tone="lavender">{day.classes.length} {day.classes.length === 1 ? "session" : "sessions"}</StatusPill></div>{day.classes.length ? <div className="timetable-list">{day.classes.map((item) => <div className="timetable-row" key={item.time + item.title}><span className="timetable-time">{item.time}</span><i className={"timetable-marker marker-" + item.tone} /><div><strong>{item.title}</strong><span><MapPin size={12} /> {item.place}</span></div><small>{item.length}</small></div>)}</div> : <EmptyState title="A little breathing room." description="No classes planned for this day. A lovely chance to rest or catch up." />}</Card>
    <div className="feature-tip"><Sparkles size={17} /><span>Leave a little space between classes for travel, snacks and unexpected things.</span></div>
  </div>;

  if (page === "Tasks & goals") return <div className="page-content feature-page">
    <PageIntro kicker="ONE STEP AT A TIME" title="Tasks & goals" subtitle="Turn the big things into small, doable next steps." icon={CheckCircle2} />
    <Card className="goal-summary"><div><Eyebrow>YOUR PERSONAL MOMENTUM</Eyebrow><h2>{completedGoals} of {goals.length} goals completed</h2><p>Progress is progress, however small.</p></div><div className="goal-summary-progress"><strong>{goals.length ? Math.round(completedGoals / goals.length * 100) : 0}%</strong><ProgressBar value={goals.length ? completedGoals / goals.length * 100 : 0} /></div></Card>
    <Card><SectionHeading eyebrow="SHARED WITH YOUR OVERVIEW" title="Your task list" /><div className="shared-task-list">{tasks.length ? tasks.map((task) => <TaskItem key={task.id} title={task.title} subtitle={task.course} time={task.time} tone={task.tone} done={task.done} onToggle={() => onToggleTask(task.id)} />) : <EmptyState title="Nothing on your list yet." description="Add a task here or from your Overview." />}</div><form className="feature-inline-form" onSubmit={(event) => { event.preventDefault(); if (taskDraft.trim()) { onAddTask(taskDraft); setTaskDraft(""); } }}><input value={taskDraft} onChange={(event) => setTaskDraft(event.target.value)} placeholder="Add a task to your shared list..." /><Button type="submit" tone="rose"><Plus size={15} /> Add task</Button></form><SectionHeading eyebrow="YOUR PERSONAL PRIORITIES" title="A little list, a lot of possibility" /><div className="goal-list">{goals.map((item, index) => <button key={index} className={"goal-row " + (item.startsWith("✓ ") ? "goal-done" : "")} onClick={() => setGoals((current) => current.map((goalItem, i) => i === index ? (goalItem.startsWith("✓ ") ? goalItem.slice(2) : "✓ " + goalItem) : goalItem))}><span className="goal-check">{item.startsWith("✓ ") ? "✓" : ""}</span><span>{item.replace(/^✓ /, "")}</span></button>)}</div><form className="feature-inline-form" onSubmit={(event) => { event.preventDefault(); if (goal.trim()) { setGoals((items) => [...items, goal.trim()]); setGoal(""); } }}><input value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="Add a small, achievable goal..." /><Button type="submit" tone="rose"><Plus size={15} /> Add goal</Button></form></Card>
    <div className="feature-tip"><Target size={17} /><span>Try choosing just three priorities for a day. You can always add more later.</span></div>
  </div>;

  if (page === "Campus life") return <div className="page-content feature-page">
    <PageIntro kicker="LIFE BETWEEN THE LECTURES" title="Campus life" subtitle="Discover small moments, shared interests and things happening around campus." icon={Users} />
    <div className="campus-welcome"><div><Eyebrow>YOUR CAMPUS, YOUR COMMUNITY</Eyebrow><h2>There is a place for<br /><em>your kind of curious.</em></h2><p>Explore activities beyond the classroom and find something that feels like you.</p></div><div className="campus-welcome-art">✿</div></div>
    <SectionHeading eyebrow="COMING UP" title="Campus moments" />
    <div className="event-grid">{campusEvents.map((event) => <Card key={event.title} className="event-card"><div className="event-date">{event.date}</div><StatusPill tone={event.tone}>{event.meta.split(" · ")[0]}</StatusPill><h3>{event.title}</h3><p><MapPin size={13} /> {event.meta.split(" · ")[1]}</p><Button tone={joined.includes(event.title) ? "sage" : "quiet"} onClick={() => setJoined((items) => items.includes(event.title) ? items.filter((item) => item !== event.title) : [...items, event.title])}>{joined.includes(event.title) ? "Saved to your plans" : "Save this event"}</Button></Card>)}</div>
  </div>;

  if (page === "Wellbeing") return <div className="page-content feature-page">
    <PageIntro kicker="A MOMENT FOR YOU" title="Your wellbeing" subtitle="A gentle reminder that you deserve care beyond your to-do list." icon={Heart} />
    <div className="wellbeing-grid"><Card className="wellbeing-feature"><div className="wellbeing-orbit"><Heart size={31} /></div><Eyebrow>A SMALL PAUSE</Eyebrow><h2>You don't have to<br /><em>do it all at once.</em></h2><p>Take a few minutes away from your screen. Stretch, get some water, or simply let your mind rest.</p><StatusPill tone="sage">Rest is part of progress</StatusPill></Card><Card><Eyebrow>DAILY CHECK-IN</Eyebrow><h2>How is today feeling?</h2><p className="muted-copy">Write a few words for yourself. Your reflection is kept in this browser.</p><textarea className="reflection-input" value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="Today, I'm feeling..." /><Button tone="rose" onClick={() => setSavedReflection(reflection.trim())}>Save reflection</Button>{savedReflection && <p className="saved-note">Your reflection is saved in this browser.</p>}</Card></div>
    <div className="feature-tip"><Coffee size={17} /><span>Little wellbeing ideas: take a screen break, step outside, have a snack, or message someone you trust.</span></div>
  </div>;

  if (page === "My community") return <div className="page-content feature-page">
    <PageIntro kicker="BETTER, TOGETHER" title="My community" subtitle="A welcoming corner for study buddies, clubs and shared campus interests." icon={MessageCircle} />
    <div className="community-grid"><Card><div className="community-icon"><BookOpen size={20} /></div><Eyebrow>STUDY TOGETHER</Eyebrow><h3>Find a study circle</h3><p>Connect around a subject, share revision plans and keep each other encouraged.</p><StatusPill tone="lavender">Coming soon</StatusPill></Card><Card><div className="community-icon sage-icon"><Users size={20} /></div><Eyebrow>FIND YOUR PEOPLE</Eyebrow><h3>Clubs & interests</h3><p>Discover student groups for design, technology, reading, music and more.</p><StatusPill tone="sage">Coming soon</StatusPill></Card></div>
    <div className="feature-tip"><Heart size={17} /><span>Daylia community spaces should feel kind, moderated and student-led.</span></div>
  </div>;

  if (page === "My profile") return <div className="page-content feature-page">
    <PageIntro kicker="A SPACE THAT FEELS LIKE YOURS" title="Your profile" subtitle="Set up the little details that make Daylia feel like your own." icon={Sparkles} />
    <Card className="profile-editor"><div className="profile-avatar-large">{profileName.trim().charAt(0).toUpperCase() || "S"}</div><div className="profile-fields"><label>Your display name<input value={profileName} onChange={(event) => { setProfileName(event.target.value); setSavedProfile(false); }} /></label><label>Your college journey<input value={profileCourse} onChange={(event) => { setProfileCourse(event.target.value); setSavedProfile(false); }} /></label><Button tone="rose" onClick={() => setSavedProfile(true)}>Save profile</Button>{savedProfile && <StatusPill tone="sage">Saved on this browser</StatusPill>}</div></Card>
    <div className="feature-tip"><Sparkles size={17} /><span>Your profile details currently stay in this browser session; account sync can be added with authentication later.</span></div>
  </div>;

  return <div className="page-content feature-page"><PageIntro kicker="YOUR DAYLIA SPACE" title="A little room to grow" subtitle="Your college life, gathered in one calm space." icon={Sparkles} /><EmptyState title="This space is taking shape." description="More thoughtful tools are on their way." /></div>;
}
