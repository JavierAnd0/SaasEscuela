'use strict';

const mockPeriod = { current: null };
jest.mock('../../infrastructure/database/knex/config', () => {
  const query = { where: () => query, select: () => query, first: async () => mockPeriod.current };
  return Object.assign(() => query, { raw: jest.fn() });
});

const db = require('../../infrastructure/database/knex/config');
const { requireOpenPeriod, requireGradeWindow } = require('../../presentation/middlewares/requireOpenPeriod.middleware');
const { todayInColombia } = require('../../domain/shared/today');

async function run(middleware, period) {
  mockPeriod.current = period && { id: 'p1', name: 'Primer Período', is_closed: false, ...period };
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const next = jest.fn();
  await middleware({ body: { periodId: 'p1' }, schoolId: 's1' }, res, next);
  return next.mock.calls.length ? 'pasa' : res.json.mock.calls[0][0].code;
}

beforeAll(() => jest.useFakeTimers().setSystemTime(new Date('2026-03-27T15:00:00Z')));
afterAll(() => jest.useRealTimers());

test.each([
  [requireOpenPeriod,  'start_date',       'end_date',          'PERIOD_NOT_STARTED',    'PERIOD_ENDED'],
  [requireGradeWindow, 'grades_open_from', 'grades_open_until', 'GRADE_WINDOW_NOT_OPEN', 'GRADE_WINDOW_CLOSED'],
])('%p bloquea fuera de las fechas e incluye el primer y el último día', async (mw, from, until, early, late) => {
  expect(await run(mw, { [from]: '2026-03-28', [until]: '2026-06-01' })).toBe(early);
  expect(await run(mw, { [from]: '2026-01-26', [until]: '2026-03-26' })).toBe(late);
  expect(await run(mw, { [from]: '2026-03-27', [until]: '2026-03-27' })).toBe('pasa');
  expect(await run(mw, { [from]: null, [until]: null })).toBe('pasa');
  expect(await run(mw, { [from]: null, [until]: null, is_closed: true })).toBe('PERIOD_CLOSED');

  // Las fechas deben pedirse como texto; como Date la comparación nunca bloquea
  for (const column of [from, until]) {
    expect(db.raw).toHaveBeenCalledWith(expect.stringContaining('to_char'), [column, column]);
  }
});

test('todayInColombia no adelanta el día por la noche', () => {
  expect(todayInColombia(new Date('2026-03-28T04:59:00Z'))).toBe('2026-03-27');
  expect(todayInColombia(new Date('2026-03-28T05:00:00Z'))).toBe('2026-03-28');
});
