import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Check } from "lucide-react";
import "./ui.css";

type Tone = "default" | "rose" | "sage" | "lavender" | "quiet";

export function Button({
  children, tone = "default", className = "", ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button className={`daylia-button tone-${tone} ${className}`.trim()} {...props}>{children}</button>;
}

export function IconButton({
  children, label, className = "", ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button className={`daylia-icon-button ${className}`.trim()} aria-label={label} title={label} {...props}>{children}</button>;
}

export function Card({
  children, className = "", ...props
}: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return <section className={`daylia-card ${className}`.trim()} {...props}>{children}</section>;
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`daylia-eyebrow ${className}`.trim()}>{children}</div>;
}

export function SectionHeading({
  eyebrow, title, action, className = ""
}: { eyebrow: ReactNode; title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={`daylia-section-heading ${className}`.trim()}>
      <div><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2></div>
      {action && <div className="daylia-section-action">{action}</div>}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const safeValue = Math.min(100, Math.max(0, value));
  return (
    <div className="daylia-progress" role="progressbar" aria-label={label ?? "Progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={safeValue}>
      <span style={{ width: `${safeValue}%` }} />
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="daylia-empty-state">
      <span className="daylia-empty-mark">✳</span>
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function StatusPill({ children, tone = "rose" }: { children: ReactNode; tone?: "rose" | "sage" | "lavender" | "butter" }) {
  return <span className={`daylia-pill pill-${tone}`}>{children}</span>;
}

export function TaskItem({
  title, subtitle, time, tone, done, onToggle
}: {
  title: string;
  subtitle: string;
  time: string;
  tone: string;
  done: boolean;
  onToggle: () => void;
}) {
  return (
    <div className={`task-row ${done ? "task-done" : ""}`}>
      <button className={`task-check ${done ? "checked" : ""}`} onClick={onToggle} aria-label={done ? "Mark incomplete" : "Mark complete"}>
        {done && <Check size={14} />}
      </button>
      <div className="task-copy"><strong>{title}</strong><span>{subtitle}</span></div>
      <span className="task-time">{time}</span>
      <span className={`task-dot dot-${tone}`} />
    </div>
  );
}
