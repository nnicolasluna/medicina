const API_URL = '/api';

const selectPaciente = document.getElementById('paciente-select');
const contentDiv = document.getElementById('paciente-content');
const form = document.getElementById('form-consulta');
const historialLista = document.getElementById('historial-lista');

document.addEventListener('DOMContentLoaded', () => {
    cargarPacientes();

    // Establecer fecha hoy
    document.getElementById('fecha').value = new Date().toISOString().split('T')[0];

    // Listener selección paciente
    selectPaciente.addEventListener('change', (e) => {
        const id = e.target.value;
        if (id) {
            mostrarHistoriaPaciente(id);
        } else {
            contentDiv.style.display = 'none';
        }
    });

    // Listener form
    form.addEventListener('submit', guardarConsulta);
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
    } catch (error) {
        console.error('Error cargando pacientes', error);
    }
}

async function mostrarHistoriaPaciente(id) {
    document.getElementById('paciente_id_hidden').value = id;
    contentDiv.style.display = 'block';

    // Cargar historial
    cargarHistorial(id);
}

async function cargarHistorial(pacienteId) {
    historialLista.innerHTML = '<p class="loading">Cargando historial...</p>';

    try {
        const response = await fetch(`${API_URL}/historia/paciente/${pacienteId}`);
        const result = await response.json();

        if (result.success) {
            renderizarHistorial(result.data);
        }
    } catch (error) {
        historialLista.innerHTML = '<p style="color:red">Error al cargar historial</p>';
    }
}

function renderizarHistorial(items) {
    if (items.length === 0) {
        historialLista.innerHTML = '<p style="text-align:center; color:#777;">No hay registros previos.</p>';
        return;
    }

    historialLista.innerHTML = items.map(item => `
        <div class="historial-item">
            <div class="historial-fecha">📅 ${item.fecha} - ${item.motivo_consulta}</div>
            <div style="margin: 10px 0; white-space: pre-wrap;">${item.evolucion || 'Sin evolución registrada.'}</div>
            
            <div style="background: #f8f9fa; padding: 10px; font-size: 0.9em; border-radius: 4px;">
                <strong>Constantes:</strong> 
                PA: ${item.presion_arterial || '-'} | 
                FC: ${item.frecuencia_cardiaca || '-'} | 
                Peso: ${item.peso ? item.peso + 'kg' : '-'} | 
                Talla: ${item.talla ? item.talla + 'cm' : '-'}
            </div>
        </div>
    `).join('');
}

async function guardarConsulta(e) {
    e.preventDefault();

    const datos = {
        paciente_id: document.getElementById('paciente_id_hidden').value,
        fecha: document.getElementById('fecha').value,
        motivo_consulta: document.getElementById('motivo').value,
        evolucion: document.getElementById('evolucion').value,
        presion_arterial: document.getElementById('presion').value,
        frecuencia_cardiaca: document.getElementById('fc').value || null,
        peso: document.getElementById('peso').value || null,
        talla: document.getElementById('talla').value || null
    };

    try {
        const response = await fetch(`${API_URL}/historia`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (result.success) {
            alert('Consulta guardada correctamente');
            form.reset();
            // Restaurar fecha y ID
            document.getElementById('fecha').value = datos.fecha;
            document.getElementById('paciente_id_hidden').value = datos.paciente_id;
            cargarHistorial(datos.paciente_id);
        } else {
            alert('Error al guardar: ' + result.error);
        }
    } catch (error) {
        alert('Error de conexión');
    }
}
