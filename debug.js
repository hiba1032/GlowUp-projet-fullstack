const mongoose = require('mongoose');

console.log('Attempting to connect to MongoDB (127.0.0.1)...');

// Mongoose 8 defaults are good, no need for options
mongoose.connect('mongodb://127.0.0.1:27017/glowup-hub')
    .then(() => {
        console.log('MongoDB Connected Successfully!');
        process.exit(0);
    })
    .catch(err => {
        console.error('MongoDB Connection Error:', err);
        process.exit(1);
    });
