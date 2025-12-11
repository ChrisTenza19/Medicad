const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();

app.use(express.json());
app.use(express.static("public"));

const DB_PATH = path.join(__dirname, "db.json");


function readDB() {
    const data = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(data);
}


function saveDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}


app.post("/login", (req, res) => {
    const { usuario, password } = req.body;

    if (usuario === "admin" && password === "123") {
        return res.json({ auth: true });
    }

    res.status(401).json({ auth: false, mensaje: "Credenciales incorrectas" });
});




app.get("/pacientes", (req, res) => {
    const db = readDB();
    res.json(db.pacientes || []);
});


app.post("/pacientes", (req, res) => {
    const db = readDB();
    const paciente = {
        id: Date.now(),
        nombre: req.body.nombre,
        telefono: req.body.telefono
    };
    db.pacientes.push(paciente);
    saveDB(db);

    res.json({ mensaje: "Paciente guardado", data: paciente });
});


app.get("/doctores", (req, res) => {
    const db = readDB();
    res.json(db.doctores || []);
});

app.post("/doctores", (req, res) => {
    const db = readDB();
    const doctor = {
        id: Date.now(),
        nombre: req.body.nombre,
        especialidad: req.body.especialidad
    };

    db.doctores.push(doctor);
    saveDB(db);

    res.json({ mensaje: "Doctor guardado", data: doctor });
});




app.get("/citas", (req, res) => {
    const db = readDB();
    res.json(db.citas || []);
});


app.post("/citas", (req, res) => {
    const db = readDB();
    const { pacienteId, doctorId, fecha, hora } = req.body;

    const cita = {
        id: Date.now(),
        pacienteId: Number(pacienteId),
        doctorId: Number(doctorId),
        fecha,
        hora,
        estado: "Pendiente"
    };

    db.citas.push(cita);
    saveDB(db);

    res.json({ mensaje: "Cita creada", data: cita });
});


app.put("/citas/:id", (req, res) => {
    const db = readDB();
    const id = parseInt(req.params.id);

    const index = db.citas.findIndex(c => c.id === id);
    if (index === -1) {
        return res.status(404).json({ mensaje: "Cita no encontrada" });
    }

    const body = req.body;

    db.citas[index] = {
        ...db.citas[index],
        pacienteId: Number(body.pacienteId ?? db.citas[index].pacienteId),
        doctorId: Number(body.doctorId ?? db.citas[index].doctorId),
        fecha: body.fecha ?? db.citas[index].fecha,
        hora: body.hora ?? db.citas[index].hora,
        estado: body.estado ?? db.citas[index].estado
    };

    saveDB(db);

    res.json({ mensaje: "Cita actualizada", data: db.citas[index] });
});


app.delete("/citas/:id", (req, res) => {
    const db = readDB();
    const id = parseInt(req.params.id);

    db.citas = db.citas.filter(c => c.id !== id);
    saveDB(db);

    res.json({ mensaje: "Cita eliminada" });
});



app.listen(3000, () => console.log("Servidor corriendo en http://localhost:3000"));
