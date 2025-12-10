const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

const testCartFlow = async () => {
    try {
        console.log('1. Logging in...');
        // Login with a known user (from seeder) or create one
        // Let's try to login with the first user from seeder if possible, or just register a new one to be safe
        const email = 'test_' + Date.now() + '@example.com';
        const password = 'password123';

        let user;
        try {
            const registerRes = await axios.post(`${API_URL}/auth/register`, {
                name: 'Test User',
                email,
                password
            });
            user = registerRes.data;
            console.log('   Registered new user:', user._id);
        } catch (e) {
            console.log('   Registration failed, trying login...');
            // Fallback to login if needed, but unique email should work
        }

        if (!user) {
            console.error('Failed to get user');
            return;
        }

        console.log('2. Fetching products...');
        const productsRes = await axios.get(`${API_URL}/products`);
        const products = productsRes.data;
        if (products.length === 0) {
            console.error('No products found');
            return;
        }
        const product = products[0];
        console.log('   Found product:', product.name, 'ID:', product.id, '_id:', product._id);

        console.log('3. Adding to cart (using _id)...');
        try {
            const addRes = await axios.post(`${API_URL}/cart/add`, {
                userId: user._id,
                productId: product._id,
                quantity: 1
            });
            console.log('   Added to cart successfully. Cart items:', addRes.data.items.length);
        } catch (e) {
            console.error('   Failed to add to cart (using _id):');
            if (e.response) {
                console.error('   Status:', e.response.status);
                console.error('   Data:', e.response.data.substring(0, 200)); // Print first 200 chars
            } else {
                console.error('   Error:', e.message);
            }
        }

        console.log('4. Adding to cart (using numeric id)...');
        try {
            const addResNum = await axios.post(`${API_URL}/cart/add`, {
                userId: user._id,
                productId: product.id, // Numeric ID
                quantity: 1
            });
            console.log('   Added to cart successfully (numeric). Cart items:', addResNum.data.items.length);
        } catch (e) {
            console.error('   Failed to add to cart (using numeric id):');
            if (e.response) {
                console.error('   Status:', e.response.status);
                console.error('   Data:', e.response.data.substring(0, 200));
            } else {
                console.error('   Error:', e.message);
            }
        }

        console.log('5. Fetching cart...');
        try {
            const cartRes = await axios.get(`${API_URL}/cart/${user._id}`);
            console.log('   Fetched cart. Items:', cartRes.data.items.length);
        } catch (e) {
            console.error('   Failed to fetch cart:', e.response ? e.response.data : e.message);
        }

    } catch (error) {
        console.error('Test failed:', error.message);
    }
};

testCartFlow();
