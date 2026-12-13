import { useState, useEffect, useCallback } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  Menu,
  Plus,
  RefreshCw,
  Bell,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  Department,
  GuestSessionRow,
  HotelRow,
  NavPage,
  TicketPriority,
  TicketRow,
  TicketStatus,
} from './types';
import Sidebar from './components/Sidebar';
import OperationsBoard from './components/OperationsBoard';
import ActiveGuestsView from './components/ActiveGuestsView';
import PropertiesView from './components/PropertiesView';
import AnalyticsView from './components/AnalyticsView';
import NewTicketModal from './components/NewTicketModal';
import LoginView from './components/LoginView';
import GuestCheckinView from './components/GuestCheckinView';

const PAGE_TITLES: Record<NavPage, { title: string; subtitle: string }> = {
  operations: {
    title: 'Operations Queue',
    subtitle: 'คิวงานจริงจาก LINE OA & Front Desk อัปเดตสดแบบ Real-time',
  },
  guests: {
    title: 'Active Guests',
    subtitle: 'รายชื่อแขกที่เช็กอินผ่าน LINE LIFF พร้อมย้ายห้องและ Check-out',
  },
  properties: {
    title: 'Properties',
    subtitle: 'จัดการข้อมูลโรงแรมในเครือ H+ Hotel Plus',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'ภาพรวมสถิติการให้บริการสำหรับผู้บริหาร',
  },
};

export default function App() {
  const isCheckinRoute =
    typeof window !== 'undefined' &&
    window.location.pathname.replace(/\/+$/, '') === '/checkin';

  if (isCheckinRoute) {
    return <GuestCheckinView />;
  }

  return <StaffDashboardApp />;
}

function StaffDashboardApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [activePage, setActivePage] = useState<NavPage>('operations');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedHotelFilter, setSelectedHotelFilter] = useState<string>('all');
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);

  const [hotels, setHotels] = useState<HotelRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [guests, setGuests] = useState<GuestSessionRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [newlyArrivedId, setNewlyArrivedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ title: string; body: string } | null>(
    null,
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthChecking(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setErrorMsg('ยังไม่ได้ตั้งค่า VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [hotelsRes, ticketsRes, guestsRes] = await Promise.all([
        supabase.from('hotels').select('*').order('name', { ascending: true }),
        supabase
          .from('tickets')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('guest_sessions')
          .select('*')
          .order('updated_at', { ascending: false }),
      ]);

      if (hotelsRes.error) throw hotelsRes.error;
      if (ticketsRes.error) throw ticketsRes.error;
      if (guestsRes.error) throw guestsRes.error;

      setHotels((hotelsRes.data as HotelRow[]) || []);
      setTickets((ticketsRes.data as TicketRow[]) || []);
      setGuests((guestsRes.data as GuestSessionRow[]) || []);
    } catch (err) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'ไม่สามารถดึงข้อมูลจาก Supabase ได้';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session) return;

    loadData();

    const channel = supabase
      .channel('hplus-tickets-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tickets' },
        (payload) => {
          const incoming = payload.new as TicketRow;
          setTickets((prev) => {
            if (prev.some((t) => t.id === incoming.id)) return prev;
            return [incoming, ...prev];
          });
          setNewlyArrivedId(incoming.id);
          setToast({
            title: `คำขอใหม่ • ห้อง ${incoming.room_number} (${incoming.department})`,
            body: incoming.summary,
          });
          setTimeout(() => setToast(null), 6000);
          setTimeout(() => setNewlyArrivedId(null), 10000);
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'tickets' },
        (payload) => {
          const updated = payload.new as TicketRow;
          setTickets((prev) =>
            prev.map((t) => (t.id === updated.id ? updated : t)),
          );
        },
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'tickets' },
        (payload) => {
          const removedId = (payload.old as { id?: string }).id;
          if (removedId) {
            setTickets((prev) => prev.filter((t) => t.id !== removedId));
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'guest_sessions' },
        () => {
          supabase
            .from('guest_sessions')
            .select('*')
            .order('updated_at', { ascending: false })
            .then(({ data }) => {
              if (data) setGuests(data as GuestSessionRow[]);
            });
        },
      )
      .subscribe((status) => {
        setIsRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData, session]);

  const handleUpdateStatus = async (
    ticketId: string,
    nextStatus: TicketStatus,
  ) => {
    const targetTicket = tickets.find((t) => t.id === ticketId);

    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t)),
    );
    const { error } = await supabase
      .from('tickets')
      .update({ status: nextStatus })
      .eq('id', ticketId);

    if (error) {
      setErrorMsg(`อัปเดตสถานะไม่สำเร็จ: ${error.message}`);
      loadData();
      return;
    }

    // 2-Way Loop: Notify guest on LINE via server proxy -> n8n (avoids browser CORS)
    if (targetTicket?.line_user_id) {
      try {
        const notifyRes = await fetch('/api/notify-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: targetTicket.id,
            room_number: targetTicket.room_number,
            department: targetTicket.department,
            summary: targetTicket.summary,
            language: targetTicket.language,
            status: nextStatus,
            line_user_id: targetTicket.line_user_id,
          }),
        });
        if (notifyRes.ok) {
          setToast({
            title: `ส่งการ์ดแจ้งเตือนไป LINE แล้ว • ห้อง ${targetTicket.room_number}`,
            body:
              nextStatus === 'In Progress'
                ? 'แจ้งแขกว่าเจ้าหน้าที่กำลังดำเนินการ'
                : 'แจ้งแขกว่าดำเนินการเสร็จสิ้น + ปุ่มให้ดาวแล้ว',
          });
          setTimeout(() => setToast(null), 5000);
        }
      } catch {
        // Non-blocking: DB status is already updated
      }
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    const { error } = await supabase
      .from('tickets')
      .delete()
      .eq('id', ticketId);

    if (error) {
      setErrorMsg(`ลบรายการไม่สำเร็จ: ${error.message}`);
      loadData();
    }
  };

  const handleCreateManualTicket = async (payload: {
    hotel_id: string;
    room_number: string;
    department: Department;
    priority: TicketPriority;
    summary: string;
    guest_message: string;
  }) => {
    const newId = `TK-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from('tickets').insert({
      id: newId,
      hotel_id: payload.hotel_id,
      room_number: payload.room_number,
      department: payload.department,
      priority: payload.priority,
      summary: payload.summary,
      guest_message: payload.guest_message,
      language: 'TH',
      status: 'Pending',
      source: 'Phone / Front Desk',
    });

    if (error) {
      setErrorMsg(`บันทึกงานใหม่ไม่สำเร็จ: ${error.message}`);
    }
  };

  const handleUpdateGuest = async (
    lineUserId: string,
    updates: { hotel_id: string; room_number: string; guest_name: string },
  ) => {
    const updatedAt = new Date().toISOString();
    setGuests((prev) =>
      prev.map((g) =>
        g.line_user_id === lineUserId
          ? {
              ...g,
              hotel_id: updates.hotel_id,
              room_number: updates.room_number,
              guest_name: updates.guest_name || null,
              updated_at: updatedAt,
            }
          : g,
      ),
    );
    const { error } = await supabase
      .from('guest_sessions')
      .update({
        hotel_id: updates.hotel_id,
        room_number: updates.room_number,
        guest_name: updates.guest_name || null,
        updated_at: updatedAt,
      })
      .eq('line_user_id', lineUserId);

    if (error) {
      setErrorMsg(`อัปเดตข้อมูลแขกไม่สำเร็จ: ${error.message}`);
      loadData();
    } else {
      setToast({
        title: `อัปเดตห้องพักแล้ว • Room ${updates.room_number}`,
        body: updates.guest_name
          ? `คุณ ${updates.guest_name} ย้ายไปห้อง ${updates.room_number} เรียบร้อย`
          : `ย้ายไปห้อง ${updates.room_number} เรียบร้อย`,
      });
      setTimeout(() => setToast(null), 4000);
    }
  };

  const handleCheckoutGuest = async (lineUserId: string) => {
    const target = guests.find((g) => g.line_user_id === lineUserId);
    setGuests((prev) => prev.filter((g) => g.line_user_id !== lineUserId));

    const { error } = await supabase
      .from('guest_sessions')
      .delete()
      .eq('line_user_id', lineUserId);

    if (error) {
      setErrorMsg(`Check-out ไม่สำเร็จ: ${error.message}`);
      loadData();
    } else {
      setToast({
        title: `Check-out เรียบร้อย • Room ${target?.room_number || '-'}`,
        body: 'ล้างข้อมูลห้องพักออกจาก LINE Session แล้ว',
      });
      setTimeout(() => setToast(null), 4000);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] text-[#1C1B18]">
        <Loader2 className="h-6 w-6 animate-spin text-[#C6A26B]" />
      </div>
    );
  }

  if (!session) {
    return <LoginView />;
  }

  const pendingCount = tickets.filter((t) => t.status === 'Pending').length;
  const currentMeta = PAGE_TITLES[activePage];

  return (
    <div className="flex min-h-screen bg-[#F6F4EF] text-[#1C1B18]">
      {/* Sidebar Drawer */}
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        pendingCount={pendingCount}
        activeGuestsCount={guests.length}
        isRealtimeConnected={isRealtimeConnected}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        userEmail={session.user.email || 'Staff'}
        onSignOut={handleSignOut}
      />

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DFD5] bg-white/90 px-5 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-[#E5DFD5] p-2 text-[#1C1B18] hover:bg-[#FAF8F4] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-serif-display text-lg font-semibold tracking-tight text-[#1C1B18]">
                {currentMeta.title}
              </h1>
              <p className="text-xs text-[#7C766C]">{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#3D3A34] transition hover:border-[#C6A26B] hover:bg-white"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#9A7B48] ${
                  isLoading ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline">รีเฟรช</span>
            </button>

            <button
              type="button"
              onClick={() => setShowNewTicketModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#171A18] px-3.5 py-2 text-xs font-semibold text-[#F6F4EF] transition hover:bg-[#2E3430]"
            >
              <Plus className="h-3.5 w-3.5 text-[#D6B682]" />
              <span>เพิ่มงานหน้างาน</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-5 sm:p-8">
          {errorMsg && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล</p>
                <p className="mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {activePage === 'operations' && (
            <OperationsBoard
              tickets={tickets}
              hotels={hotels}
              selectedHotelFilter={selectedHotelFilter}
              onHotelFilterChange={setSelectedHotelFilter}
              onUpdateStatus={handleUpdateStatus}
              onDeleteTicket={handleDeleteTicket}
              newlyArrivedId={newlyArrivedId}
            />
          )}

          {activePage === 'guests' && (
            <ActiveGuestsView
              guests={guests}
              hotels={hotels}
              tickets={tickets}
              onUpdateGuest={handleUpdateGuest}
              onCheckoutGuest={handleCheckoutGuest}
            />
          )}

          {activePage === 'properties' && (
            <PropertiesView
              hotels={hotels}
              tickets={tickets}
              onFilterByHotel={(hotelId) => {
                setSelectedHotelFilter(hotelId);
                setActivePage('operations');
              }}
            />
          )}

          {activePage === 'analytics' && (
            <AnalyticsView tickets={tickets} hotels={hotels} />
          )}
        </main>
      </div>

      {/* New Manual Ticket Modal */}
      {showNewTicketModal && (
        <NewTicketModal
          hotels={hotels}
          onClose={() => setShowNewTicketModal(false)}
          onCreate={handleCreateManualTicket}
        />
      )}

      {/* Real-time Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-[#C6A26B]/50 bg-[#171A18] p-4 text-[#F6F4EF] shadow-2xl">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C6A26B]/20 text-[#E5C996]">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#E5C996]">{toast.title}</p>
            <p className="mt-0.5 text-xs text-[#D6D1C7]">{toast.body}</p>
          </div>
        </div>
      )}
    </div>
  );
}
