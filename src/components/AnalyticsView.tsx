import { Star } from 'lucide-react';
import { HotelRow, TicketRow } from '../types';

interface AnalyticsViewProps {
  tickets: TicketRow[];
  hotels: HotelRow[];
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

export default function AnalyticsView({ tickets, hotels }: AnalyticsViewProps) {
  const total = tickets.length;
  const completed = tickets.filter((t) => t.status === 'Completed').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const lineCount = tickets.filter((t) => t.source === 'LINE OA').length;
  const lineShare = total > 0 ? Math.round((lineCount / total) * 100) : 0;

  const ratedTickets = tickets.filter(
    (t) => typeof t.rating === 'number' && t.rating > 0,
  );
  const avgRating =
    ratedTickets.length > 0
      ? (
          ratedTickets.reduce((sum, t) => sum + (t.rating ?? 0), 0) /
          ratedTickets.length
        ).toFixed(1)
      : '—';

  const departments = ['Housekeeping', 'Front Desk', 'Engineering'].map(
    (dept) => {
      const count = tickets.filter((t) => t.department === dept).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { name: dept, count, pct };
    },
  );

  const languages = [
    { code: 'TH', label: 'ภาษาไทย (TH)' },
    { code: 'EN', label: 'English (EN)' },
    { code: 'ZH', label: '中文 (ZH)' },
  ].map((lang) => {
    const count = tickets.filter(
      (t) => t.language?.toUpperCase() === lang.code,
    ).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { ...lang, count, pct };
  });

  const priorities = [
    { key: 'High', label: 'High (งานด่วนแจ้ง Slack)', color: 'bg-rose-600' },
    { key: 'Medium', label: 'Medium (งานปกติ)', color: 'bg-[#C6A26B]' },
    { key: 'Low', label: 'Low (ของใช้เพิ่มเติม)', color: 'bg-[#8E887D]' },
  ].map((p) => {
    const count = tickets.filter((t) => t.priority === p.key).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { ...p, count, pct };
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A7B48]">
          Executive Insights
        </p>
        <h2 className="mt-1 font-serif-display text-2xl font-semibold text-[#1C1B18]">
          สรุปสถิติการให้บริการ (ข้อมูลจริงจาก Supabase)
        </h2>
      </div>

      {/* Top Executive Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-6">
          <p className="text-xs font-medium text-[#7C766C]">คำขอทั้งหมดในระบบ</p>
          <p className="mt-2 text-4xl font-semibold tabular-nums text-[#1C1B18]">
            {total}
          </p>
          <p className="mt-1 text-xs text-[#9C968B]">
            อัปเดตอัตโนมัติตามข้อมูลจริง
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-6">
          <p className="text-xs font-medium text-[#7C766C]">
            อัตราการปิดงานสำเร็จ
          </p>
          <p className="mt-2 text-4xl font-semibold tabular-nums text-[#236B43]">
            {completionRate}%
          </p>
          <p className="mt-1 text-xs text-[#9C968B]">
            ปิดจบแล้ว {completed} จาก {total} รายการ
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-6">
          <p className="text-xs font-medium text-[#7C766C]">
            สัดส่วนคำขอผ่าน LINE OA AI
          </p>
          <p className="mt-2 text-4xl font-semibold tabular-nums text-[#8C6D3F]">
            {lineShare}%
          </p>
          <p className="mt-1 text-xs text-[#9C968B]">
            ลดภาระการรับสายโทรศัพท์ที่ Front Desk
          </p>
        </div>

        <div className="rounded-2xl border border-[#DFC9A4] bg-[#FBF7EF] p-6">
          <p className="text-xs font-medium text-[#7A5B2A]">
            คะแนนความพึงพอใจ (CSAT)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-4xl font-semibold tabular-nums text-[#171A18]">
              {avgRating}
            </p>
            <Star className="h-6 w-6 fill-[#C6A26B] text-[#C6A26B]" />
          </div>
          <p className="mt-1 text-xs text-[#8C6D3F]">
            จากแขกที่ประเมิน {ratedTickets.length} รายการ
          </p>
        </div>
      </div>

      {/* Breakdown Bars */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* By Department */}
        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-6">
          <h3 className="text-sm font-semibold text-[#1C1B18]">
            แยกตามแผนกที่รับผิดชอบ
          </h3>
          <div className="mt-5 space-y-4">
            {departments.map((d) => (
              <div key={d.name}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-[#3D3A34]">{d.name}</span>
                  <span className="font-semibold tabular-nums text-[#1C1B18]">
                    {d.count} ({d.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F0EA]">
                  <div
                    className="h-full rounded-full bg-[#171A18] transition-all"
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Language */}
        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-6">
          <h3 className="text-sm font-semibold text-[#1C1B18]">
            แยกตามภาษาที่แขกใช้งาน (Multilingual)
          </h3>
          <div className="mt-5 space-y-4">
            {languages.map((l) => (
              <div key={l.code}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-[#3D3A34]">{l.label}</span>
                  <span className="font-semibold tabular-nums text-[#1C1B18]">
                    {l.count} ({l.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F0EA]">
                  <div
                    className="h-full rounded-full bg-[#C6A26B] transition-all"
                    style={{ width: `${l.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Priority */}
        <div className="rounded-2xl border border-[#E5DFD5] bg-white p-6">
          <h3 className="text-sm font-semibold text-[#1C1B18]">
            แยกตามระดับความเร่งด่วน
          </h3>
          <div className="mt-5 space-y-4">
            {priorities.map((p) => (
              <div key={p.key}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-medium text-[#3D3A34]">{p.label}</span>
                  <span className="font-semibold tabular-nums text-[#1C1B18]">
                    {p.count} ({p.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F0EA]">
                  <div
                    className={`h-full rounded-full transition-all ${p.color}`}
                    style={{ width: `${p.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Guest CSAT Ratings Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E5DFD5] bg-white shadow-[0_2px_12px_rgba(28,27,24,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] px-6 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A7B48]">
              Guest Feedback Log
            </p>
            <h3 className="mt-0.5 text-sm font-semibold text-[#1C1B18]">
              รายชื่อแขกที่ประเมินคะแนนความพึงพอใจ ({ratedTickets.length} รายการ)
            </h3>
          </div>
          {ratedTickets.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC9A4] bg-[#FBF7EF] px-3 py-1 text-xs font-semibold text-[#7A5B2A]">
              <Star className="h-3.5 w-3.5 fill-[#C6A26B] text-[#C6A26B]" />
              เฉลี่ย {avgRating} / 5.0
            </span>
          )}
        </div>

        {ratedTickets.length === 0 ? (
          <div className="flex h-36 flex-col items-center justify-center px-6 text-center text-xs text-[#9C968B]">
            <Star className="mb-2 h-7 w-7 text-[#DDD6C8]" />
            <p>ยังไม่มีรายการประเมินดาวจากแขก</p>
            <p className="mt-0.5">
              เมื่อแขกแตะให้คะแนน 1★–5★ บน LINE Flex Card รายชื่อจะแสดงที่นี่แบบ Real-time
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EFECE6] bg-[#FAF8F4] text-[11px] font-semibold uppercase tracking-wider text-[#7C766C]">
                  <th className="px-6 py-3">แขก / ห้องพัก</th>
                  <th className="px-4 py-3">โรงแรม</th>
                  <th className="px-4 py-3">แผนก &amp; รายการบริการ</th>
                  <th className="px-4 py-3">คะแนนประเมิน</th>
                  <th className="px-6 py-3 text-right">เวลา</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {ratedTickets.map((t) => {
                  const hotelName =
                    hotels.find((h) => h.id === t.hotel_id)?.short_name ??
                    t.hotel_id;
                  const score = t.rating ?? 0;
                  return (
                    <tr
                      key={t.id}
                      className="transition hover:bg-[#FAF8F4]/70"
                    >
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#1C1B18]">
                          {t.guest_name ? `คุณ ${t.guest_name}` : 'Guest (LINE OA)'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#7C766C]">
                          Room {t.room_number} •{' '}
                          <span className="font-mono">{t.id}</span>
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#4A463F]">
                        {hotelName}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-block rounded-md bg-[#F3F0EA] px-2 py-0.5 text-[10px] font-semibold text-[#4A463F]">
                          {t.department}
                        </span>
                        <p className="mt-1 font-medium text-[#1C1B18]">
                          {t.summary}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${
                                star <= score
                                  ? 'fill-[#C6A26B] text-[#C6A26B]'
                                  : 'text-[#E0DAD0]'
                              }`}
                            />
                          ))}
                          <span className="ml-1.5 font-semibold tabular-nums text-[#1C1B18]">
                            {score}/5
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-right text-[11px] text-[#7C766C]">
                        {formatDateTime(t.created_at)}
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
