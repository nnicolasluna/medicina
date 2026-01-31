// URL base de la API
const API_URL = '/api';

// Referencias a elementos del DOM
const form = document.getElementById('form-paciente');
const tablaPacientes = document.getElementById('tabla-pacientes');
const buscar = document.getElementById('buscar');
const mensaje = document.getElementById('mensaje');
const formTitle = document.getElementById('form-title');
const btnCancelar = document.getElementById('btn-cancelar');

// Variables globales
let modoEdicion = false;

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    cargarPacientes();

    // Event listeners
    form.addEventListener('submit', guardarPaciente);
    buscar.addEventListener('input', buscarPacientes);
    btnCancelar.addEventListener('click', cancelarEdicion);
});

// Cargar todos los pacientes
async function cargarPacientes() {
    try {
        const response = await fetch(`${API_URL}/pacientes`);
        const result = await response.json();

        if (result.success) {
            mostrarPacientes(result.data);
        } else {
            mostrarMensaje('Error al cargar pacientes', 'error');
        }
    } catch (error) {
        mostrarMensaje('Error de conexión', 'error');
    }
}

// Buscar pacientes
async function buscarPacientes() {
    const termino = buscar.value.trim();

    if (termino === '') {
        cargarPacientes();
        return;
    }

    try {
        const response = await fetch(`${API_URL}/pacientes/buscar/${termino}`);
        const result = await response.json();

        if (result.success) {
            mostrarPacientes(result.data);
        }
    } catch (error) {
        mostrarMensaje('Error al buscar', 'error');
    }
}

// Mostrar pacientes en tabla
function mostrarPacientes(pacientes) {
    if (pacientes.length === 0) {
        tablaPacientes.innerHTML = '<tr><td colspan="6" style="text-align:center;">No hay pacientes registrados</td></tr>';
        return;
    }

    tablaPacientes.innerHTML = pacientes.map(p => `
        <tr>
            <td>${p.nombre}</td>
            <td>${p.ci_dni}</td>
            <td>${p.fecha_nacimiento}</td>
            <td>${p.sexo}</td>
            <td>${p.telefono || '-'}</td>
            <td>
                <button class="btn btn-small btn-warning" onclick="editarPaciente(${p.id})">Editar</button>
                <button class="btn btn-small btn-danger" onclick="eliminarPaciente(${p.id})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// Guardar paciente (crear o actualizar)
async function guardarPaciente(e) {
    e.preventDefault();

    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        ci_dni: document.getElementById('ci_dni').value.trim(),
        fecha_nacimiento: document.getElementById('fecha_nacimiento').value,
        sexo: document.getElementById('sexo').value,
        telefono: document.getElementById('telefono').value.trim(),
        direccion: document.getElementById('direccion').value.trim(),
        antecedentes_familiares: document.getElementById('antecedentes_familiares').value.trim()
    };

    try {
        let response;

        if (modoEdicion) {
            const id = document.getElementById('paciente-id').value;
            response = await fetch(`${API_URL}/pacientes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
        } else {
            response = await fetch(`${API_URL}/pacientes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
        }

        const result = await response.json();

        if (result.success) {
            mostrarMensaje(modoEdicion ? 'Paciente actualizado' : 'Paciente creado exitosamente', 'success');
            form.reset();
            cancelarEdicion();
            cargarPacientes();
        } else {
            mostrarMensaje('Error: ' + result.error, 'error');
        }
    } catch (error) {
        mostrarMensaje('Error de conexión', 'error');
    }
}

// Editar paciente
async function editarPaciente(id) {
    try {
        const response = await fetch(`${API_URL}/pacientes/${id}`);
        const result = await response.json();

        if (result.success && result.data) {
            const p = result.data;

            document.getElementById('paciente-id').value = p.id;
            document.getElementById('nombre').value = p.nombre;
            document.getElementById('ci_dni').value = p.ci_dni;
            document.getElementById('fecha_nacimiento').value = p.fecha_nacimiento;
            document.getElementById('sexo').value = p.sexo;
            document.getElementById('telefono').value = p.telefono || '';
            document.getElementById('direccion').value = p.direccion || '';
            document.getElementById('antecedentes_familiares').value = p.antecedentes_familiares || '';

            modoEdicion = true;
            formTitle.textContent = 'Editar Paciente';
            btnCancelar.style.display = 'inline-block';

            window.scrollTo(0, 0);
        }
    } catch (error) {
        mostrarMensaje('Error al cargar paciente', 'error');
    }
}

// Eliminar paciente
async function eliminarPaciente(id) {
    if (!confirm('¿Está seguro de eliminar este paciente? Se eliminarán todos sus registros asociados.')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/pacientes/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            mostrarMensaje('Paciente eliminado', 'success');
            cargarPacientes();
        } else {
            mostrarMensaje('Error al eliminar', 'error');
        }
    } catch (error) {
        mostrarMensaje('Error de conexión', 'error');
    }
}

// Cancelar edición
function cancelarEdicion() {
    modoEdicion = false;
    formTitle.textContent = 'Nuevo Paciente';
    btnCancelar.style.display = 'none';
    form.reset();
    document.getElementById('paciente-id').value = '';
}

// Mostrar mensaje
function mostrarMensaje(texto, tipo) {
    mensaje.innerHTML = `<div class="alert alert-${tipo === 'success' ? 'success' : 'error'}">${texto}</div>`;
    setTimeout(() => {
        mensaje.innerHTML = '';
    }, 3000);
}
