import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS, OPENING_HOURS } from '../data/cafeData';
import {
  calculateOrderTotals,
  computeCupScrollPose,
  filterMenuItems,
  formatCurrency,
  getCafeOpenStatus,
  upsertCartItem,
  validateOrderForm,
} from './cafeLogic';

test('computeCupScrollPose maps scroll bounds to smooth orbit and tilt', () => {
  const start = computeCupScrollPose(0, 950);
  assert.equal(start.progress, 0);
  assert.equal(start.rotationY, 0);
  assert.ok(start.rotationX >= 0.1 && start.rotationX <= 0.82);

  const mid = computeCupScrollPose(475, 950);
  assert.equal(mid.progress, 0.5);
  assert.ok(Math.abs(mid.rotationY - Math.PI) < 1e-9);
  assert.ok(mid.elevationY > 0);

  const clamped = computeCupScrollPose(2500, 950);
  assert.equal(clamped.progress, 1);
  assert.ok(Math.abs(clamped.rotationY - Math.PI * 2) < 1e-9);
});

test('upsertCartItem adds, increments, decrements, and removes items', () => {
  const latte = MENU_ITEMS[0];
  const knot = MENU_ITEMS[2];

  let cart = upsertCartItem([], latte, 1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);

  cart = upsertCartItem(cart, latte, 1);
  assert.equal(cart[0].quantity, 2);

  cart = upsertCartItem(cart, knot, 1);
  assert.equal(cart.length, 2);

  cart = upsertCartItem(cart, latte, -2);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].item.id, knot.id);
});

test('calculateOrderTotals computes subtotal, 8.5% tax, and itemCount accurately', () => {
  const latte = MENU_ITEMS[0]; // $6.25
  const totals = calculateOrderTotals([{ item: latte, quantity: 1 }]);
  assert.equal(totals.itemCount, 1);
  assert.equal(totals.subtotal, 6.25);
  assert.equal(totals.tax, 0.53);
  assert.equal(totals.total, 6.78);
  assert.equal(formatCurrency(totals.total), '$6.78');
});

test('filterMenuItems filters by category and returns all on All', () => {
  const all = filterMenuItems(MENU_ITEMS, 'All');
  assert.equal(all.length, MENU_ITEMS.length);

  const bakery = filterMenuItems(MENU_ITEMS, 'Bakery');
  assert.equal(bakery.length, 3);
  assert.ok(bakery.every((item) => item.category === 'Bakery'));
});

test('validateOrderForm rejects missing fields or empty cart and accepts valid input', () => {
  const invalid = validateOrderForm(
    { customerName: '', phoneOrEmail: 'bad', pickupTime: 'In 15 minutes' },
    0
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.cart);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phoneOrEmail);

  const validEmail = validateOrderForm(
    {
      customerName: 'Clara Vance',
      phoneOrEmail: 'clara@example.com',
      pickupTime: 'In 15 minutes',
    },
    1
  );
  assert.equal(validEmail.valid, true);
  assert.deepEqual(validEmail.errors, {});

  const validPhone = validateOrderForm(
    {
      customerName: 'Sam',
      phoneOrEmail: '(503) 555-0194',
      pickupTime: 'In 30 minutes',
    },
    2
  );
  assert.equal(validPhone.valid, true);
});

test('getCafeOpenStatus resolves open, pre-open, and after-hours states', () => {
  // Monday 10:30 AM local -> Open
  const mondayMorning = new Date(2026, 11, 7, 10, 30, 0);
  const openResult = getCafeOpenStatus(OPENING_HOURS, mondayMorning);
  assert.equal(openResult.isOpen, true);
  assert.equal(openResult.label, 'Open Now');
  assert.equal(openResult.detail, 'Closes at 6:00 PM');
  assert.equal(openResult.currentDayIndex, 1);

  // Monday 8:00 PM local -> Closed, opens Tue at 7:00 AM
  const mondayEvening = new Date(2026, 11, 7, 20, 0, 0);
  const closedResult = getCafeOpenStatus(OPENING_HOURS, mondayEvening);
  assert.equal(closedResult.isOpen, false);
  assert.equal(closedResult.label, 'Closed');
  assert.equal(closedResult.detail, 'Opens Tue at 7:00 AM');
});
