const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const formSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  //  phone: {
  //   type: String,
  //   required: true
  // },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
    // default: "manager"
  },
});

formSchema.plugin(passportLocalMongoose, {
  usernameField:"email",
});
module.exports = mongoose.model("UserModel", formSchema);
