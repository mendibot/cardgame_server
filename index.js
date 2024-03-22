import express from 'express'
import * as db from './db/conexion.js'
const app = express()
const port = 3000

app.get('/', (req, res) => {
  res.send('Hello Kaokitka!')
})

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
  jsonb_agg(jsonb_build_object(COALESCE(Attributes.name_en, ''), card_attributes.value)) AS Attributes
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
  Cards.CardsID DESC;

`
  const result = await db.query(query)
  res.send(result.rows)
})

app.listen(port, () => {
  console.log(`Kaotika app listening on port ${port}`)
})
