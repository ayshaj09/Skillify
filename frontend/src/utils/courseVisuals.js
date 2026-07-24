import { Code2, Palette, Bot, Briefcase, Sparkles } from 'lucide-react';

export const CATEGORIES = [
  { value: 'Web Dev', emoji: '🚀', icon: Code2, theme: 'indigo' },
  { value: 'Design', emoji: '🎨', icon: Palette, theme: 'pink' },
  { value: 'AI & ML', emoji: '🤖', icon: Bot, theme: 'slate' },
  { value: 'Business', emoji: '💼', icon: Briefcase, theme: 'amber' },
  { value: 'General', emoji: '✨', icon: Sparkles, theme: 'orange' },
];

// Flat, high-contrast palette — no gradients. `bar`/`banner` are solid fills
// (icon on top of them should always be white), `badge` is a soft tint pill.
const THEMES = {
  indigo: {
    badge: 'bg-indigo-100 text-indigo-900',
    iconBadge: 'bg-indigo-500 text-white',
    ring: 'text-indigo-500',
    bar: 'bg-indigo-500',
    banner: 'bg-indigo-400',
    picker: 'border-indigo-500 bg-indigo-50 text-indigo-900',
    dot: 'bg-indigo-500',
  },
  pink: {
    badge: 'bg-pink-100 text-pink-900',
    iconBadge: 'bg-pink-400 text-white',
    ring: 'text-pink-500',
    bar: 'bg-pink-400',
    banner: 'bg-pink-300',
    picker: 'border-pink-400 bg-pink-50 text-pink-900',
    dot: 'bg-pink-400',
  },
  slate: {
    badge: 'bg-slate-200 text-slate-900',
    iconBadge: 'bg-slate-900 text-white',
    ring: 'text-slate-900',
    bar: 'bg-slate-900',
    banner: 'bg-slate-900',
    picker: 'border-slate-900 bg-slate-100 text-slate-900',
    dot: 'bg-slate-900',
  },
  amber: {
    badge: 'bg-amber-100 text-amber-900',
    iconBadge: 'bg-amber-400 text-neutral-900',
    ring: 'text-amber-500',
    bar: 'bg-amber-400',
    banner: 'bg-amber-300',
    picker: 'border-amber-400 bg-amber-50 text-amber-900',
    dot: 'bg-amber-400',
  },
  orange: {
    badge: 'bg-orange-100 text-orange-900',
    iconBadge: 'bg-orange-500 text-white',
    ring: 'text-orange-500',
    bar: 'bg-orange-500',
    banner: 'bg-orange-400',
    picker: 'border-orange-500 bg-orange-50 text-orange-900',
    dot: 'bg-orange-500',
  },
};

export function getCategoryMeta(category) {
  const found = CATEGORIES.find((c) => c.value === category);
  const base = found || CATEGORIES[CATEGORIES.length - 1];
  return { ...base, colors: THEMES[base.theme] };
}

const CYCLE_THEMES = ['indigo', 'pink', 'slate', 'amber', 'orange'];
export function themeByIndex(index) {
  return THEMES[CYCLE_THEMES[index % CYCLE_THEMES.length]];
}
