import { Building2, Clock, Coffee, Wifi, MapPin } from 'lucide-react';
import { HotelRow, TicketRow } from '../types';

interface PropertiesViewProps {
  hotels: HotelRow[];
  tickets: TicketRow[];
  onFilterByHotel: (hotelId: string) => void;
}

export default function PropertiesView({
  hotels,
  tickets,
  onFilterByHotel,
}: PropertiesViewProps) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A7B48]">
          H+ Hotel Plus Portfolio
        </p>
        <h2 className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1B18]">
          โรงแรมในเครือที่เชื่อมต่อระบบ AI Concierge
        </h2>
        <p className="mt-1 text-sm text-[#6F6B63]">
          ข้อมูลโรงแรมดึงสดจากฐานข้อมูล Supabase (`public.hotels`)
          พร้อมรองรับการเพิ่มโรงแรมลูกค้าใหม่ของ H+ Hotel Plus ได้ไม่จำกัด
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {hotels.map((hotel) => {
          const hotelTickets = tickets.filter((t) => t.hotel_id === hotel.id);
          const activeCount = hotelTickets.filter(
            (t) => t.status !== 'Completed',
          ).length;

          return (
            <div
              key={hotel.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5DFD5] bg-white p-6 shadow-[0_2px_12px_rgba(28,27,24,0.03)] transition hover:border-[#C6A26B]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#171A18] text-[#E5C996]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-[#E5DFD5] bg-[#FAF8F4] px-2.5 py-1 text-[11px] font-medium text-[#5C574E]">
                    {hotel.total_rooms} ห้อง
                  </span>
                </div>

                <h3 className="mt-4 font-serif-display text-lg font-semibold text-[#1C1B18]">
                  {hotel.name}
                </h3>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#7C766C]">
                  <MapPin className="h-3.5 w-3.5 text-[#9A7B48]" />
                  {hotel.location}
                </p>

                <div className="mt-5 space-y-2.5 border-t border-[#EFECE6] pt-4 text-xs text-[#4A463F]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[#7C766C]">
                      <Clock className="h-3.5 w-3.5" />
                      Check-in / Check-out
                    </span>
                    <span className="font-semibold">
                      {hotel.check_in_time} / {hotel.check_out_time}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[#7C766C]">
                      <Coffee className="h-3.5 w-3.5" />
                      Breakfast
                    </span>
                    <span className="font-medium">{hotel.breakfast_hours}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[#7C766C]">
                      <Wifi className="h-3.5 w-3.5" />
                      Guest Wi-Fi
                    </span>
                    <span className="rounded bg-[#F3F0EA] px-2 py-0.5 font-mono text-[11px] font-semibold">
                      {hotel.wifi_password}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#EFECE6] pt-4">
                <div className="text-xs">
                  <span className="text-[#7C766C]">งานค้างอยู่: </span>
                  <span className="font-bold text-[#1C1B18]">{activeCount}</span>
                  <span className="text-[#A59D8F]">
                    {' '}
                    / ทั้งหมด {hotelTickets.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onFilterByHotel(hotel.id)}
                  className="rounded-xl bg-[#171A18] px-3.5 py-2 text-xs font-medium text-[#F6F4EF] transition hover:bg-[#2E3430]"
                >
                  ดูคิวงานโรงแรมนี้
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
