# Sistema de Historial Clínico Local

Sistema de gestión médica simple, local y sin dependencias externas complejas. Diseñado para ejecutarse en una computadora individual sin conexión a internet permanente.

## 📋 Características

- **Gestión de Pacientes**: Altas, bajas, modificaciones y búsqueda.
- **Agenda de Turnos**: Registro de citas por fecha y estado.
- **Historia Clínica**: Registro cronológico de consultas y signos vitales.
- **Prescripciones**: Generación de recetas médicas.
- **Órdenes de Estudios**: Solicitud de estudios complementarios.
- **Base de Datos Local**: Todos los datos se guardan en un archivo local (`medico.db`).

## 🛠️ Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla).
- **Backend**: Node.js + Express.
- **Base de Datos**: SQLite (vía `better-sqlite3`).

## 🚀 Instalación y Ejecución

### Prerrequisitos
Tener instalado **Node.js** en tu computadora.

### Pasos

1. **Abrir terminal** en la carpeta `backend`:
   ```bash
   cd backend
   ```

2. **Instalar dependencias** (solo la primera vez):
   ```bash
   npm install
   ```

3. **Iniciar el sistema**:
   ```bash
   npm start
   ```

4. **Abrir el navegador**:
   El sistema te mostrará un mensaje indicando que el servidor está corriendo. 
   Abre tu navegador y ve a:
   [http://localhost:3000](http://localhost:3000)

## 📂 Ubicación de los Datos

La base de datos se guarda automáticamente en:
`database/medico.db`

> **IMPORTANTE**: Si deseas hacer una copia de seguridad, solo necesitas copiar ese archivo.

## ⚠️ Notas Importantes

- El sistema no tiene contraseña ni usuarios; está pensado para uso personal en un solo equipo.
- No requiere internet para funcionar.
- Los datos son persistentes y locales.

---
Desarrollado para ser simple, rápido y útil.

## 🖥️ Versión de Escritorio (Electron)

Ahora puedes ejecutar el sistema como una aplicación de escritorio independiente.

### Ejecución
1. En la carpeta raíz del proyecto:
   ```bash
   npm install      # Instala dependencias (si no lo has hecho)
   npm start        # Inicia la aplicación de escritorio
   ```

2. Se abrirá una ventana con la aplicación lista para usarse.

