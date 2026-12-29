'use strict';

const db = require('./config');

/**
 * Columna DATE como texto 'YYYY-MM-DD', con su propio nombre ('p.start_date' → start_date).
 * pg la entrega como Date, que no se puede comparar con un texto.
 */
const dateText = (column) => db.raw(`to_char(??, 'YYYY-MM-DD') AS ??`, [column, column.split('.').pop()]);

module.exports = { dateText };
