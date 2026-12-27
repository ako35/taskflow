// Aylık tekrarlayan hatırlatıcıların tarih hesabı.
// Türkiye 2016'dan beri yıl boyu UTC+3; yaz saati geçişi yok.
const TURKEY_OFFSET_MS = 3 * 60 * 60 * 1000;

function toTurkeyClock(date: Date) {
  // Dönen Date'in UTC alanları Türkiye saatini gösterir.
  return new Date(date.getTime() + TURKEY_OFFSET_MS);
}

export function getTurkeyMonthDay(date: Date) {
  return toTurkeyClock(date).getUTCDate();
}

/**
 * `remindAt` ile aynı saatte, ayın `monthDay` gününe denk gelen ve `after`'dan
 * sonraki ilk zamanı döndürür. Ayda o gün yoksa ayın son günü kullanılır;
 * asıl gün ayrıca saklandığı için 31'i, şubattan sonra yine 31 olur.
 */
export function getNextMonthlyReminder(
  remindAt: Date,
  monthDay: number,
  after: Date,
) {
  const start = toTurkeyClock(remindAt);
  const target = toTurkeyClock(after);
  // Çok eski bir tarihte bile döngü en fazla birkaç adım sürsün.
  const monthsBehind =
    (target.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (target.getUTCMonth() - start.getUTCMonth());

  for (let offset = Math.max(0, monthsBehind); ; offset += 1) {
    const year = start.getUTCFullYear();
    const month = start.getUTCMonth() + offset;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const candidate = new Date(
      Date.UTC(
        year,
        month,
        Math.min(monthDay, lastDay),
        start.getUTCHours(),
        start.getUTCMinutes(),
        start.getUTCSeconds(),
      ) - TURKEY_OFFSET_MS,
    );

    if (candidate.getTime() > after.getTime()) {
      return candidate;
    }
  }
}

type ReminderState = {
  remindAt: Date | null;
  remindMonthly: boolean;
  remindMonthDay: number | null;
};

/**
 * Kullanıcının girdiği hatırlatıcıyı kaydedilecek hâle getirir. Aylık tekrarda
 * geçmiş bir tarih girilirse bildirim üretmek yerine sıradaki aya alınır.
 */
export function normalizeReminder(
  remindAt: Date | null,
  remindMonthly: boolean,
  now: Date,
): ReminderState {
  if (!remindAt || !remindMonthly) {
    return { remindAt, remindMonthly: false, remindMonthDay: null };
  }

  const remindMonthDay = getTurkeyMonthDay(remindAt);
  return {
    remindAt:
      remindAt.getTime() > now.getTime()
        ? remindAt
        : getNextMonthlyReminder(remindAt, remindMonthDay, now),
    remindMonthly: true,
    remindMonthDay,
  };
}
