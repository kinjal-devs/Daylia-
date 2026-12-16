export type TaskTone = "lavender" | "yellow" | "pink" | "blue";
export type TaskPriority = "low" | "medium" | "high";
export type TaskSubtask = { id: number; title: string; done: boolean };

export type DayliaTask = {
  id: number;
  title: string;
  course: string;
  time: string;
  done: boolean;
  tone: TaskTone;
  category?: string;
  priority?: TaskPriority;
  dueDate?: string;
  subtasks?: TaskSubtask[];
};

export type WeekDay = {
  day: string;
  date: string;
};
