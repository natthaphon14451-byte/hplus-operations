import { useState, useEffect } from 'react';
import liff from '@line/liff';
import {
  Building2,
  DoorOpen,
  User,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { supabase, LINE_LIFF_ID } from '../lib/supabase';
import { HotelRow } from '../types';

export default function GuestCheckinView() {
  const [hotels, setHotels] = useState<HotelRow[]>([]);
  const [hotelId, setHotelId] = useState('hplus-bkk');
  const [roomNumber, setRoomNumber] = useState('');
  const [guestName, setGuestName] = useState('');

  const [lineUserId, setLineUserId] = useState<string>('');
  const [linePicture, setLinePicture] = useState<string>('');
  const [isInLineApp, setIsInLineApp] = useState(false);
  const [isExistingGuest, setIsExistingGuest] = useState(false);

  const [isInitializing, setIsInitializing] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        // 1. Load H+ properties from Supabase
        const { data: hotelData, error: hotelErr } = await supabase
          .from('hotels')
          .select('*')
          .order('name', { ascending: true });

        if (!hotelErr && hotelData && active) {
          setHotels(hotelData as HotelRow[]);
          if (hotelData.length > 0) {
            setHotelId((prev) => prev || (hotelData[0] as HotelRow).id);
          }
        }

        // 2. Initialize LINE LIFF (or fallback ?uid= query param)
        const params = new URLSearchParams(window.location.search);
        let resolvedUserId = params.get('uid') || '';
        let displayName = '';

        if (LINE_LIFF_ID) {
          await liff.init({ liffId: LINE_LIFF_ID });
          if (!active) return;

          setIsInLineApp(liff.isInClient());

          if (!liff.isLoggedIn()) {
            liff.login();
            return;
          }

          const profile = await liff.getProfile();
          resolvedUserId = profile.userId;
          displayName = profile.displayName || '';
          if (active && profile.pictureUrl) {
            setLinePicture(profile.pictureUrl);
          }
        }

        if (active && resolvedUserId) {
          setLineUserId(resolvedUserId);

          // 3. Check if guest already registered before (allows editing room/hotel)
          const { data: existing } = await supabase
            .from('guest_sessions')
            .select('hotel_id, room_number, guest_name')
            .eq('line_user_id', resolvedUserId)
            .maybeSingle();

          if (existing && active) {
            setIsExistingGuest(true);
            if (existing.hotel_id) setHotelId(existing.hotel_id);
            if (existing.room_number) setRoomNumber(existing.room_number);
            if (existing.guest_name) {
              setGuestName(existing.guest_name);
            } else if (displayName) {
              setGuestName(displayName);
            }
          } else if (displayName && active) {
            setGuestName(displayName);
          }
        }
      } catch (err) {
        if (active) {
          const msg =
            err instanceof Error
              ? err.message
              : 'ไม่สามารถเชื่อมต่อ LINE LIFF ได้';
          setErrorMsg(msg);
        }
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, []);

  const selectedHotel = hotels.find((h) => h.id === hotelId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber.trim() || !guestName.trim() || isSaving) return;

    if (!lineUserId) {
      setErrorMsg(
        'กรุณาเปิดหน้านี้ผ่านแอป LINE ของ Hotel Plus Concierge เพื่อให้ระบบผูกกับบัญชี LINE ของท่านโดยอัตโนมัติ',
      );
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.from('guest_sessions').upsert(
        {
          line_user_id: lineUserId,
          hotel_id: hotelId,
          room_number: roomNumber.trim(),
          guest_name: guestName.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'line_user_id' },
      );

      if (error) throw error;

      // Optionally notify in LINE chat when inside LINE app
      if (isInLineApp) {
        try {
          await liff.sendMessages([
            {
              type: 'text',
              text: `ลงทะเบียนห้องพักเรียบร้อยครับ (คุณ${guestName.trim()} • ห้อง ${roomNumber.trim()})`,
            },
          ]);
        } catch {
          // Ignore if chat_message.write scope is not enabled
        }
      }

      setIsSuccess(true);
    } catch (err) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง';
      setErrorMsg(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseLiff = () => {
    if (isInLineApp) {
      liff.closeWindow();
    } else {
      window.close();
    }
  };

  if (isInitializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F4EF] px-6 text-[#1C1B18]">
        <Loader2 className="h-7 w-7 animate-spin text-[#C6A26B]" />
        <p className="mt-3 text-xs font-medium text-[#7C766C]">
          กำลังเชื่อมต่อ H+ Guest Concierge...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F4EF] px-4 py-8 text-[#1C1B18]">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E5DFD5] bg-white shadow-[0_12px_40px_rgba(23,26,24,0.08)]">
        {/* Luxury Hospitality Header */}
        <div className="relative bg-[#171A18] px-7 py-7 text-center text-[#F6F4EF]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-[#C6A26B]/60 bg-white p-1.5 shadow-md">
            <img
              src="/hplus-logo.png"
              alt="H+ Hotel Plus"
              className="h-full w-full object-contain"
            />
          </div>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C6A26B]">
            H+ Hotel Plus • Guest Check-in
          </p>
          <h1 className="mt-1 font-serif-display text-xl font-semibold text-white">
            {isExistingGuest ? 'อัปเดตข้อมูลห้องพัก' : 'ลงทะเบียนห้องพักก่อนใช้งาน'}
          </h1>
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#C6A26B]" />
        </div>

        <div className="px-7 py-6">
          {isSuccess ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF7F1] text-[#236B43]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="mt-4 font-serif-display text-xl font-semibold text-[#1C1B18]">
                ลงทะเบียนเรียบร้อยแล้ว
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6F6B63]">
                ยินดีต้อนรับคุณ{' '}
                <strong className="text-[#1C1B18]">{guestName}</strong> เข้าสู่{' '}
                <strong className="text-[#1C1B18]">
                  {selectedHotel?.short_name || hotelId}
                </strong>{' '}
                ห้อง <strong className="text-[#1C1B18]">{roomNumber}</strong>
              </p>

              <div className="mt-5 rounded-2xl border border-[#EAE4DA] bg-[#FAF8F4] p-4 text-left text-xs text-[#4A463F]">
                <p className="font-semibold text-[#8C6D3F]">
                  พร้อมใช้งานทุกบริการผ่าน LINE ทันที:
                </p>
                <p className="mt-1 leading-relaxed">
                  ท่านสามารถกลับไปแตะปุ่มเมนูบริการโรงแรม (ขอผ้าเช็ดตัว,
                  Late Check-out, แจ้งซ่อม, เช็กสถานะ) ได้โดยไม่ต้องแจ้งเลขห้องซ้ำอีกครับ
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseLiff}
                className="mt-6 w-full rounded-xl bg-[#171A18] py-3 text-sm font-semibold text-[#F6F4EF] transition hover:bg-[#2A302C]"
              >
                กลับไปหน้าแชท LINE
              </button>
            </div>
          ) : (
            <>
              {linePicture && (
                <div className="mb-5 flex items-center gap-3 rounded-2xl border border-[#EFECE6] bg-[#FAF8F4] px-3.5 py-2.5">
                  <img
                    src={linePicture}
                    alt="LINE Profile"
                    className="h-9 w-9 rounded-full border border-[#C6A26B]/40 object-cover"
                  />
                  <div className="text-xs">
                    <p className="font-semibold text-[#1C1B18]">
                      เชื่อมต่อบัญชี LINE แล้ว
                    </p>
                    <p className="text-[11px] text-[#7C766C]">
                      กรอกข้อมูลครั้งเดียว ใช้งานได้ทุกเมนูตลอดการเข้าพัก
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D3A34]">
                    <Building2 className="h-3.5 w-3.5 text-[#9A7B48]" />
                    <span>โรงแรมที่เข้าพัก (Property)</span>
                  </label>
                  <select
                    value={hotelId}
                    onChange={(e) => setHotelId(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B18] outline-none transition focus:border-[#C6A26B] focus:bg-white"
                  >
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D3A34]">
                    <DoorOpen className="h-3.5 w-3.5 text-[#9A7B48]" />
                    <span>หมายเลขห้องพัก (Room Number) *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="เช่น 402, 508, 1205"
                    className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B18] outline-none transition focus:border-[#C6A26B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D3A34]">
                    <User className="h-3.5 w-3.5 text-[#9A7B48]" />
                    <span>ชื่อเล่นของท่าน (Guest Nickname) *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="เช่น ก๋วยเตี๋ยว, Mint, Alex"
                    className="w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1C1B18] outline-none transition focus:border-[#C6A26B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#171A18] py-3 text-sm font-semibold text-[#F6F4EF] transition hover:bg-[#2A302C] disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#E5C996]" />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <span>
                      {isExistingGuest
                        ? 'บันทึกการเปลี่ยนแปลง'
                        : 'ยืนยันลงทะเบียนเข้าพัก'}
                    </span>
                  )}
                </button>
              </form>

              <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-[#EFECE6] pt-4 text-[11px] text-[#8E887D]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#236B43]" />
                <span>ข้อมูลใช้เพื่ออำนวยความสะดวกตลอดการเข้าพักเท่านั้น</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
