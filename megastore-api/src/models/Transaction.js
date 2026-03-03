const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    transaction_id: { type: String, required: true, unique: true },
    date:           { type: Date,   required: true },
    customer: {
    name:  { type: String, required: true },
    email: { type: String, required: true },
    address: String
    },
    items: [{
    sku:        String,
    name:       String,
    qty:        Number,
    unit_price: Number
    }],
    supplier_name: String,
    total_amount:  Number
});

module.exports = mongoose.model('Transaction', transactionSchema);