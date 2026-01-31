const API_URL = '/api';

const form = document.getElementById('form-turno');
const selectPaciente = document.getElementById('paciente_id');
const tablaTurnos = document.getElementById('tabla-turnos');
const filtroFecha = document.getElementById('filtro-fecha');
const btnHoy = document.getElementById('btn-hoy');
const mensaje = document.getElementById('mensaje');

document.addEventListener('DOMContentLoaded', () => {
    // Establecer fecha de hoy por defecto
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('fecha').value = hoy;
    filtroFecha.value = hoy;

    cargarPacientes();
    cargarTurnos(hoy);

    // Event listeners
    form.addEventListener('submit', guardarTurno);

    filtroFecha.addEventListener('change', (e) => {
        cargarTurnos(e.target.value);
    });

    btnHoy.addEventListener('click', () => {
        const hoy = new Date().toISOString().split('T')[0];
        filtroFecha.value = hoy;
        cargarTurnos(hoy);
    });
});

// Cargar select de pacientes
async function cargarPacientes() {
    try {
        const response = await fetch(`${API_URL}/pacientes`);
        const result = await response.json();

        if (result.success) {
            selectPaciente.innerHTML = '<option value="">Seleccionar Paciente...</option>';
            result.data.forEach(p => {
                const option = document.createElement('option');
                option.value = p.id;
                option.textContent = `${p.nombre} (${p.ci_dni})`;
                selectPaciente.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error cargando pacientes:', error);
        selectPaciente.innerHTML = '<option value="">Error al cargar</option>';
    }
}

// Cargar turnos por fecha
async function cargarTurnos(fecha) {
    tablaTurnos.innerHTML = '<tr><td colspan="5" class="loading">Cargando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/turnos/fecha/${fecha}`);
        const result = await response.json();

        if (result.success) {
            mostrarTurnos(result.data);
        } else {
            mostrarTurnos([]);
        }
    } catch (error) {
        mostrarMensaje('Error al cargar turnos', 'error');
    }
}

function mostrarTurnos(turnos) {
    if (turnos.length === 0) {
        tablaTurnos.innerHTML = '<tr><td colspan="5" style="text-align:center;">No hay turnos para esta fecha</td></tr>';
        return;
    }

    tablaTurnos.innerHTML = turnos.map(t => `
        <tr>
            <td><strong>${t.hora}</strong></td>
            <td>${t.paciente_nombre}</td>
            <td><span class="estado-${t.estado}">${t.estado.toUpperCase()}</span></td>
            <td>${t.observaciones || '-'}</td>
            <td>
                ${t.estado === 'espera' ?
            `<button class="btn btn-small btn-success" onclick="cambiarEstado(${t.id}, 'atendido')">Atender</button>
                     <button class="btn btn-small btn-danger" onclick="cambiarEstado(${t.id}, 'cancelado')">Cancelar</button>` :
            ''}
                <button class="btn btn-small btn-danger" onclick="eliminarTurno(${t.id})">❌</button>
            </td>
        </tr>
    `).join('');
}

async function guardarTurno(e) {
    e.preventDefault();

    const datos = {
        paciente_id: selectPaciente.value,
        fecha: document.getElementById('fecha').value,
        hora: document.getElementById('hora').value,
        estado: document.getElementById('estado').value,
        observaciones: document.getElementById('observaciones').value
    };

    try {
        const response = await fetch(`${API_URL}/turnos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (result.success) {
            mostrarMensaje('Turno registrado', 'success');
            form.reset();
            // Restaurar fecha seleccionada
            document.getElementById('fecha').value = datos.fecha;
            // Recargar tabla si estamos viendo esa fecha
            if (filtroFecha.value === datos.fecha) {
                cargarTurnos(datos.fecha);
            }
        } else {
            mostrarMensaje('Error: ' + result.error, 'error');
        }
    } catch (error) {
        mostrarMensaje('Error de conexión', 'error');
    }
}

async function cambiarEstado(id, nuevoEstado) {
    try {
        const response = await fetch(`${API_URL}/turnos/${id}/estado`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        if (response.ok) {
            // Recargar tabla actual
            cargarTurnos(filtroFecha.value);
        }
    } catch (error) {
        mostrarMensaje('Error al cambiar estado', 'error');
    }
}

async function eliminarTurno(id) {
    if (!confirm('¿Eliminar este turno?')) return;

    try {
        const response = await fetch(`${API_URL}/turnos/${id}`, { method: 'DELETE' });
        if (response.ok) {
            cargarTurnos(filtroFecha.value);
            mostrarMensaje('Turno eliminado', 'success');
        }
    } catch (error) {
        mostrarMensaje('Error al eliminar', 'error');
    }
}

function mostrarMensaje(texto, tipo) {
    mensaje.innerHTML = `<div class="alert alert-${tipo === 'success' ? 'success' : 'error'}">${texto}</div>`;
    setTimeout(() => { mensaje.innerHTML = ''; }, 3000);
}
