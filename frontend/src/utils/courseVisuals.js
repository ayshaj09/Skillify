import { Code2, Palette, Bot, Briefcase, Sparkles } from 'lucide-react';

export const CATEGORIES = [
  { value: 'Web Dev', emoji: '🚀', icon: Code2, theme: 'indigo' },
  { value: 'Design', emoji: '🎨', icon: Palette, theme: 'fuchsia' },
  { value: 'AI & ML', emoji: '🤖', icon: Bot, theme: 'cyan' },
  { value: 'Business', emoji: '💼', icon: Briefcase, theme: 'amber' },
  { value: 'General', emoji: '✨', icon: Sparkles, theme: 'violet' },
];

const THEMES = {
  indigo: {
    badge: 'bg-indigo-100 text-indigo-700',
    iconBadge: 'bg-indigo-100 text-indigo-600',
    ring: 'text-indigo-500',
    bar: 'from-indigo-400 to-indigo-600',
    banner: 'from-indigo-200 via-indigo-100 to-white',
    glow: 'bg-indigo-300/40',
    dot: 'bg-indigo-500',
    picker: 'border-indigo-400 bg-indigo-50 text-indigo-700',
  },
  fuchsia: {
    badge: 'bg-fuchsia-100 text-fuchsia-700',
    iconBadge: 'bg-fuchsia-100 text-fuchsia-600',
    ring: 'text-fuchsia-500',
    bar: 'from-fuchsia-400 to-fuchsia-600',
    banner: 'from-fuchsia-200 via-fuchsia-100 to-white',
    glow: 'bg-fuchsia-300/40',
    dot: 'bg-fuchsia-500',
    picker: 'border-fuchsia-400 bg-fuchsia-50 text-fuchsia-700',
  },
  cyan: {
    badge: 'bg-cyan-100 text-cyan-700',
    iconBadge: 'bg-cyan-100 text-cyan-600',
    ring: 'text-cyan-500',
    bar: 'from-cyan-400 to-cyan-600',
    banner: 'from-cyan-200 via-cyan-100 to-white',
    glow: 'bg-cyan-300/40',
    dot: 'bg-cyan-500',
    picker: 'border-cyan-400 bg-cyan-50 text-cyan-700',
  },
  amber: {
    badge: 'bg-amber-100 text-amber-700',
    iconBadge: 'bg-amber-100 text-amber-600',
    ring: 'text-amber-500',
    bar: 'from-amber-400 to-amber-600',
    banner: 'from-amber-200 via-amber-100 to-white',
    glow: 'bg-amber-300/40',
    dot: 'bg-amber-500',
    picker: 'border-amber-400 bg-amber-50 text-amber-700',
  },
  violet: {
    badge: 'bg-violet-100 text-violet-700',
    iconBadge: 'bg-violet-100 text-violet-600',
    ring: 'text-violet-500',
    bar: 'from-violet-400 to-violet-600',
    banner: 'from-violet-200 via-violet-100 to-white',
    glow: 'bg-violet-300/40',
    dot: 'bg-violet-500',
    picker: 'border-violet-400 bg-violet-50 text-violet-700',
  },
};

export function getCategoryMeta(category) {
  const found = CATEGORIES.find((c) => c.value === category);
  const base = found || CATEGORIES[CATEGORIES.length - 1];
  return { ...base, colors: THEMES[base.theme] };
}

const CYCLE_THEMES = ['indigo', 'fuchsia', 'cyan', 'amber', 'violet'];
export function themeByIndex(index) {
  return THEMES[CYCLE_THEMES[index % CYCLE_THEMES.length]];
}
