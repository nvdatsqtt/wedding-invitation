export interface CalendarCell {
  day: number | null;
  isWeddingDay: boolean;
}

export interface WeddingCalendarData {
  year: number;
  month: number; // 1..12
  weddingDay: number;
  headerLabel: string;
  heroDateLabel: string;
  weekdays: readonly string[];
  cells: CalendarCell[];
}

const ISO_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/**
 * Sinh dữ liệu lưới lịch tháng từ chuỗi ngày YYYY-MM-DD, bắt đầu tuần từ Thứ 2 (Mon -> Sun).
 * @param isoDate Chuỗi ngày cưới định dạng YYYY-MM-DD (nếu không hợp lệ sẽ fallback về 2026-05-28).
 * @returns Cấu trúc lịch tháng gồm tiêu đề, nhãn thứ và danh sách các ô ngày đánh dấu ngày cưới.
 */
export function buildWeddingCalendar(isoDate: string): WeddingCalendarData {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  let year = 2026;
  let month = 5;
  let weddingDay = 28;

  if (match) {
    const parsedYear = Number(match[1]);
    const parsedMonth = Number(match[2]);
    const parsedDay = Number(match[3]);
    const probe = new Date(Date.UTC(parsedYear, parsedMonth - 1, parsedDay));
    // Kiểm tra ngày thực sự tồn tại trên lịch Dương (tránh 30/02 bị tràn sang tháng 3)
    if (
      probe.getUTCFullYear() === parsedYear &&
      probe.getUTCMonth() + 1 === parsedMonth &&
      probe.getUTCDate() === parsedDay
    ) {
      year = parsedYear;
      month = parsedMonth;
      weddingDay = parsedDay;
    }
  }

  const firstDayUtc = new Date(Date.UTC(year, month - 1, 1));
  // Đổi chỉ số getUTCDay() (0=CN..6=T7) sang chuẩn bắt đầu từ Thứ 2 (0=Mon..6=Sun)
  const leadingEmptyCount = (firstDayUtc.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < leadingEmptyCount; i++) {
    cells.push({ day: null, isWeddingDay: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      day,
      isWeddingDay: day === weddingDay,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: null, isWeddingDay: false });
  }

  const mm = String(month).padStart(2, "0");
  const dd = String(weddingDay).padStart(2, "0");

  return {
    year,
    month,
    weddingDay,
    headerLabel: `Tháng ${mm}.${year}`,
    heroDateLabel: `${dd}.${mm}.${year}`,
    weekdays: ISO_WEEKDAYS,
    cells,
  };
}
