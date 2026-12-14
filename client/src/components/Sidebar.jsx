import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Search,
  Globe,
  FileText,
  Bot,
  BarChart3,
  History,
  ShieldAlert,
  Home as HomeIcon,
  KeyRound,
  Code2,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutGrid },
  { label: 'Listing Scanner', to: '/listing-scanner', icon: Search },
  { label: 'URL Inspector', to: '/url-inspector', icon: Globe },
  { label: 'Offer Letter Verifier', to: '/analyze', icon: FileText },
  { label: 'AI Agent', to: '/ai-agent', icon: Bot },
  { label: 'Safety Guidelines', to: '/about', icon: ShieldAlert },
  { label: 'Results Report', to: '/results', icon: BarChart3 },
  { label: 'Scan History', to: '/dashboard', icon: History },
  { label: 'Landing Overview', to: '/home', icon: HomeIcon },
];

export default function Sidebar({
  mobileOpen,
  onCloseMobile,
  onOpenStatusModal,
  onOpenApiModal,
}) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-[#D2FF28] font-semibold text-[#090C0F] shadow-sm'
        : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
    }`;

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#0F1318] px-3 py-4">
      <div className="space-y-1 overflow-y-auto">
        {mobileOpen && (
          <div className="mb-3 flex items-center justify-between px-2 lg:hidden">
            <span className="font-display text-sm font-bold text-white">Navigation</span>
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={linkClass}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Bottom Utility Buttons */}
      <div className="space-y-1 border-t border-white/[0.08] pt-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenStatusModal();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
        >
          <KeyRound className="h-4 w-4 shrink-0" />
          <span>Groq Key / Status</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenApiModal();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-xs font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white"
        >
          <Code2 className="h-4 w-4 shrink-0" />
          <span>API Reference</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-white/[0.08] bg-[#0F1318] lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={onCloseMobile} />
          <div className="relative z-10 h-full w-64 border-r border-white/[0.08]">{content}</div>
        </div>
      )}
    </>
  );
}
