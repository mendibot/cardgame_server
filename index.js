import express from 'express';
import * as db from './db/conexion.js';
import User from './User.js';
import bodyParser from "body-parser";
import mongoose from 'mongoose';

const mongodbRoute = process.env.MG_HOST;

const app = express();
const PORT = process.env.PORT || 3000;
let DBusers;
let nombreUsuario;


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
  const query = `
  SELECT 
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
  jsonb_agg(jsonb_build_object(COALESCE(Attributes.name_en, ''), card_attributes.value) ORDER BY Attributes.name_en) AS Attributes,
  jsonb_agg(jsonb_build_object(COALESCE(Effects.name_en, ''), card_effects.effectID) ORDER BY Effects.name_en) AS Effects
FROM 
  Cards
LEFT JOIN 
  card_attributes ON Cards.CardsID = card_attributes.CardsID
LEFT JOIN 
  Attributes ON card_attributes.AttributeID = Attributes.AttributeID
LEFT JOIN 
  card_effects ON Cards.CardsID = card_effects.CardsID
LEFT JOIN 
  Effects ON card_effects.EffectID = Effects.EffectID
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



app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});



//mongo DB
// async function start(){
//   try{
     
//       await mongoose.connect(mongodbRoute);
//       app.listen( PORT, () => {
//           console.log(`Api is running on port ${PORT}`);
//       })
//       console.log(`Conexion con la base de datos Mongo Correcta`)

//   }
//   catch (error){
//       console.log(`Error al conectar con la base de datos: ${error.message}`);
//   }
// }

// start();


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





