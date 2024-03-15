import express from 'express'
import * as db from './db/conexion.js'
const app = express()
const port = 3000

app.get('/', (req, res) => {
  res.send('Hello Kaokitka!')
})

app.get('/attributes', async (req, res) => {
  const query = 'SELECT * from attributes'
  const result = await db.query(query)
  res.send(result.rows)
})

app.listen(port, () => {
  console.log(`Kaotika app listening on port ${port}`)
})
