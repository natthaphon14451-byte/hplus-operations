import { useState } from 'react';
import {
  Users,
  Building2,
  Search,
  LogOut,
  ArrowRightLeft,
  Check,
  X,
  MessageCircle,
} from 'lucide-react';
import { GuestSessionRow, HotelRow, TicketRow } from '../types';

interface ActiveGuestsViewProps {
  guests: GuestSessionRow[];
  hotels: HotelRow[];
  tickets: TicketRow[];
  onUpdateGuest: (
    lineUserId: string,
    updates: { hotel_id: string; room_number: string; guest_name: string },
  ) => Promise<void>;
  onCheckoutGuest: (lineUserId: string) => Promise<void>;
}

function formatDateTime(iso: string): string {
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

export default function ActiveGuestsView({
  guests,
  hotels,
  tickets,
  onUpdateGuest,
  onCheckoutGuest,
}: ActiveGuestsViewProps) {
  const [hotelFilter, setHotelFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editHotelId, setEditHotelId] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editName, setEditName] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredGuests = guests.filter((g) => {
    if (hotelFilter !== 'all' && g.hotel_id !== hotelFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        g.room_number.toLowerCase().includes(q) ||
        (g.guest_name || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getHotelShortName = (hotelId: string) =>
    hotels.find((h) => h.id === hotelId)?.short_name ?? hotelId;

  const startEdit = (guest: GuestSessionRow) => {
    setEditingId(guest.line_user_id);
    setEditHotelId(guest.hotel_id);
    setEditRoom(guest.room_number);
    setEditName(guest.guest_name || '');
  };

  const handleSaveEdit = async (lineUserId: string) => {
    if (!editRoom.trim()) return;
    setBusyId(lineUserId);
    try {
      await onUpdateGuest(lineUserId, {
        hotel_id: editHotelId,
        room_number: editRoom.trim(),
        guest_name: editName.trim(),
      });
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckout = async (guest: GuestSessionRow) => {
    setBusyId(guest.line_user_id);
    try {
      await onCheckoutGuest(guest.line_user_id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-5">
          <p className="text-xs font-medium text-[#7C766C]">
            แขกที่ลงทะเบียน LINE อยู่ขณะนี้
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#1C1B18]">
            {guests.length}
          </p>
          <p className="mt-1 text-xs text-[#9C968B]">
            ซิงก์อัตโนมัติจากหน้า LINE LIFF Check-in
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-5">
          <p className="text-xs font-medium text-[#7C766C]">
            โรงแรมที่มีแขกใช้งานอยู่
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#8C6D3F]">
            {new Set(guests.map((g) => g.hotel_id)).size}
          </p>
          <p className="mt-1 text-xs text-[#9C968B]">
            จากทั้งหมด {hotels.length} โรงแรมในเครือ H+
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-5">
          <p className="text-xs font-medium text-[#7C766C]">
            คำขอจากแขกที่กำลังเข้าพัก
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#236B43]">
            {
              tickets.filter((t) =>
                guests.some((g) => g.line_user_id === t.line_user_id),
              ).length
            }
          </p>
          <p className="mt-1 text-xs text-[#9C968B]">
            เชื่อมต่อประวัติคำขออัตโนมัติด้วย LINE User ID
          </p>
        </div>
      </div>

      {/* Main Guests Table Card */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DFD5] bg-white shadow-[0_2px_16px_rgba(28,27,24,0.04)]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] px-6 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A7B48]">
              Front Desk Guest Registry
            </p>
            <h2 className="mt-0.5 text-sm font-semibold text-[#1C1B18]">
              รายชื่อแขกที่กำลังเข้าพัก (Active Guests)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9C968B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อแขก / เลขห้อง..."
                className="w-48 rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] py-1.5 pl-8 pr-3 text-xs text-[#1C1B18] outline-none transition focus:border-[#C6A26B] focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-2.5 py-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#9A7B48]" />
              <select
                value={hotelFilter}
                onChange={(e) => setHotelFilter(e.target.value)}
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
          </div>
        </div>

        {/* Table / Empty State */}
        {filteredGuests.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center px-6 text-center">
            <Users className="mb-3 h-8 w-8 text-[#D5CEC2]" />
            <p className="text-sm font-medium text-[#5C574E]">
              ยังไม่มีแขกที่ลงทะเบียนเข้าพักในขณะนี้
            </p>
            <p className="mt-1 text-xs text-[#9C968B]">
              เมื่อแขกลงทะเบียนผ่าน LINE LIFF Check-in รายชื่อจะแสดงที่นี่แบบ Real-time
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EFECE6] bg-[#FAF8F4] text-[11px] font-semibold uppercase tracking-wider text-[#7C766C]">
                  <th className="px-6 py-3">ชื่อเล่นแขก</th>
                  <th className="px-4 py-3">โรงแรม</th>
                  <th className="px-4 py-3">เลขห้อง</th>
                  <th className="px-4 py-3">คำขอทั้งหมด</th>
                  <th className="px-4 py-3">อัปเดตล่าสุด</th>
                  <th className="px-6 py-3 text-right">จัดการ (Front Desk)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {filteredGuests.map((guest) => {
                  const isEditing = editingId === guest.line_user_id;
                  const isBusy = busyId === guest.line_user_id;
                  const guestTicketCount = tickets.filter(
                    (t) => t.line_user_id === guest.line_user_id,
                  ).length;

                  return (
                    <tr
                      key={guest.line_user_id}
                      className="transition hover:bg-[#FAF8F4]/70"
                    >
                      {/* Guest Name */}
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="ชื่อเล่นแขก"
                            className="w-36 rounded-lg border border-[#C6A26B] bg-white px-2.5 py-1.5 text-xs outline-none"
                          />
                        ) : (
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF7F1] text-[#236B43]">
                              <MessageCircle className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-[#1C1B18]">
                                {guest.guest_name
                                  ? `คุณ ${guest.guest_name}`
                                  : 'ยังไม่ระบุชื่อเล่น'}
                              </p>
                              <p className="font-mono text-[10px] text-[#9C968B]">
                                LINE • {guest.line_user_id.slice(0, 10)}...
                              </p>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Hotel */}
                      <td className="px-4 py-4">
                        {isEditing ? (
                          <select
                            value={editHotelId}
                            onChange={(e) => setEditHotelId(e.target.value)}
                            className="rounded-lg border border-[#C6A26B] bg-white px-2.5 py-1.5 text-xs outline-none"
                          >
                            {hotels.map((h) => (
                              <option key={h.id} value={h.id}>
                                {h.short_name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-medium text-[#3D3A34]">
                            {getHotelShortName(guest.hotel_id)}
                          </span>
                        )}
                      </td>

                      {/* Room Number */}
                      <td className="px-4 py-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editRoom}
                            onChange={(e) => setEditRoom(e.target.value)}
                            placeholder="เลขห้อง"
                            className="w-20 rounded-lg border border-[#C6A26B] bg-white px-2.5 py-1.5 text-xs font-semibold outline-none"
                          />
                        ) : (
                          <span className="rounded-md bg-[#171A18] px-2.5 py-1 text-xs font-semibold text-[#E5C996]">
                            Room {guest.room_number}
                          </span>
                        )}
                      </td>

                      {/* Ticket Count */}
                      <td className="px-4 py-4 font-semibold tabular-nums text-[#1C1B18]">
                        {guestTicketCount} รายการ
                      </td>

                      {/* Updated At */}
                      <td className="px-4 py-4 text-[11px] text-[#7C766C]">
                        {formatDateTime(guest.updated_at)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleSaveEdit(guest.line_user_id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#236B43] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#1C5736] disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              บันทึก
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E5DFD5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#5C574E] hover:bg-[#FAF8F4]"
                            >
                              <X className="h-3.5 w-3.5" />
                              ยกเลิก
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => startEdit(guest)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E5DFD5] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-medium text-[#3D3A34] transition hover:border-[#C6A26B] hover:bg-white"
                            >
                              <ArrowRightLeft className="h-3.5 w-3.5 text-[#9A7B48]" />
                              ย้ายห้อง
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleCheckout(guest)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              <LogOut className="h-3.5 w-3.5" />
                              Check-out
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
