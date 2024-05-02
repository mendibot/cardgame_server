import express from 'express';
import * as db from './db/conexion.js';
import User from './User.js';
import bodyParser from "body-parser";
import mongoose from 'mongoose';
import Games from './Models/games.js'; 
import players from './Models/players.js'; 



const mongodbRoute = process.env.MG_HOST;
const app = express();
const PORT = process.env.PORT || 3000;

let DBusers;
let nombreUsuario;

//mongoDB Rutas





// Middleware para permitir CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); // Permitir solicitudes desde cualquier origen
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE'); // Métodos permitidos
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept'); // Encabezados permitidos
  res.setHeader('Access-Control-Allow-Credentials', true); // Permitir credenciales
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(bodyParser.json());


  // Interceptar las solicitudes OPTIONS y responder con 200 (OK)
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

 app.use(express.json());
 app.use(bodyParser.urlencoded({extended: true}));
app.get('/', (req, res) => {
  res.send('Hello Kaokitka!');
});

//get cards

app.get('/cards', async (req, res) => {
  const query = `SELECT 
  Cards.CardsID,
  Cards.Name_en AS Card_Nameen,
  Cards.Name_eu AS Card_Nameeu,
  Cards.category AS Category,
  Cards.description_en AS Card_DescriptionEN,
  Cards.description_eu AS Card_DescriptionEU,
  Cards.rarity AS Rarity,
  Cards.type AS Type,
  Cards.quantity AS quantity,
  Cards.border_small AS border_small,
  Cards.border_big AS border_big,
  Cards.img_small AS img_small,
  Cards.img_big AS img_big,
  jsonb_agg(
  jsonb_build_object(
      'name', COALESCE(Attributes.name_en, ''),
      'value', card_attributes.value
  )
) AS Attributes
FROM 
  Cards
LEFT JOIN 
  card_attributes ON Cards.CardsID = card_attributes.CardsID
LEFT JOIN 
  Attributes ON card_attributes.AttributeID = Attributes.AttributeID
GROUP BY 
  Cards.CardsID,
  Cards.Name_en,
  Cards.Name_eu,
  Cards.category,
  Cards.description_en,
  Cards.description_eu,
  Cards.rarity,
  Cards.type,
  Cards.quantity,
  Cards.border_small,
  Cards.border_big,
  Cards.img_small,
  Cards.img_big
ORDER BY 
  Cards.CardsID;
  `;
  const result = await db.query(query);
  res.send(result.rows);
  
});

app.get('/getusers', async (req, res) => {
  const query = `SELECT * FROM users;`;
  try {
    const result = await db.query(query);
    DBusers = createUsers(result.rows); // Inicializar DBusers con los usuarios obtenidos de la base de datos
    res.json(DBusers); // Responder con los usuarios obtenidos
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).send("Error al obtener usuarios");
  }
});


/////////////////////GET DEL ENEMY///////////////////

app.get('/getEnemies', async (req, res) => {
  const query = `
  SELECT username FROM users WHERE username !=
  '${nombreUsuario}';
`;
  try {
    const result = await db.query(query);
    res.send(result.rows);
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).send("Error al obtener usuarios");
  }
});

////////////////////////////////////////////////////////
//login
app.post('/user', (req, res) => {
  // Aquí puedes acceder a los datos enviados en el cuerpo de la solicitud
  const { username, password, localStorage } = req.body;


  // Llama a la función verifyifokay para verificar si el usuario existe
  const userExists = verifyifokay(DBusers, username, password);
  const storedUsername = localStorage;
  nombreUsuario = username; ////para los enemies el query
  console.log(nombreUsuario);

  if (userExists) {
    // Si el usuario existe, verifica si coincide con el usuario almacenado en localStorage
   
    console.log("localstorage: " + storedUsername);
    res.send(true);

    if (storedUsername && storedUsername === username) {
      // Si coincide, envía una respuesta adecuada
      res.send(true);
  
      
    } else {
      // Si no coincide, envía una respuesta informando que la autenticación falló
      res.send(false);
    }
  } else {
    // Si el usuario no existe, envía una respuesta informando que el usuario no existe
    res.send(false);
  }
});


//register
app.post('/register', async (req, res) => {
  // Aquí puedes acceder a los datos enviados en el cuerpo de la solicitud
  const { username, password, email } = req.body;
  console.log(req.body);
  console.log("registrando");

  // Llama a la función verifyifexist para verificar si el usuario existe
  const userExists = verifyifexist(DBusers, username);
  
  if (userExists) {
    // Si el usuario existe, envía una respuesta adecuada
    res.send('Usuario ya existe');
  } else {
    console.log("Registrando...");

    const query = `
      INSERT INTO users (username, password, email)
      VALUES ('${username}', '${password}', '${email}');
    `;

    try {
      const result = await db.query(query);
      res.send('Usuario registrado exitosamente');
    } catch (error) {
      console.error("Error al registrar usuario:", error);
      res.status(500).send("Error al registrar usuario");
    }
  }
});


app.use(express.json());


//mongo DB get all games
app.get('/getGames', async (request, response) => {
  // players.find({nombre: "ion"}).populate()  //nombreUsuario
  // Games.find(_id: "662cc3ce12bd4d44c8f6699c")
  const game = await players.find({nombre:"ion"}).populate('partidas') //findOne es para uno solo y es el primero
  // console.log(game.partidas)
  response.json(game)
  // .then(partidas => res.json(partidas))
  // .catch(err => res.json(err))

});

//Games.find(_id: "662cc3ce12bd4d44c8f6699c")


//mongo DB get game data from stored username





//mongo DB post
app.post('/Games', async (req, res) => {
  try {
    // Extrae los datos del cuerpo de la solicitud
    const { players: playerIds, cantidad_de_turnos, fases, ataques, cantidad_de_eventos, ganador, fecha } = req.body;

    // Crea una nueva instancia del modelo de games con los datos recibidos
    const nuevagames = new Games({
      players: playerIds,
      cantidad_de_turnos,
      fases,
      ataques,
      cantidad_de_eventos,
      ganador,
      fecha
    });

    // Guarda la nueva games en la base de datos
    const gamesGuardada = await nuevagames.save();

    if (gamesGuardada) {
      console.log("games guardada correctamente");
      // Aquí puedes realizar cualquier acción adicional si la games se guarda con éxito
    } else {
      console.error("Error al guardar la games");
      // Aquí puedes manejar el caso en el que la games no se haya guardado correctamente
    }
    
    // Actualiza la lista de partidas para cada jugador
    for (const playerId of playerIds) {
      try {
        // Buscar al jugador por su ID y actualizar su lista de partidas
        await players.updateOne(
          { "_id": playerId },
          { "$push": { "partidas": gamesGuardada._id } }
        );
        console.log(`Se agregó el ID de la partida al jugador con ID ${playerId}`);
      } catch (error) {
        console.error(`Error al actualizar jugadores: ${error}`);
      }
    }
  } catch (error) {
    console.error(`Error en la ruta POST de Games: ${error}`);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});





// app.listen(PORT, () => {
//   console.log(`Servidor escuchando en el puerto ${PORT}`);
// });



// mongo DB
async function start(){
  try{
     
      await mongoose.connect(mongodbRoute);
      app.listen( PORT, () => {
          console.log(`Api is running on port ${PORT}`);
      })
      console.log(`Conexion con la base de datos Mongo Correcta`)

  }
  catch (error){
      console.log(`Error al conectar con la base de datos: ${error.message}`);
  }
}

start();


function createUsers(users) {
  console.log("userscreate: " + users);
  const createdUsers = [];

  if (!Array.isArray(users)) {
    console.error("Error: 'users' debe ser un array");
    return createdUsers;
  }

  for (let i = 0; i < users.length; i++) {
    const user = users[i];

    if (typeof user !== "object" || !user.id || !user.username || !user.email || !user.password) {
      console.error("Error: Los objetos de 'users' deben tener las propiedades 'id', 'username', 'email' y 'password'");
      continue; // Continuar con el siguiente usuario en caso de error
    }

    const newUser = new User(user.id, user.username, user.email, user.password);
    console.log(newUser);
    createdUsers.push(newUser);
  }

  return createdUsers;
}

function verifyifokay(DBusers, loginUsername, loginPassword) {
  // Verificar si los elementos del DOM para el nombre de usuario y la contraseña existen
  if (!loginUsername || !loginPassword) {
    console.error("Error: Falta nombre de usuario o contraseña");
    return false;
  }

  // Iterar sobre todos los usuarios de la base de datos
  for (let i = 0; i < DBusers.length; i++) {
    const user = DBusers[i]; // Accede directamente al usuario como un objeto

    console.log("UsuarioDB:", user.id); // Accede a las propiedades del usuario sin JSON.stringify

    // Verificar si cada elemento del array DBusers es un objeto con las propiedades requeridas
    if (!user || typeof user !== "object" || !user.username || !user.password) {
      console.error("Error: Los objetos de 'DBusers' deben tener las propiedades 'username' y 'password'");
      return false;
    }

    // Comprobar la coincidencia del nombre de usuario y la contraseña
    if (user.username === loginUsername && user.password === loginPassword) {
      console.log("Usuario autenticado:", user);
      return true;
    }
  }

  console.log("Credenciales inválidas");
  return false;
} 

function verifyifexist(DBusers, loginUsername) {
  // Verificar si los elementos del DOM para el nombre de usuario y la contraseña existen
  if (!loginUsername) {
    console.error("Error: Falta nombre de usuario");
    return false;
  }

  // Iterar sobre todos los usuarios de la base de datos
  for (let i = 0; i < DBusers.length; i++) {
    const user = DBusers[i]; // Accede directamente al usuario como un objeto

    // Verificar si cada elemento del array DBusers es un objeto con las propiedades requeridas
    if (!user || typeof user !== "object" || !user.username) {
      console.error("Error: Los objetos de 'DBusers' deben tener la propiedad 'username'");
      return false;
    }

    // Comprobar la coincidencia del nombre de usuario
    if (user.username === loginUsername) {
      console.log("Usuario ya existe:", user);
      return true;
    }
  }

  console.log("Usuario no existe");
  return false;
} 





