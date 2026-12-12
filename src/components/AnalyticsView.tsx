import { Star } from 'lucide-react';
import { TicketRow } from '../types';

interface AnalyticsViewProps {
  tickets: TicketRow[];
}

export default function AnalyticsView({ tickets }: AnalyticsViewProps) {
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
    </div>
  );
}
