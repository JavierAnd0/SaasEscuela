'use strict';

const { ForbiddenError } = require('../../presentation/middlewares/errorHandler.middleware');

/**
 * Caso de uso: Totales de asistencia por día de un mes, para un grupo del docente.
 */
class GetAttendanceCalendarUseCase {
  /**
   * @param {import('../../domain/attendance/AttendanceRepository').AttendanceRepository} attendanceRepo
   */
  constructor(attendanceRepo) {
    this.attendanceRepo = attendanceRepo;
  }

  async execute({ schoolId, teacherId, classroomId, subjectId, year, month }) {
    const assigned = await this.attendanceRepo.isTeacherAssigned({ schoolId, teacherId, classroomId });
    if (!assigned) throw new ForbiddenError('No tiene asignado este grupo.');

    return this.attendanceRepo.getCalendar({ schoolId, classroomId, subjectId, year, month });
  }
}

module.exports = { GetAttendanceCalendarUseCase };
