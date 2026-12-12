import { useState } from 'react';
import {
  CheckCircle2,
  Wrench,
  Sparkles,
  Bell,
  Play,
  Check,
  Building2,
  Search,
  Trash2,
  Star,
} from 'lucide-react';
import { Department, HotelRow, TicketRow, TicketStatus } from '../types';

interface OperationsBoardProps {
  tickets: TicketRow[];
  hotels: HotelRow[];
  selectedHotelFilter: string;
  onHotelFilterChange: (hotelId: string) => void;
  onUpdateStatus: (ticketId: string, nextStatus: TicketStatus) => Promise<void>;
  onDeleteTicket: (ticketId: string) => Promise<void>;
  newlyArrivedId: string | null;
}

const DEPARTMENT_META: Record<
  string,
  { badge: string; icon: typeof Sparkles; label: string }
> = {
  Housekeeping: {
    badge: 'bg-[#EEF5F7] text-[#285B6B] border-[#D3E4EA]',
    icon: Sparkles,
    label: 'Housekeeping (แม่บ้าน)',
  },
  'Front Desk': {
    badge: 'bg-[#F4F1F8] text-[#523C73] border-[#E1D9EC]',
    icon: Bell,
    label: 'Front Desk (ต้อนรับ)',
  },
  Engineering: {
    badge: 'bg-[#FBF3EB] text-[#8A4F1D] border-[#F0D9C2]',
    icon: Wrench,
    label: 'Engineering (ช่าง)',
  },
};

const PRIORITY_DOT: Record<string, string> = {
  High: 'bg-rose-600',
  Medium: 'bg-[#C6A26B]',
  Low: 'bg-[#A5A198]',
};

const STATUS_BADGE: Record<string, string> = {
  Pending: 'bg-[#FBF6EC] text-[#9A712B] border-[#EBDAB8]',
  'In Progress': 'bg-[#EEF4FA] text-[#2B5D8F] border-[#D0E1F2]',
  Completed: 'bg-[#EEF7F1] text-[#236B43] border-[#CBE5D4]',
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('th-TH', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function OperationsBoard({
  tickets,
  hotels,
  selectedHotelFilter,
  onHotelFilterChange,
  onUpdateStatus,
  onDeleteTicket,
  newlyArrivedId,
}: OperationsBoardProps) {
  const [departmentFilter, setDepartmentFilter] = useState<'All' | Department>(
    'All',
  );
  const [statusFilter, setStatusFilter] = useState<'All' | TicketStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const hotelTickets =
    selectedHotelFilter === 'all'
      ? tickets
      : tickets.filter((t) => t.hotel_id === selectedHotelFilter);

  const filteredTickets = hotelTickets.filter((t) => {
    if (departmentFilter !== 'All' && t.department !== departmentFilter) {
      return false;
    }
    if (statusFilter !== 'All' && t.status !== statusFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.id.toLowerCase().includes(q) ||
        t.room_number.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.guest_message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = hotelTickets.filter((t) => t.status === 'Pending').length;
  const inProgressCount = hotelTickets.filter(
    (t) => t.status === 'In Progress',
  ).length;
  const completedCount = hotelTickets.filter(
    (t) => t.status === 'Completed',
  ).length;
  const highPriorityCount = hotelTickets.filter(
    (t) => t.priority === 'High' && t.status !== 'Completed',
  ).length;

  const getHotelShortName = (hotelId: string) =>
    hotels.find((h) => h.id === hotelId)?.short_name ?? hotelId;

  const handleStatusClick = async (id: string, nextStatus: TicketStatus) => {
    setUpdatingId(id);
    try {
      await onUpdateStatus(id, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-5 shadow-[0_1px_8px_rgba(28,27,24,0.03)]">
          <p className="text-xs font-medium text-[#7C766C]">
            รอดำเนินการ (Pending)
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#1C1B18]">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-5 shadow-[0_1px_8px_rgba(28,27,24,0.03)]">
          <p className="text-xs font-medium text-[#7C766C]">
            กำลังดำเนินการ (In Progress)
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#2B5D8F]">
            {inProgressCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-5 shadow-[0_1px_8px_rgba(28,27,24,0.03)]">
          <p className="text-xs font-medium text-[#7C766C]">
            เสร็จสิ้น (Completed)
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#236B43]">
            {completedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200/70 bg-white p-5 shadow-[0_1px_8px_rgba(28,27,24,0.03)]">
          <p className="text-xs font-medium text-rose-700/80">
            งานด่วน (High Priority)
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-rose-700">
            {highPriorityCount}
          </p>
        </div>
      </div>

      {/* Main Queue Card */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DFD5] bg-white shadow-[0_2px_16px_rgba(28,27,24,0.04)]">
        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              ['All', 'Housekeeping', 'Front Desk', 'Engineering'] as const
            ).map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  departmentFilter === dept
                    ? 'bg-[#171A18] text-[#F6F4EF]'
                    : 'bg-[#F3F0EA] text-[#5C574E] hover:bg-[#E9E4DB]'
                }`}
              >
                {dept === 'All' ? 'ทุกแผนก' : dept}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9C968B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาเลขห้อง / รหัส..."
                className="w-44 rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] py-1.5 pl-8 pr-3 text-xs text-[#1C1B18] outline-none transition focus:border-[#C6A26B] focus:bg-white"
              />
            </div>

            {/* Hotel Filter */}
            <div className="flex items-center gap-1.5 rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-2.5 py-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#9A7B48]" />
              <select
                value={selectedHotelFilter}
                onChange={(e) => onHotelFilterChange(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#1C1B18] outline-none"
              >
                <option value="all">ทุกโรงแรม ({hotels.length})</option>
                {hotels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.short_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | TicketStatus)
              }
              className="rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#3D3A34] outline-none"
            >
              <option value="All">ทุกสถานะ</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Ticket Feed */}
        <div className="divide-y divide-[#EFECE6]">
          {filteredTickets.length === 0 ? (
            <div className="flex h-60 flex-col items-center justify-center px-6 text-center">
              <CheckCircle2 className="mb-3 h-9 w-9 text-[#D5CEC2]" />
              <p className="text-sm font-medium text-[#5C574E]">
                ยังไม่มีรายการคำขอในหมวดหมู่นี้
              </p>
              <p className="mt-1 text-xs text-[#9C968B]">
                ลองทักแชทใน LINE OA (@415abzpq) หรือกด "+ เพิ่มงานหน้างาน"
                เพื่อสร้างคำขอจริง
              </p>
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const deptMeta =
                DEPARTMENT_META[ticket.department] ??
                DEPARTMENT_META['Front Desk'];
              const DeptIcon = deptMeta.icon;
              const isNew = ticket.id === newlyArrivedId;

              return (
                <div
                  key={ticket.id}
                  className={`px-6 py-4.5 transition ${
                    isNew
                      ? 'bg-[#FBF7EF]'
                      : 'bg-white hover:bg-[#FAF8F4]/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#6F6B63]">
                        {ticket.id}
                      </span>
                      <span className="rounded-md bg-[#171A18] px-2.5 py-0.5 text-xs font-semibold text-[#E5C996]">
                        Room {ticket.room_number}
                      </span>
                      {ticket.guest_name && (
                        <span className="rounded-md border border-[#E5DFD5] bg-[#FAF8F4] px-2 py-0.5 text-xs font-medium text-[#3D3A34]">
                          คุณ {ticket.guest_name}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${deptMeta.badge}`}
                      >
                        <DeptIcon className="h-3 w-3" />
                        {deptMeta.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5C574E]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            PRIORITY_DOT[ticket.priority] ?? 'bg-[#A5A198]'
                          }`}
                        />
                        {ticket.priority}
                      </span>
                      {isNew && (
                        <span className="rounded-full bg-[#C6A26B]/20 px-2 py-0.5 text-[10px] font-bold text-[#8C6D3F]">
                          NEW
                        </span>
                      )}
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[ticket.status] ?? STATUS_BADGE.Pending
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <p className="mt-2.5 text-[15px] font-semibold text-[#1C1B18]">
                    {ticket.summary}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6F6B63]">
                    ข้อความแขก: “{ticket.guest_message}”
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8E887D]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-[#4A463F]">
                        {getHotelShortName(ticket.hotel_id)}
                      </span>
                      <span>•</span>
                      <span className="rounded bg-[#F3F0EA] px-1.5 py-0.5 font-medium text-[#4A463F]">
                        {ticket.source}
                      </span>
                      <span>•</span>
                      <span>ภาษา {ticket.language}</span>
                      <span>•</span>
                      <span>{formatTime(ticket.created_at)}</span>
                      {typeof ticket.rating === 'number' && ticket.rating > 0 && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#DFC9A4] bg-[#FBF7EF] px-2 py-0.5 font-semibold text-[#8C6D3F]">
                            <Star className="h-3 w-3 fill-[#C6A26B] text-[#C6A26B]" />
                            {ticket.rating}/5
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {ticket.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={updatingId === ticket.id}
                          onClick={() =>
                            handleStatusClick(ticket.id, 'In Progress')
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#171A18] px-3 py-1.5 text-xs font-medium text-[#F6F4EF] transition hover:bg-[#2E3430] disabled:opacity-50"
                        >
                          <Play className="h-3 w-3 text-[#D6B682]" />
                          รับงาน
                        </button>
                      )}
                      {ticket.status === 'In Progress' && (
                        <button
                          type="button"
                          disabled={updatingId === ticket.id}
                          onClick={() =>
                            handleStatusClick(ticket.id, 'Completed')
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#236B43] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#1C5736] disabled:opacity-50"
                        >
                          <Check className="h-3 w-3" />
                          เสร็จสิ้น
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteTicket(ticket.id)}
                        title="ลบรายการ"
                        className="rounded-lg p-1.5 text-[#A5A198] transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
