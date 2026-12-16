export type TaskTone = "lavender" | "yellow" | "pink" | "blue";

export type DayliaTask = {
  id: number;
  title: string;
  course: string;
  time: string;
  done: boolean;
  tone: TaskTone;
};

export type WeekDay = {
  day: string;
  date: string;
};
