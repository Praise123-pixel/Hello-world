const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: true,
  },
  datebought: {
    type: Date,
    default: Date.now,
    required: true
  },
  productType: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true
    // unique: true,
    // trim: true
  },
  image: {
    type: String,
    required: false,
  },
  
});

module.exports = mongoose.model('StockModel', stockSchema);
