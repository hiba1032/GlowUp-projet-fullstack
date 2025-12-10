const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @route   GET /api/cart/:userId
// @desc    Get user cart
// @access  Public (should be private)
router.get('/:userId', async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.params.userId }).populate('items.product');

        if (!cart) {
            return res.json({ items: [] });
        }

        res.json(cart);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Public (should be private)
router.post('/add', async (req, res) => {
    const { userId, productId, quantity } = req.body;

    try {
        let cart = await Cart.findOne({ user: userId });

        let productObjectId = productId;

        // Check if productId is a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            // Assume it's the numeric id
            const product = await Product.findOne({ id: productId });
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }
            productObjectId = product._id;
        }

        if (!cart) {
            cart = await Cart.create({
                user: userId,
                items: [{ product: productObjectId, quantity: quantity || 1 }]
            });
        } else {
            // Check if product already exists in cart
            const itemIndex = cart.items.findIndex(p => p.product.toString() === productObjectId.toString());

            if (itemIndex > -1) {
                // Product exists in the cart, update the quantity
                cart.items[itemIndex].quantity += quantity || 1;
            } else {
                // Product does not exist in cart, add new item
                cart.items.push({ product: productObjectId, quantity: quantity || 1 });
            }
            await cart.save();
        }

        const populatedCart = await Cart.findById(cart._id).populate('items.product');
        res.json(populatedCart);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/cart/:userId/item/:itemId
// @desc    Remove item from cart
// @access  Public (should be private)
router.delete('/:userId/item/:itemId', async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.params.userId });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = cart.items.filter(item => item._id.toString() !== req.params.itemId);
        await cart.save();

        const populatedCart = await Cart.findById(cart._id).populate('items.product');
        res.json(populatedCart);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
