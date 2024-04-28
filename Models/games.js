import mongoose from 'mongoose';

// Define el esquema para la partida
const partidaSchema = new mongoose.Schema({
  players: [Number],
  cantidad_de_turnos: Number,
  fases: [{
    nombre: String,
    cantidad: Number
  }],
  ataques: [{
    nombre: String,
    cantidad: Number
  }],
  cantidad_de_eventos: Number,
  ganador: Number,
  fecha: Date
});

// Crea el modelo 'Partida' utilizando el esquema definido
const Games = mongoose.model('Games', partidaSchema);

export default Games;
