export interface SeasonalMailTheme {
  name: 'default' | 'tet' | 'christmas' | 'mid-autumn' | 'valentine' | 'easter';
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  borderColor: string;
  badgeLabel: string;
  greeting: string;
}

function getChineseLunarParts(
  date: Date,
): { month: number; day: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-chinese', {
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date);
    const monthStr = parts.find((p) => p.type === 'month')?.value ?? '';
    const dayStr = parts.find((p) => p.type === 'day')?.value ?? '';
    const month = parseInt(monthStr.replace(/\D/g, ''), 10);
    const day = parseInt(dayStr.replace(/\D/g, ''), 10);
    if (!Number.isFinite(month) || !Number.isFinite(day)) return null;
    return { month, day };
  } catch {
    return null;
  }
}

export function getSeasonalMailTheme(now = new Date()): SeasonalMailTheme {
  const lunar = getChineseLunarParts(now);

  if (
    lunar &&
    ((lunar.month === 12 && lunar.day >= 23) ||
      (lunar.month === 1 && lunar.day <= 10))
  ) {
    return {
      name: 'tet',
      primaryColor: '#7c2d23',
      accentColor: '#c9a461',
      bgColor: '#f9f4eb',
      borderColor: '#e6d7bd',
      badgeLabel: 'TẾT CỔ TRUYỀN · THIÊN PHÚC',
      greeting:
        'Chúc mừng năm mới An Khang Thịnh Vượng! Cảm ơn bạn đã chọn trầm hương Thiên Phúc cho mùa xuân sum vầy. / Happy Lunar New Year from Thiên Phúc.',
    };
  }

  if (lunar && lunar.month === 8 && lunar.day >= 1 && lunar.day <= 16) {
    return {
      name: 'mid-autumn',
      primaryColor: '#7a4a21',
      accentColor: '#c99b49',
      bgColor: '#faf5ea',
      borderColor: '#e5d4b3',
      badgeLabel: 'TẾT TRUNG THU · THIÊN PHÚC',
      greeting:
        'Chúc bạn mùa Trung Thu đoàn viên ấm áp bên tách trà và làn hương trầm. / Wishing you a peaceful Mid-Autumn Festival.',
    };
  }

  const m = now.getMonth();
  const d = now.getDate();

  if (m === 11 && d >= 15 && d <= 26) {
    return {
      name: 'christmas',
      primaryColor: '#284636',
      accentColor: '#c49e5d',
      bgColor: '#f6f5ef',
      borderColor: '#d4dbcf',
      badgeLabel: 'GIÁNG SINH AN LÀNH · THIÊN PHÚC',
      greeting:
        'Giáng Sinh An Lành! Cảm ơn bạn đã chọn hương trầm Thiên Phúc cho không gian ấm áp mùa lễ. / Merry Christmas from Thiên Phúc.',
    };
  }

  if (m === 1 && d >= 10 && d <= 15) {
    return {
      name: 'valentine',
      primaryColor: '#7c3845',
      accentColor: '#c49a7c',
      bgColor: '#faf4f2',
      borderColor: '#e6d3d0',
      badgeLabel: 'MÙA YÊU THƯƠNG · THIÊN PHÚC',
      greeting:
        'Cảm ơn bạn đã gửi trao món quà an yên từ Thiên Phúc. / Warm wishes from Thiên Phúc.',
    };
  }

  if ((m === 2 && d >= 25) || (m === 3 && d <= 10)) {
    return {
      name: 'easter',
      primaryColor: '#3f5946',
      accentColor: '#b99863',
      bgColor: '#f7f6ef',
      borderColor: '#d8ddd2',
      badgeLabel: 'HƯƠNG XUÂN THANH TỊNH · THIÊN PHÚC',
      greeting:
        'Chúc bạn những ngày xuân thật nhẹ nhàng và bình an. / Wishing you a peaceful spring.',
    };
  }

  return {
    name: 'default',
    primaryColor: '#34473b',
    accentColor: '#b99863',
    bgColor: '#f8f5ee',
    borderColor: '#ddd5c7',
    badgeLabel: 'THIÊN PHÚC · TRẦM HƯƠNG VIỆT',
    greeting:
      'Cảm ơn bạn đã tin chọn trầm hương Thiên Phúc. / Thank you for choosing Thiên Phúc Agarwood.',
  };
}
