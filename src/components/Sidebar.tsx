import {
  ClipboardList,
  Users,
  Building2,
  BarChart3,
  X,
  Radio,
  LogOut,
} from 'lucide-react';
import { NavPage } from '../types';

interface SidebarProps {
  activePage: NavPage;
  onSelectPage: (page: NavPage) => void;
  pendingCount: number;
  activeGuestsCount: number;
  isRealtimeConnected: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userEmail: string;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{
  id: NavPage;
  label: string;
  sublabel: string;
  icon: typeof ClipboardList;
}> = [
  {
    id: 'operations',
    label: 'Operations',
    sublabel: 'คิวงานแม่บ้าน & Front Desk',
    icon: ClipboardList,
  },
  {
    id: 'guests',
    label: 'Active Guests',
    sublabel: 'แขกที่เช็กอินผ่าน LINE',
    icon: Users,
  },
  {
    id: 'properties',
    label: 'Properties',
    sublabel: 'โรงแรมในเครือ H+',
    icon: Building2,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    sublabel: 'สรุปสถิติผู้บริหาร',
    icon: BarChart3,
  },
];

export default function Sidebar({
  activePage,
  onSelectPage,
  pendingCount,
  activeGuestsCount,
  isRealtimeConnected,
  mobileOpen,
  onCloseMobile,
  userEmail,
  onSignOut,
}: SidebarProps) {
  const sidebarContent = (
    <div className="flex h-full w-68 flex-col bg-[#171A18] text-[#F6F4EF]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#C6A26B]/50 bg-white p-1 shadow-xs">
            <img
              src="/hplus-logo.png"
              alt="H+ Hotel Plus"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="font-serif-display text-base font-semibold tracking-tight text-white">
              Hotel Plus
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#C6A26B]">
              Operations Hub
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-[#A5A198] hover:bg-white/10 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 px-3.5 py-5">
        <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7D7971]">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectPage(item.id);
                onCloseMobile();
              }}
              className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left transition ${
                isActive
                  ? 'bg-[#242A26] text-white shadow-xs ring-1 ring-[#C6A26B]/30'
                  : 'text-[#B4AFA6] hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 shrink-0 transition ${
                    isActive
                      ? 'text-[#E5C996]'
                      : 'text-[#847F76] group-hover:text-[#D6B682]'
                  }`}
                />
                <div>
                  <p className="text-sm font-medium leading-tight">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#8A857C]">
                    {item.sublabel}
                  </p>
                </div>
              </div>

              {item.id === 'operations' && pendingCount > 0 && (
                <span className="rounded-full bg-[#C6A26B] px-2 py-0.5 text-[11px] font-bold text-[#171A18]">
                  {pendingCount}
                </span>
              )}
              {item.id === 'guests' && activeGuestsCount > 0 && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-[#E5C996]">
                  {activeGuestsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Realtime Status & User Account */}
      <div className="space-y-2.5 border-t border-white/10 p-4">
        <div className="rounded-xl border border-white/10 bg-[#202421] px-3.5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium">
            <Radio
              className={`h-3.5 w-3.5 ${
                isRealtimeConnected
                  ? 'animate-pulse text-[#5CE18E]'
                  : 'text-amber-400'
              }`}
            />
            <span className="text-white">
              {isRealtimeConnected ? 'Supabase Realtime' : 'Connecting...'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#8E8980]">
            LINE OA <span className="text-[#E5C996]">@415abzpq</span> → Auto Sync
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#1C201D] px-3 py-2.5">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-[#8A857C]">
              Signed in
            </p>
            <p className="truncate text-xs font-medium text-[#E5DFD5]">
              {userEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            title="ออกจากระบบ"
            className="shrink-0 rounded-lg p-1.5 text-[#A5A198] transition hover:bg-white/10 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Drawer */}
      <aside className="hidden shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
