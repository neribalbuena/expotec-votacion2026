const mongoose = require('mongoose');

// esquema para los codigos q se imprimen, cada uno arranca con 3 usos y guarda los proyectos q ya votó para que no repita
const visitorSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true
    },
    usosRestantes: {
        type: Number,
        default: 3 // aca arrancamos con 3 vidas/votos
    },
    proyectosVotados: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project' // guardamos los ids de los stands q ya votó para q no trucheen doble voto al mismo
    }],
    activo: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

const Visitor = mongoose.model('Visitor', visitorSchema);

// esquema para los proyectos de la expo
const projectSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    numeroStand: {
        type: Number,
        required: true
    },
    curso: {
        type: String
    },
    especialidad: {
        type: String,
        required: true, //aca guardamos si es programacion, electro,química, etc

        enum: ['Programacion', 'Quimica', 'Electro', 'Ciclo Basico'] //por si pinta limitar los nombres exactos
}}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);

module.exports = { Visitor, Project };