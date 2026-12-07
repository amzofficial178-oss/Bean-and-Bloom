import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { MENU_ITEMS, PICKUP_SLOTS, type MenuItem } from '../data/cafeData';
import {
  calculateOrderTotals,
  formatCurrency,
  validateOrderForm,
  type CartItem,
  type OrderFormValues,
} from '../utils/cafeLogic';

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (item: MenuItem, delta: number) => void;
  onClearCart: () => void;
}

interface ConfirmedReceipt {
  orderNumber: string;
  customerName: string;
  pickupTime: string;
  total: number;
  itemCount: number;
}

export function OrderDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onClearCart,
}: OrderDrawerProps) {
  const [form, setForm] = useState<OrderFormValues>({
    customerName: '',
    phoneOrEmail: '',
    pickupTime: PICKUP_SLOTS[0],
    notes: '',
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof OrderFormValues | 'cart', string>>
  >({});
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  const totals = calculateOrderTotals(cart);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickSuggestions = MENU_ITEMS.slice(0, 3);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateOrderForm(form, totals.itemCount);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const orderNum = `BB-${String(1042 + ((totals.itemCount * 37) % 8900))}`;
    setReceipt({
      orderNumber: orderNum,
      customerName: form.customerName.trim(),
      pickupTime: form.pickupTime,
      total: totals.total,
      itemCount: totals.itemCount,
    });
    setErrors({});
    onClearCart();
  };

  const handleStartNewOrder = () => {
    setReceipt(null);
    setForm({
      customerName: '',
      phoneOrEmail: '',
      pickupTime: PICKUP_SLOTS[0],
      notes: '',
    });
    setErrors({});
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A1A11]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF6F0] text-[#2A1A11] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A1A11]/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag
              className="h-5 w-5 text-[#8B4A24]"
              aria-hidden="true"
            />
            <h2
              id="order-drawer-title"
              className="font-display text-xl font-medium"
            >
              Counter Pickup Order
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order drawer"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5C4334] transition-colors hover:bg-[#E7DCCE]/60 hover:text-[#2A1A11] focus-visible:outline-2 focus-visible:outline-[#8B4A24] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {receipt ? (
            <div
              data-testid="order-confirmed"
              className="rounded-2xl border border-[#2A1A11]/10 bg-[#F2EAE0] p-6"
            >
              <div className="flex items-center gap-2.5 text-[#6D3719]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm font-semibold">
                  Order #{receipt.orderNumber} Confirmed
                </span>
              </div>
              <h3 className="font-display mt-3 text-2xl font-medium text-[#2A1A11]">
                We are pulling your shots, {receipt.customerName}.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5C4334]">
                Your {receipt.itemCount}{' '}
                {receipt.itemCount === 1 ? 'item' : 'items'} will be waiting at
                the Hawthorne pickup shelf{' '}
                <strong className="font-semibold text-[#2A1A11]">
                  {receipt.pickupTime}
                </strong>
                .
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-[#2A1A11]/10 pt-4 text-sm">
                <span className="text-[#5C4334]">Total Charged at Counter</span>
                <span className="tabular-nums font-semibold text-[#2A1A11]">
                  {formatCurrency(receipt.total)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleStartNewOrder}
                className="mt-6 w-full min-h-[42px] rounded-lg bg-[#8B4A24] px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6D3719] cursor-pointer"
              >
                Start Another Order
              </button>
            </div>
          ) : (
            <>
              {cart.length === 0 ? (
                <div className="rounded-xl border border-[#2A1A11]/10 bg-[#F2EAE0]/70 p-5">
                  <p className="text-sm font-medium text-[#2A1A11]">
                    Your pickup bag is empty.
                  </p>
                  <p className="mt-1 text-xs text-[#5C4334]">
                    Add a signature drink or pastry below, or browse the full
                    menu.
                  </p>
                  <div className="mt-4 divide-y divide-[#2A1A11]/10">
                    {quickSuggestions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#2A1A11]">
                            {item.name}
                          </p>
                          <p className="tabular-nums text-xs text-[#5C4334]">
                            {formatCurrency(item.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateQty(item, 1);
                            setErrors((prev) => ({ ...prev, cart: undefined }));
                          }}
                          className="min-h-[36px] rounded-lg border border-[#2A1A11]/15 bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#2A1A11] transition-colors hover:bg-[#E7DCCE] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[#2A1A11]/10">
                  {cart.map(({ item, quantity }) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-[#2A1A11]">
                          {item.name}
                        </p>
                        <p className="tabular-nums mt-0.5 text-xs text-[#5C4334]">
                          {formatCurrency(item.price)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#2A1A11]/15 text-[#2A1A11] hover:bg-[#E7DCCE]/70 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="tabular-nums w-6 text-center text-sm font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#2A1A11]/15 text-[#2A1A11] hover:bg-[#E7DCCE]/70 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item, -quantity)}
                          aria-label={`Remove ${item.name}`}
                          className="ml-1 flex h-8 w-8 items-center justify-center rounded-md text-[#7B5E4B] hover:bg-[#E7DCCE]/70 hover:text-[#2A1A11] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {errors.cart && (
                <p role="alert" className="mt-3 text-xs font-medium text-red-800">
                  {errors.cart}
                </p>
              )}

              {/* Totals Breakdown */}
              <div className="mt-6 space-y-2 border-t border-[#2A1A11]/10 pt-4 text-sm">
                <div className="flex justify-between text-[#5C4334]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5C4334]">
                  <span>Estimated Tax</span>
                  <span className="tabular-nums">
                    {formatCurrency(totals.tax)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-base font-semibold text-[#2A1A11]">
                  <span>Total</span>
                  <span className="tabular-nums" data-testid="order-total">
                    {formatCurrency(totals.total)}
                  </span>
                </div>
              </div>

              {/* Pickup Details Form */}
              <form
                id="pickup-order-form"
                onSubmit={handleSubmit}
                noValidate
                className="mt-6 space-y-4 border-t border-[#2A1A11]/10 pt-6"
              >
                <div>
                  <label
                    htmlFor="order-customer-name"
                    className="block text-xs font-semibold text-[#2A1A11]"
                  >
                    Name for Cup
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    value={form.customerName}
                    onChange={(e) => {
                      setForm({ ...form, customerName: e.target.value });
                      setErrors((prev) => ({
                        ...prev,
                        customerName: undefined,
                      }));
                    }}
                    placeholder="e.g. Maya Lin"
                    className="mt-1.5 w-full rounded-lg border border-[#2A1A11]/15 bg-white px-3.5 py-2.5 text-sm text-[#2A1A11] placeholder:text-[#9A8270] focus:border-[#8B4A24] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-red-800">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="order-contact"
                    className="block text-xs font-semibold text-[#2A1A11]"
                  >
                    Phone or Email
                  </label>
                  <input
                    id="order-contact"
                    type="text"
                    value={form.phoneOrEmail}
                    onChange={(e) => {
                      setForm({ ...form, phoneOrEmail: e.target.value });
                      setErrors((prev) => ({
                        ...prev,
                        phoneOrEmail: undefined,
                      }));
                    }}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#2A1A11]/15 bg-white px-3.5 py-2.5 text-sm text-[#2A1A11] placeholder:text-[#9A8270] focus:border-[#8B4A24] focus:outline-none"
                  />
                  {errors.phoneOrEmail && (
                    <p className="mt-1 text-xs text-red-800">
                      {errors.phoneOrEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="order-pickup-time"
                    className="block text-xs font-semibold text-[#2A1A11]"
                  >
                    Pickup Window
                  </label>
                  <select
                    id="order-pickup-time"
                    value={form.pickupTime}
                    onChange={(e) =>
                      setForm({ ...form, pickupTime: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#2A1A11]/15 bg-white px-3.5 py-2.5 text-sm text-[#2A1A11] focus:border-[#8B4A24] focus:outline-none"
                  >
                    {PICKUP_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="order-notes"
                    className="block text-xs font-semibold text-[#2A1A11]"
                  >
                    Milk or Espresso Notes (Optional)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    value={form.notes || ''}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Extra hot, light ice, decaf shot..."
                    className="mt-1.5 w-full rounded-lg border border-[#2A1A11]/15 bg-white px-3.5 py-2.5 text-sm text-[#2A1A11] placeholder:text-[#9A8270] focus:border-[#8B4A24] focus:outline-none"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer Submit Action */}
        {!receipt && (
          <div className="border-t border-[#2A1A11]/10 bg-[#F2EAE0]/70 px-6 py-4">
            <button
              type="submit"
              form="pickup-order-form"
              className="w-full min-h-[46px] rounded-lg bg-[#8B4A24] px-5 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6D3719] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B4A24] cursor-pointer"
            >
              Place Pickup Order · {formatCurrency(totals.total)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
