import type {
  MenuCategory,
  MenuItem,
  OpeningHourRow,
} from '../data/cafeData';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface OrderFormValues {
  customerName: string;
  phoneOrEmail: string;
  pickupTime: string;
  notes?: string;
}

export interface OrderTotals {
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
}

export interface CupScrollPose {
  rotationY: number;
  rotationX: number;
  elevationY: number;
  progress: number;
}

export interface CafeOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
  currentDayIndex: number;
}

const TAX_RATE = 0.085;

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computeCupScrollPose(
  scrollY: number,
  scrollRangePx: number
): CupScrollPose {
  const safeRange = scrollRangePx > 0 ? scrollRangePx : 1;
  const progress = Math.min(1, Math.max(0, scrollY / safeRange));
  return {
    rotationY: progress * Math.PI * 2,
    rotationX: 0.28 - progress * 0.12,
    elevationY: Math.sin(progress * Math.PI) * 0.08,
    progress,
  };
}

export function calculateOrderTotals(cart: CartItem[]): OrderTotals {
  let subtotal = 0;
  let itemCount = 0;
  for (const entry of cart) {
    if (entry.quantity > 0) {
      subtotal += entry.item.price * entry.quantity;
      itemCount += entry.quantity;
    }
  }
  const roundedSubtotal = roundCurrency(subtotal);
  const tax = roundCurrency(roundedSubtotal * TAX_RATE);
  const total = roundCurrency(roundedSubtotal + tax);
  return {
    subtotal: roundedSubtotal,
    tax,
    total,
    itemCount,
  };
}

export function upsertCartItem(
  cart: CartItem[],
  item: MenuItem,
  delta: number
): CartItem[] {
  const index = cart.findIndex((entry) => entry.item.id === item.id);
  if (index === -1) {
    if (delta <= 0) return cart;
    return [...cart, { item, quantity: delta }];
  }

  const nextQty = cart[index].quantity + delta;
  if (nextQty <= 0) {
    return cart.filter((entry) => entry.item.id !== item.id);
  }

  return cart.map((entry, idx) =>
    idx === index ? { ...entry, quantity: nextQty } : entry
  );
}

export function filterMenuItems(
  items: MenuItem[],
  category: MenuCategory
): MenuItem[] {
  if (category === 'All') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function validateOrderForm(
  form: OrderFormValues,
  itemCount: number
): {
  valid: boolean;
  errors: Partial<Record<keyof OrderFormValues | 'cart', string>>;
} {
  const errors: Partial<Record<keyof OrderFormValues | 'cart', string>> = {};

  if (itemCount <= 0) {
    errors.cart = 'Please add at least one item to your pickup bag.';
  }

  if (!form.customerName.trim() || form.customerName.trim().length < 2) {
    errors.customerName = 'Please enter a name for your cup.';
  }

  const contact = form.phoneOrEmail.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const digits = contact.replace(/\D/g, '');
  const isPhone =
    /^\+?[\d\s().-]{7,}$/.test(contact) && digits.length >= 7 && digits.length <= 15;

  if (!contact || (!isEmail && !isPhone)) {
    errors.phoneOrEmail = 'Enter a valid email address or 7+ digit phone number.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

function formatHourMinute(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minStr = String(minute).padStart(2, '0');
  return `${hour12}:${minStr} ${period}`;
}

export function getCafeOpenStatus(
  hours: OpeningHourRow[],
  now: Date = new Date()
): CafeOpenStatus {
  const currentDayIndex = now.getDay();
  const todayRow = hours.find((row) => row.dayIndex === currentDayIndex);

  if (!todayRow) {
    return {
      isOpen: false,
      label: 'Closed',
      detail: 'Check weekly schedule',
      currentDayIndex,
    };
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = todayRow.openHour * 60 + todayRow.openMinute;
  const closeMinutes = todayRow.closeHour * 60 + todayRow.closeMinute;

  if (nowMinutes >= openMinutes && nowMinutes < closeMinutes) {
    return {
      isOpen: true,
      label: 'Open Now',
      detail: `Closes at ${formatHourMinute(todayRow.closeHour, todayRow.closeMinute)}`,
      currentDayIndex,
    };
  }

  if (nowMinutes < openMinutes) {
    return {
      isOpen: false,
      label: 'Closed',
      detail: `Opens today at ${formatHourMinute(todayRow.openHour, todayRow.openMinute)}`,
      currentDayIndex,
    };
  }

  const nextDayIndex = (currentDayIndex + 1) % 7;
  const nextRow = hours.find((row) => row.dayIndex === nextDayIndex);
  if (nextRow) {
    return {
      isOpen: false,
      label: 'Closed',
      detail: `Opens ${nextRow.shortDay} at ${formatHourMinute(nextRow.openHour, nextRow.openMinute)}`,
      currentDayIndex,
    };
  }

  return {
    isOpen: false,
    label: 'Closed',
    detail: 'Opens tomorrow morning',
    currentDayIndex,
  };
}
