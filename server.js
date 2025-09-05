//1.Dependencies
const express = require("express");
const path = require("path");
const mongoose = require('mongoose');

require('dotenv').config();

//import routes
const classRoutes = require("./routes/classRoutes");
const authRoutes = require("./routes/authRoutes");
const stockRoutes = require("./routes/stockRoutes");

//2.Instantiations
const app = express();
const port = 3000;

//3.Configurations
mongoose.connect(process.env.MONGODB_URL, {
  // useNewUrlParser: true,
  // useUnifiedTopology: true
});

// setting up mongodb connection
mongoose.connection
  .on('open', () => {
    console.log('Mongoose connection open');
  })
  .on('error', (err) => {
    console.log(`Connection error: ${err.message}`);
  });

// setting view engine to pug
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));


//4.Middle ware
//app.use(express.static("public"));  //static files
app.use(express.static(path.join(__dirname,"public")));

app.use(express.urlencoded({ extented:true })); // helps to pass data from forms

//Simple request time logger for a specific route

app.use("/about", (req, res, next) => {
  console.log("A new request received at " + Date.now());
  next();
});

// Simple request time logger
// app.use((req, res, next) => {
//    console.log("A new request received at " + Date.now());

// next();
// });

// 5.Routes
// Using imported routes

app.use("/",classRoutes);
app.use("/",authRoutes);
app.use("/",stockRoutes);






//non existent route handler
app.use((req, res) => {
  res.status(404).send("Oops!Route  not found.");
});


//6.Bootstrapping Server
//this should always be the last line in this file.
app.listen(port, () => console.log(`listening on port ${port}`));