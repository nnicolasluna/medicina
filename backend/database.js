const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const fs = require('fs');
const path = require('path');

// Variable para almacenar la conexión
let dbInstance = null;

// Obtener o crear conexión
async function getDb() {
    if (dbInstance) return dbInstance;

    dbInstance = await open({
        filename: path.join(__dirname, '../database/medico.db'),
        driver: sqlite3.Database
    });

    await dbInstance.run('PRAGMA foreign_keys = ON');
    return dbInstance;
}

// Inicializar base de datos
async function initDatabase() {
    try {
        const db = await getDb();
        const schemaPath = path.join(__dirname, '../database/schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf-8');

        // SQLite driver exec no soporta múltiples sentencias en una llamada fácilmente
        // pero `sqlite` wrapper tiene `exec` que sí debería
        await db.exec(schema);
        console.log('✅ Base de datos inicializada correctamente');
    } catch (error) {
        console.error('Error inicializando DB:', error);
    }
}

// ============================================
// PACIENTES
// ============================================

async function crearPaciente(datos) {
    const db = await getDb();
    const result = await db.run(`
        INSERT INTO pacientes (nombre, ci_dni, fecha_nacimiento, sexo, telefono, direccion, antecedentes_familiares)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
        datos.nombre,
        datos.ci_dni,
        datos.fecha_nacimiento,
        datos.sexo,
        datos.telefono || null,
        datos.direccion || null,
        datos.antecedentes_familiares || null
    ]);
    return result;
}

async function listarPacientes() {
    const db = await getDb();
    return await db.all('SELECT * FROM pacientes ORDER BY nombre');
}

async function buscarPacientes(termino) {
    const db = await getDb();
    const busqueda = `%${termino}%`;
    return await db.all(`
        SELECT * FROM pacientes 
        WHERE nombre LIKE ? OR ci_dni LIKE ?
        ORDER BY nombre
    `, [busqueda, busqueda]);
}

async function obtenerPaciente(id) {
    const db = await getDb();
    return await db.get('SELECT * FROM pacientes WHERE id = ?', id);
}

async function actualizarPaciente(id, datos) {
    const db = await getDb();
    return await db.run(`
        UPDATE pacientes 
        SET nombre = ?, ci_dni = ?, fecha_nacimiento = ?, sexo = ?, 
            telefono = ?, direccion = ?, antecedentes_familiares = ?
        WHERE id = ?
    `, [
        datos.nombre,
        datos.ci_dni,
        datos.fecha_nacimiento,
        datos.sexo,
        datos.telefono || null,
        datos.direccion || null,
        datos.antecedentes_familiares || null,
        id
    ]);
}

async function eliminarPaciente(id) {
    const db = await getDb();
    return await db.run('DELETE FROM pacientes WHERE id = ?', id);
}

// ============================================
// TURNOS
// ============================================

async function crearTurno(datos) {
    const db = await getDb();
    return await db.run(`
        INSERT INTO turnos (paciente_id, fecha, hora, estado, observaciones)
        VALUES (?, ?, ?, ?, ?)
    `, [
        datos.paciente_id,
        datos.fecha,
        datos.hora,
        datos.estado || 'espera',
        datos.observaciones || null
    ]);
}

async function listarTurnos() {
    const db = await getDb();
    return await db.all(`
        SELECT t.*, p.nombre as paciente_nombre
        FROM turnos t
        JOIN pacientes p ON t.paciente_id = p.id
        ORDER BY t.fecha DESC, t.hora DESC
    `);
}

async function listarTurnosPorFecha(fecha) {
    const db = await getDb();
    return await db.all(`
        SELECT t.*, p.nombre as paciente_nombre
        FROM turnos t
        JOIN pacientes p ON t.paciente_id = p.id
        WHERE t.fecha = ?
        ORDER BY t.hora
    `, [fecha]);
}

async function actualizarEstadoTurno(id, estado) {
    const db = await getDb();
    return await db.run('UPDATE turnos SET estado = ? WHERE id = ?', [estado, id]);
}

async function eliminarTurno(id) {
    const db = await getDb();
    return await db.run('DELETE FROM turnos WHERE id = ?', id);
}

// ============================================
// HISTORIA CLÍNICA
// ============================================

async function crearHistoriaClinica(datos) {
    const db = await getDb();
    return await db.run(`
        INSERT INTO historia_clinica 
        (paciente_id, fecha, motivo_consulta, evolucion, presion_arterial, peso, talla, frecuencia_cardiaca)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
        datos.paciente_id,
        datos.fecha,
        datos.motivo_consulta,
        datos.evolucion || null,
        datos.presion_arterial || null,
        datos.peso || null,
        datos.talla || null,
        datos.frecuencia_cardiaca || null
    ]);
}

async function obtenerHistoriaClinicaPorPaciente(paciente_id) {
    const db = await getDb();
    return await db.all(`
        SELECT * FROM historia_clinica 
        WHERE paciente_id = ?
        ORDER BY fecha DESC
    `, [paciente_id]);
}

// ============================================
// PRESCRIPCIONES
// ============================================

async function crearPrescripcion(datos) {
    const db = await getDb();
    return await db.run(`
        INSERT INTO prescripciones (paciente_id, fecha, medicamento, dosis, frecuencia, indicaciones)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [
        datos.paciente_id,
        datos.fecha,
        datos.medicamento,
        datos.dosis,
        datos.frecuencia,
        datos.indicaciones || null
    ]);
}

async function obtenerPrescripcionesPorPaciente(paciente_id) {
    const db = await getDb();
    return await db.all(`
        SELECT * FROM prescripciones 
        WHERE paciente_id = ?
        ORDER BY fecha DESC
    `, [paciente_id]);
}

// ============================================
// ÓRDENES DE ESTUDIOS
// ============================================

async function crearOrdenEstudio(datos) {
    const db = await getDb();
    return await db.run(`
        INSERT INTO ordenes_estudios (paciente_id, fecha, tipo_estudio, observaciones)
        VALUES (?, ?, ?, ?)
    `, [
        datos.paciente_id,
        datos.fecha,
        datos.tipo_estudio,
        datos.observaciones || null
    ]);
}

async function obtenerOrdenesEstudioPorPaciente(paciente_id) {
    const db = await getDb();
    return await db.all(`
        SELECT * FROM ordenes_estudios 
        WHERE paciente_id = ?
        ORDER BY fecha DESC
    `, [paciente_id]);
}

module.exports = {
    initDatabase,
    crearPaciente,
    listarPacientes,
    buscarPacientes,
    obtenerPaciente,
    actualizarPaciente,
    eliminarPaciente,
    crearTurno,
    listarTurnos,
    listarTurnosPorFecha,
    actualizarEstadoTurno,
    eliminarTurno,
    crearHistoriaClinica,
    obtenerHistoriaClinicaPorPaciente,
    crearPrescripcion,
    obtenerPrescripcionesPorPaciente,
    crearOrdenEstudio,
    obtenerOrdenesEstudioPorPaciente
};
