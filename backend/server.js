const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Wrapper para manejar errores async
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// ============================================
// ENDPOINTS - PACIENTES
// ============================================

app.post('/api/pacientes', asyncHandler(async (req, res) => {
    const result = await db.crearPaciente(req.body);
    res.json({ success: true, id: result.lastID });
}));

app.get('/api/pacientes', asyncHandler(async (req, res) => {
    const pacientes = await db.listarPacientes();
    res.json({ success: true, data: pacientes });
}));

app.get('/api/pacientes/buscar/:termino', asyncHandler(async (req, res) => {
    const pacientes = await db.buscarPacientes(req.params.termino);
    res.json({ success: true, data: pacientes });
}));

app.get('/api/pacientes/:id', asyncHandler(async (req, res) => {
    const paciente = await db.obtenerPaciente(req.params.id);
    res.json({ success: true, data: paciente });
}));

app.put('/api/pacientes/:id', asyncHandler(async (req, res) => {
    await db.actualizarPaciente(req.params.id, req.body);
    res.json({ success: true });
}));

app.delete('/api/pacientes/:id', asyncHandler(async (req, res) => {
    await db.eliminarPaciente(req.params.id);
    res.json({ success: true });
}));

// ============================================
// ENDPOINTS - TURNOS
// ============================================

app.post('/api/turnos', asyncHandler(async (req, res) => {
    const result = await db.crearTurno(req.body);
    res.json({ success: true, id: result.lastID });
}));

app.get('/api/turnos', asyncHandler(async (req, res) => {
    const turnos = await db.listarTurnos();
    res.json({ success: true, data: turnos });
}));

app.get('/api/turnos/fecha/:fecha', asyncHandler(async (req, res) => {
    const turnos = await db.listarTurnosPorFecha(req.params.fecha);
    res.json({ success: true, data: turnos });
}));

app.patch('/api/turnos/:id/estado', asyncHandler(async (req, res) => {
    await db.actualizarEstadoTurno(req.params.id, req.body.estado);
    res.json({ success: true });
}));

app.delete('/api/turnos/:id', asyncHandler(async (req, res) => {
    await db.eliminarTurno(req.params.id);
    res.json({ success: true });
}));

// ============================================
// ENDPOINTS - HISTORIA CLÍNICA
// ============================================

app.post('/api/historia', asyncHandler(async (req, res) => {
    const result = await db.crearHistoriaClinica(req.body);
    res.json({ success: true, id: result.lastID });
}));

app.get('/api/historia/paciente/:paciente_id', asyncHandler(async (req, res) => {
    const historia = await db.obtenerHistoriaClinicaPorPaciente(req.params.paciente_id);
    res.json({ success: true, data: historia });
}));

// ============================================
// ENDPOINTS - PRESCRIPCIONES
// ============================================

app.post('/api/prescripciones', asyncHandler(async (req, res) => {
    const result = await db.crearPrescripcion(req.body);
    res.json({ success: true, id: result.lastID });
}));

app.get('/api/prescripciones/paciente/:paciente_id', asyncHandler(async (req, res) => {
    const prescripciones = await db.obtenerPrescripcionesPorPaciente(req.params.paciente_id);
    res.json({ success: true, data: prescripciones });
}));

// ============================================
// ENDPOINTS - ÓRDENES DE ESTUDIOS
// ============================================

app.post('/api/ordenes', asyncHandler(async (req, res) => {
    const result = await db.crearOrdenEstudio(req.body);
    res.json({ success: true, id: result.lastID });
}));

app.get('/api/ordenes/paciente/:paciente_id', asyncHandler(async (req, res) => {
    const ordenes = await db.obtenerOrdenesEstudioPorPaciente(req.params.paciente_id);
    res.json({ success: true, data: ordenes });
}));

// Manejo de errores global
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, error: err.message });
});

// ============================================
// INICIAR SERVIDOR
// ============================================

// ============================================
// INICIAR SERVIDOR
// ============================================

const startServer = () => {
    return new Promise((resolve, reject) => {
        db.initDatabase().then(() => {
            const server = app.listen(PORT, () => {
                console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
                console.log(`📁 Sirviendo archivos desde: ${path.join(__dirname, '../frontend')}`);
                resolve(server);
            });
        }).catch(err => {
            console.error('❌ Error fatal al iniciar:', err);
            reject(err);
        });
    });
};

// Si se ejecuta directamente (node server.js)
if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };
