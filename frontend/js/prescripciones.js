const API_URL = '/api';
const selectPaciente = document.getElementById('paciente-select');
const contentDiv = document.getElementById('paciente-content');
const form = document.getElementById('form-receta');
const tablaRecetas = document.getElementById('tabla-recetas');

document.addEventListener('DOMContentLoaded', () => {
    cargarPacientes();
    document.getElementById('fecha').value = new Date().toISOString().split('T')[0];

    selectPaciente.addEventListener('change', (e) => {
        const id = e.target.value;
        if (id) {
            document.getElementById('paciente_id_hidden').value = id;
            contentDiv.style.display = 'block';
            cargarRecetas(id);
        } else {
            contentDiv.style.display = 'none';
        }
    });

    form.addEventListener('submit', guardarReceta);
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

async function cargarRecetas(id) {
    tablaRecetas.innerHTML = '<tr><td colspan="5">Cargando...</td></tr>';
    try {
        const response = await fetch(`${API_URL}/prescripciones/paciente/${id}`);
        const result = await response.json();
        if (result.success) {
            if (result.data.length === 0) {
                tablaRecetas.innerHTML = '<tr><td colspan="5">No hay recetas registradas.</td></tr>';
                return;
            }
            tablaRecetas.innerHTML = result.data.map(r => `
                <tr>
                    <td>${r.fecha}</td>
                    <td><strong>${r.medicamento}</strong></td>
                    <td>${r.dosis}</td>
                    <td>${r.frecuencia}</td>
                    <td>${r.indicaciones || '-'}</td>
                </tr>
            `).join('');
        }
    } catch (e) {
        tablaRecetas.innerHTML = '<tr><td colspan="5">Error al cargar recetas.</td></tr>';
    }
}

async function guardarReceta(e) {
    e.preventDefault();
    const datos = {
        paciente_id: document.getElementById('paciente_id_hidden').value,
        fecha: document.getElementById('fecha').value,
        medicamento: document.getElementById('medicamento').value,
        dosis: document.getElementById('dosis').value,
        frecuencia: document.getElementById('frecuencia').value,
        indicaciones: document.getElementById('indicaciones').value
    };

    try {
        const response = await fetch(`${API_URL}/prescripciones`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        const result = await response.json();
        if (result.success) {
            alert('Receta guardada');
            form.reset();
            document.getElementById('fecha').value = datos.fecha;
            document.getElementById('paciente_id_hidden').value = datos.paciente_id;
            cargarRecetas(datos.paciente_id);
        } else {
            alert('Error: ' + result.error);
        }
    } catch (e) { alert('Error de conexión'); }
}

function imprimirUltimaReceta() {
    alert('Funcionalidad de impresión simulada. En un entorno real se abriría un PDF.');
}
