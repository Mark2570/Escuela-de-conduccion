const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

//Middleware para interpretar JSON y servir el front-end desde public/
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

//BD en memoria con los datos iniciales
let cursos = [
    {
        id: 1,
        nombre: 'Juan Pérez',
        licencia: 'Tipo B',
        profesor: 'Carlos Almeida',
        fecha: '2027-01-04',
        horario: '08:00 - 09:30'
    },
    {
        id: 2,
        nombre: 'Ana Gómez',
        licencia: 'Tipo A',
        profesor: 'María Fernanda',
        fecha: '2027-01-05',
        horario: '10:00 - 11:30'
    }
];
let nextId = 3;

//Función de validación de datos del curso
function validarCurso(datos) {
    const { nombre, licencia, profesor, fecha, horario } = datos;
    if (!nombre || !licencia || !profesor || !fecha || !horario) {
        return 'Todos los campos son obligatorios: nombre, licencia, profesor, fecha y horario.';
    }
    const licenciasValidas = ['Tipo A', 'Tipo B', 'Tipo F'];
    if (!licenciasValidas.includes(licencia)) {
        return 'El tipo de licencia debe ser Tipo A, Tipo B o Tipo F.';
    }
    // Validar que la fecha no sea sábado (6) ni domingo (0)
    const diaSemana = new Date(`${fecha}T00:00:00`).getDay();
    if (diaSemana === 0 || diaSemana === 6) {
        return 'Los cursos solo se imparten de lunes a viernes.';
    }
    return null;
}

//GET /api/cursos - Listar todos los cursos (200)
app.get('/api/cursos', (req, res) => {
    res.status(200).json(cursos);
});

// GET /api/cursos/:id - Obtener un curso por id (200 o 404)
app.get('/api/cursos/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const curso = cursos.find(c => c.id === id);

    if (!curso) {
        return res.status(404).json({ error: `Curso con id ${id} no encontrado.` });
    }
    res.status(200).json(curso);
});

//POST /api/cursos - Registrar un nuevo curso (201 o 400)
app.post('/api/cursos', (req, res) => {
    const errorValidacion = validarCurso(req.body);
    if (errorValidacion) {
        return res.status(400).json({ error: errorValidacion });
    }

    const nuevoCurso = {
        id: nextId++,
        nombre: req.body.nombre.trim(),
        licencia: req.body.licencia,
        profesor: req.body.profesor,
        fecha: req.body.fecha,
        horario: req.body.horario
    };

    cursos.push(nuevoCurso);
    res.status(201).json(nuevoCurso);
});

//PUT /api/cursos/:id - Actualizar un curso existente (200, 400 o 404)
app.put('/api/cursos/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const index = cursos.findIndex(c => c.id === id);

    if (index === -1) {
        return res.status(404).json({ error: `Curso con id ${id} no encontrado.` });
    }

    const errorValidacion = validarCurso(req.body);
    if (errorValidacion) {
        return res.status(400).json({ error: errorValidacion });
    }

    cursos[index] = {
        id,
        nombre: req.body.nombre.trim(),
        licencia: req.body.licencia,
        profesor: req.body.profesor,
        fecha: req.body.fecha,
        horario: req.body.horario
    };

    res.status(200).json(cursos[index]);
});

//DELETE /api/cursos/:id - Eliminar un curso (200 o 404)
app.delete('/api/cursos/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const index = cursos.findIndex(c => c.id === id);

    if (index === -1) {
        return res.status(404).json({ error: `Curso con id ${id} no encontrado.` });
    }

    const eliminado = cursos.splice(index, 1)[0];
    res.status(200).json({ mensaje: 'Curso eliminado correctamente.', curso: eliminado });
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});