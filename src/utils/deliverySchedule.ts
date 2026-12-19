export const DELIVERY_TIME_SLOTS = [
  { value: "10:00-11:00", startMinutes: 10 * 60 },
  { value: "13:00-14:00", startMinutes: 13 * 60 },
  { value: "16:00-17:00", startMinutes: 16 * 60 },
] as const;

export type DeliveryTimeSlot =
  (typeof DELIVERY_TIME_SLOTS)[number]["value"];

type DhakaDateTime = {
  date: string;
  seconds: number;
};

function getDhakaDateTime(now: Date): DhakaDateTime {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  const hour = Number(part("hour"));

  return {
    date: `${part("year")}-${part("month")}-${part("day")}`,
    seconds:
      hour * 3600 +
      Number(part("minute")) * 60 +
      Number(part("second")),
  };
}

function shiftDate(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

export function isValidCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function isDeliveryTimeSlot(
  value: unknown,
): value is DeliveryTimeSlot {
  return DELIVERY_TIME_SLOTS.some((slot) => slot.value === value);
}

export function validateDeliverySchedule(
  deliveryDate: unknown,
  deliveryTimeSlot: unknown,
  now = new Date(),
): string | null {
  if (
    !isValidCalendarDate(deliveryDate) ||
    !isDeliveryTimeSlot(deliveryTimeSlot)
  ) {
    return "সঠিক delivery date এবং time slot নির্বাচন করুন।";
  }

  const dhakaNow = getDhakaDateTime(now);
  const selectedSlot = DELIVERY_TIME_SLOTS.find(
    (slot) => slot.value === deliveryTimeSlot,
  );

  if (
    deliveryDate === dhakaNow.date &&
    selectedSlot &&
    selectedSlot.startMinutes * 60 - dhakaNow.seconds < 3600
  ) {
    return "নির্বাচিত time slot শুরুর অন্তত ১ ঘণ্টা আগে order করতে হবে।";
  }

  const earliestDate = dhakaNow.date;
  const latestDate = shiftDate(dhakaNow.date, 5);

  if (deliveryDate < earliestDate || deliveryDate > latestDate) {
    return "আজ থেকে পরবর্তী ৫ দিনের মধ্যে delivery date নির্বাচন করুন।";
  }

  return null;
}
