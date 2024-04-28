import mongoose from 'mongoose';

// Define el esquema para el jugador
const jugadorSchema = new mongoose.Schema({
  _id: Number,
  nombre: String,
  partidas: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Partida' }]
});

// Crea el modelo 'Jugador' utilizando el esquema definido
const players = mongoose.model('players', jugadorSchema);

export default players;
