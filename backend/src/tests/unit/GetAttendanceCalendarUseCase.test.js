'use strict';

const { GetAttendanceCalendarUseCase } = require('../../application/attendance/GetAttendanceCalendarUseCase');
const { AttendanceCalendarQuerySchema } = require('../../presentation/attendance/attendance.schema');

const PARAMS = {
  schoolId: 'school-1', teacherId: 'teacher-1', classroomId: 'c1', subjectId: 's1', year: 2026, month: 2,
};
const ROWS = [{
  date: '2026-02-03', present: 8, absent_justified: 1, absent_unjustified: 1, late: 0, total: 10, rate: 80,
}];

const makeRepo = (assigned) => ({
  isTeacherAssigned: jest.fn().mockResolvedValue(assigned),
  getCalendar:       jest.fn().mockResolvedValue(ROWS),
});

describe('GetAttendanceCalendarUseCase', () => {
  test('grupo asignado → devuelve los días filtrando por colegio, grupo, materia y mes', async () => {
    const repo = makeRepo(true);
    const result = await new GetAttendanceCalendarUseCase(repo).execute(PARAMS);

    expect(result).toEqual(ROWS);
    expect(repo.isTeacherAssigned).toHaveBeenCalledWith({
      schoolId: 'school-1', teacherId: 'teacher-1', classroomId: 'c1',
    });
    expect(repo.getCalendar).toHaveBeenCalledWith({
      schoolId: 'school-1', classroomId: 'c1', subjectId: 's1', year: 2026, month: 2,
    });
  });

  test('grupo no asignado al docente → ForbiddenError y no consulta la asistencia', async () => {
    const repo = makeRepo(false);

    await expect(new GetAttendanceCalendarUseCase(repo).execute(PARAMS))
      .rejects.toMatchObject({ name: 'ForbiddenError' });
    expect(repo.getCalendar).not.toHaveBeenCalled();
  });
});

describe('AttendanceCalendarQuerySchema', () => {
  const query = { classroomId: '3f0c2f0e-8f3a-4c1e-9a53-0d6f3c1b2a10', year: '2026', month: '2' };

  test('convierte año y mes a número; la materia es opcional', () => {
    expect(AttendanceCalendarQuerySchema.parse(query)).toEqual({ ...query, year: 2026, month: 2 });
  });

  test.each([{ month: '13' }, { month: '0' }, { year: 'abc' }, { classroomId: 'x' }, { subjectId: 'x' }])(
    'rechaza %j', (bad) => {
      expect(AttendanceCalendarQuerySchema.safeParse({ ...query, ...bad }).success).toBe(false);
    }
  );
});
