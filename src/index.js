const express = require('express')
const { PrismaClient } = require('@prisma/client')

const app = express()
const prisma = new PrismaClient()

app.use(express.json())

// Users
// POST /users body: { email, name? }
app.post('/users', async (req, res) => {
  try {
    const { email, name } = req.body
    const user = await prisma.user.create({
      data: { email, name }
    })
    res.status(201).json(user)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// GET /users
app.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { store: true }
    })
    res.json(users)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// Stores
// POST /stores body: { name, userId }
app.post('/stores', async (req, res) => {
  try {
    const { name, userId } = req.body
    const store = await prisma.store.create({
      data: { name, userId: Number(userId) }
    })
    res.status(201).json(store)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// GET /stores/:id -> retorna loja + user (dono) + produtos
app.get('/stores/:id', async (req, res) => {
  try {
    const store = await prisma.store.findUnique({
      where: { id: Number(req.params.id) },
      include: { user: true, products: true }
    })
    if (!store) return res.status(404).json({ error: 'Loja não encontrada' })
    res.json(store)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// Products (1-N com Store)
// POST /products body: { name, price, storeId }
app.post('/products', async (req, res) => {
  try {
    const { name, price, storeId } = req.body
    const product = await prisma.product.create({
      data: { name, price: Number(price), storeId: Number(storeId) }
    })
    res.status(201).json(product)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// GET /products -> inclui a loja e o dono da loja
app.get('/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { store: { include: { user: true } } }
    })
    res.json(products)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`)
})