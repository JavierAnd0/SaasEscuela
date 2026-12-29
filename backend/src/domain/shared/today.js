'use strict';

/** Fecha actual en Colombia como 'YYYY-MM-DD' (en UTC el día cambiaría a las 7 p. m.). */
function todayInColombia(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
}

module.exports = { todayInColombia };
