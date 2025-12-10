const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');

mongoose.connect('mongodb://127.0.0.1:27017/glowup-hub')
    .then(() => {
        console.log('Connected to MongoDB');
        checkData();
    })
    .catch(err => console.log(err));

const checkData = async () => {
    try {
        const users = await User.find({});
        console.log('\n--- USERS ---');
        if (users.length === 0) {
            console.log('No users found.');
        } else {
            users.forEach(user => {
                console.log(`ID: ${user._id}, Name: ${user.name}, Email: ${user.email}`);
            });
        }

        const products = await Product.find({});
        console.log('\n--- PRODUCTS ---');
        if (products.length === 0) {
            console.log('No products found.');
        } else {
            products.forEach(product => {
                console.log(`ID: ${product.id}, Name: ${product.name}, Price: ${product.price}`);
            });
        }

        console.log('\n----------------');
        process.exit();
    } catch (error) {
        console.error('Error fetching data:', error);
        process.exit(1);
    }
};
