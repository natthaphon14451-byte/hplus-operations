import { useState } from 'react';
import { X } from 'lucide-react';
import { Department, HotelRow, TicketPriority } from '../types';

interface NewTicketModalProps {
  hotels: HotelRow[];
  onClose: () => void;
  onCreate: (payload: {
    hotel_id: string;
    room_number: string;
    department: Department;
    priority: TicketPriority;
    summary: string;
    guest_message: string;
  }) => Promise<void>;
}

export default function NewTicketModal({
  hotels,
  onClose,
  onCreate,
}: NewTicketModalProps) {
  const [hotelId, setHotelId] = useState(hotels[0]?.id || 'hplus-bkk');
  const [roomNumber, setRoomNumber] = useState('');
  const [department, setDepartment] = useState<Department>('Housekeeping');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [summary, setSummary] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber.trim() || !summary.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onCreate({
        hotel_id: hotelId,
        room_number: roomNumber.trim(),
        department,
        priority,
        summary: summary.trim(),
        guest_message: summary.trim(),
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[#E5DFD5] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3.5">
          <div>
            <h2 className="font-serif-display text-lg font-semibold text-[#1C1B18]">
              เพิ่มงานหน้างาน (Phone / Front Desk)
            </h2>
            <p className="text-xs text-[#7C766C]">
              บันทึกลงฐานข้อมูล Supabase จริงทันที
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#7C766C] hover:bg-[#F3F0EA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-[#1C1B18]">
                โรงแรม
              </label>
              <select
                value={hotelId}
                onChange={(e) => setHotelId(e.target.value)}
                className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 py-2 outline-none focus:border-[#C6A26B]"
              >
                {hotels.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.short_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#1C1B18]">
                เลขห้อง
              </label>
              <input
                type="text"
                required
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="เช่น 402"
                className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 py-2 outline-none focus:border-[#C6A26B] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold text-[#1C1B18]">
                แผนกที่รับผิดชอบ
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as Department)}
                className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 py-2 outline-none focus:border-[#C6A26B]"
              >
                <option value="Housekeeping">Housekeeping (แม่บ้าน)</option>
                <option value="Front Desk">Front Desk (ต้อนรับ)</option>
                <option value="Engineering">Engineering (ช่าง)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#1C1B18]">
                ความเร่งด่วน
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 py-2 outline-none focus:border-[#C6A26B]"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High (ด่วน)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#1C1B18]">
              รายละเอียดคำขอ
            </label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="เช่น แขกโทรขอหมอนเพิ่ม 2 ใบ หรือ แจ้งไฟห้องน้ำดับ"
              className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 py-2 outline-none focus:border-[#C6A26B] focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#EFECE6] pt-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E5DFD5] px-4 py-2 font-medium text-[#5C574E] hover:bg-[#FAF8F4]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#171A18] px-4 py-2 font-semibold text-[#F6F4EF] hover:bg-[#2E3430] disabled:opacity-50"
            >
              {isSubmitting ? 'กำลังบันทึก...' : 'ส่งงานเข้าบอร์ด'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
