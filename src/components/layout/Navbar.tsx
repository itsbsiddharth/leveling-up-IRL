import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Timer, Trophy, User, ScrollText, Headphones } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', icon: LayoutDashboard, label: 'Home' },
  { path: '/timer', icon: Timer, label: 'Timer' },
  { path: '/quests', icon: ScrollText, label: 'Quests' },
  { path: '/achievements?rankings=1', icon: Trophy, label: 'Rankings' },
  { path: '/profile', icon: User, label: 'Profile' }
];

export default function Navbar({ onMusic, musicOpen }: { onMusic: () => void; musicOpen: boolean }) {
  const item = 'flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] min-[375px]:text-xs font-medium transition-colors hover:text-white';
  const active = ' bg-cyan-300/10 text-cyan-300';
  return (
    <nav aria-label="Main" className="fixed inset-x-2 bottom-2 z-40 mx-auto grid max-w-lg grid-cols-6 rounded-2xl border border-white/10 bg-[#0c1020]/95 p-1 font-sans text-slate-400 shadow-xl backdrop-blur-lg"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
      {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
        <NavLink key={path} to={path} end className={({ isActive }) => item + (isActive ? active : '')}>
          <Icon size={19} aria-hidden="true" />{label}
        </NavLink>
      ))}
      <button aria-pressed={musicOpen} className={item + (musicOpen ? active : '')} onClick={onMusic}>
        <Headphones size={19} aria-hidden="true" />Music
      </button>
    </nav>
  );
}
