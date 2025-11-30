const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Load products
const productsPath = path.join(__dirname, 'data', 'products.json');
const getProducts = () => {
    const data = fs.readFileSync(productsPath);
    return JSON.parse(data);
};

// API Endpoints

// Get all products
app.get('/api/products', (req, res) => {
    try {
        const products = getProducts();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products' });
    }
});

// Get single product
app.get('/api/products/:id', (req, res) => {
    try {
        const products = getProducts();
        const product = products.find(p => p.id === parseInt(req.params.id));
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error fetching product' });
    }
});

// Create order
app.post('/api/orders', (req, res) => {
    const order = req.body;
    console.log('Order received:', order);
    // In a real app, we would save this to a database
    res.status(201).json({ message: 'Order placed successfully', orderId: Date.now() });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
