const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const menu = [
  { id: 1, name: 'Margherita Pizza', category: 'Pizza', price: 12.99, emoji: '🍕', description: 'Classic tomato sauce with fresh mozzarella' },
  { id: 2, name: 'Pepperoni Pizza', category: 'Pizza', price: 14.99, emoji: '🍕', description: 'Tomato sauce loaded with pepperoni slices' },
  { id: 3, name: 'BBQ Burger', category: 'Burgers', price: 11.99, emoji: '🍔', description: 'Juicy beef patty with smoky BBQ sauce' },
  { id: 4, name: 'Mushroom Burger', category: 'Burgers', price: 10.99, emoji: '🍔', description: 'Grilled portobello with Swiss cheese' },
  { id: 5, name: 'Caesar Salad', category: 'Salads', price: 8.99, emoji: '🥗', description: 'Crisp romaine, croutons, caesar dressing' },
  { id: 6, name: 'Greek Salad', category: 'Salads', price: 9.99, emoji: '🥗', description: 'Tomatoes, olives, feta, cucumber' },
  { id: 7, name: 'Pasta Carbonara', category: 'Pasta', price: 13.99, emoji: '🍝', description: 'Creamy egg sauce with pancetta' },
  { id: 8, name: 'Pasta Arrabiata', category: 'Pasta', price: 12.99, emoji: '🍝', description: 'Spicy tomato sauce with garlic' },
  { id: 9, name: 'Grilled Salmon', category: 'Seafood', price: 18.99, emoji: '🐟', description: 'Atlantic salmon with herb butter' },
  { id: 10, name: 'Shrimp Linguine', category: 'Seafood', price: 16.99, emoji: '🦐', description: 'Garlic butter shrimp over linguine' },
  { id: 11, name: 'Chocolate Lava Cake', category: 'Desserts', price: 6.99, emoji: '🍰', description: 'Warm cake with molten chocolate center' },
  { id: 12, name: 'Tiramisu', category: 'Desserts', price: 7.99, emoji: '☕', description: 'Classic Italian coffee dessert' },
];

let orders = [
  { id: uuidv4(), tableNumber: 5, items: [{ menuId: 1, name: 'Margherita Pizza', emoji: '🍕', price: 12.99, qty: 2 }], status: 'preparing', total: 25.98, createdAt: new Date(Date.now() - 600000) },
  { id: uuidv4(), tableNumber: 3, items: [{ menuId: 3, name: 'BBQ Burger', emoji: '🍔', price: 11.99, qty: 1 }, { menuId: 5, name: 'Caesar Salad', emoji: '🥗', price: 8.99, qty: 1 }], status: 'pending', total: 20.98, createdAt: new Date(Date.now() - 300000) },
  { id: uuidv4(), tableNumber: 8, items: [{ menuId: 9, name: 'Grilled Salmon', emoji: '🐟', price: 18.99, qty: 1 }], status: 'ready', total: 18.99, createdAt: new Date(Date.now() - 900000) }
];

app.get('/api/menu', (req, res) => {
  const { category } = req.query;
  const data = category ? menu.filter(m => m.category === category) : menu;
  res.json({ success: true, count: data.length, data });
});

app.get('/api/orders', (req, res) => {
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

app.post('/api/orders', (req, res) => {
  const { tableNumber, items } = req.body;
  if (!tableNumber || !items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Table number and items are required' });
  }
  const total = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
  const order = { id: uuidv4(), tableNumber, items, status: 'pending', total, createdAt: new Date() };
  orders.push(order);
  res.status(201).json({ success: true, data: order });
});

app.put('/api/orders/:id/status', (req, res) => {
  const idx = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Order not found' });
  const valid = ['pending', 'preparing', 'ready', 'delivered'];
  if (!valid.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid status' });
  orders[idx].status = req.body.status;
  res.json({ success: true, data: orders[idx] });
});

app.delete('/api/orders/:id', (req, res) => {
  const idx = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Order not found' });
  orders.splice(idx, 1);
  res.json({ success: true, message: 'Order cancelled' });
});

app.listen(PORT, () => {
  console.log('Restaurant System running at http://localhost:' + PORT);
});