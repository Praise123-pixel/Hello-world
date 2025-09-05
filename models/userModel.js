const mongoose = require('mongoose');

const formSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
//   role: {
//     type: String,
//     required: true
//   }
});

module.exports = mongoose.model('UserModels', formSchema);
