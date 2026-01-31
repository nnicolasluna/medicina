const API_URL = '/api';
const selectPaciente = document.getElementById('paciente-select');
const contentDiv = document.getElementById('paciente-content');
const form = document.getElementById('form-estudio');
const tablaEstudios = document.getElementById('tabla-estudios');

document.addEventListener('DOMContentLoaded', () => {
    cargarPacientes();
    document.getElementById('fecha').value = new Date().toISOString().split('T')[0];

    selectPaciente.addEventListener('change', (e) => {
        const id = e.target.value;
        if (id) {
            document.getElementById('paciente_id_hidden').value = id;
            contentDiv.style.display = 'block';
            cargarEstudios(id);
        } else {
            contentDiv.style.display = 'none';
        }
    });

    form.addEventListener('submit', guardarEstudio);
});

async function cargarPacientes() {
    try {
        const response = await fetch(`${API_URL}/pacientes`);
        const result = await response.json();
        if (result.success) {
            selectPaciente.innerHTML = '<option value="">-- Seleccionar Paciente --</option>';
            result.data.forEach(p => {
                const option = document.createElement('option');
                option.value = p.id;
                option.textContent = `${p.nombre} - ${p.ci_dni}`;
                selectPaciente.appendChild(option);
            });
        }
    } catch (e) { console.error(e); }
}

async function cargarEstudios(id) {
    tablaEstudios.innerHTML = '<tr><td colspan="3">Cargando...</td></tr>';
    try {
        const response = await fetch(`${API_URL}/ordenes/paciente/${id}`);
        const result = await response.json();
        if (result.success) {
            if (result.data.length === 0) {
                tablaEstudios.innerHTML = '<tr><td colspan="3">No hay órdenes registradas.</td></tr>';
                return;
            }
            tablaEstudios.innerHTML = result.data.map(item => `
                <tr>
                    <td>${item.fecha}</td>
                    <td><strong>${item.tipo_estudio}</strong></td>
                    <td>${item.observaciones || '-'}</td>
                </tr>
            `).join('');
        }
    } catch (e) {
        tablaEstudios.innerHTML = '<tr><td colspan="3">Error al cargar datos.</td></tr>';
    }
}

async function guardarEstudio(e) {
    e.preventDefault();
    const datos = {
        paciente_id: document.getElementById('paciente_id_hidden').value,
        fecha: document.getElementById('fecha').value,
        tipo_estudio: document.getElementById('tipo_estudio').value,
        observaciones: document.getElementById('observaciones').value
    };

    try {
        const response = await fetch(`${API_URL}/ordenes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        const result = await response.json();
        if (result.success) {
            alert('Orden generada correctamente');
            form.reset();
            document.getElementById('fecha').value = datos.fecha;
            document.getElementById('paciente_id_hidden').value = datos.paciente_id;
            cargarEstudios(datos.paciente_id);
        } else {
            alert('Error: ' + result.error);
        }
    } catch (e) { alert('Error de conexión'); }
}
