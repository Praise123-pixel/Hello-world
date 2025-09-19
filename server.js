// 1. Dependencies
const express = require("express");
const methodOverride = require("method-override");
const path = require("path");
const mongoose = require("mongoose");
const passport = require("passport");
const expressSession = require("express-session");
const MongoStore = require("connect-mongo");
const moment = require("moment");

require("dotenv").config();
const UserModel = require("./models/userModel");

// Import routes
const classRoutes = require("./routes/classRoutes");
const authRoutes = require("./routes/authRoutes");
const stockRoutes = require("./routes/stockRoutes");
const salesRoutes = require("./routes/salesRoutes");
const usersRoutes = require("./routes/usersRoutes");

// 2. Instantiations
const app = express();
const port = 3000;

// 3. Configurations
app.locals.moment = moment;
mongoose.connect(process.env.MONGODB_URL);

mongoose.connection
  .on("open", () => {
    console.log("Mongoose connection open");
  })
  .on("error", (err) => {
    console.log(`Connection error: ${err.message}`);
  });

// View engine setup
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

// 4. Middleware
app.use(express.static(path.join(__dirname, "public")));
app.use("/public/uploads", express.static(path.join(__dirname, "public/uploads")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ ADD THIS LINE — must be after body parsers
app.use(methodOverride("_method"));

// Express session configs
app.use(
  expressSession({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URL }),
    cookie: { maxAge: 24 * 60 * 60 * 1000 }, // One day
  })
);

// Passport configs
app.use(passport.initialize());
app.use(passport.session());

// Passport strategy
passport.use(UserModel.createStrategy());
passport.serializeUser(UserModel.serializeUser());
passport.deserializeUser(UserModel.deserializeUser());

// 5. Routes
app.use("/", classRoutes);
app.use("/", authRoutes);
app.use("/", stockRoutes);
app.use("/", salesRoutes);
app.use("/", usersRoutes);

// Non-existent route handler
app.use((req, res) => {
  res.status(404).send("Oops! Route not found.");
});

// 6. Bootstrapping Server
app.listen(port, () => console.log(`listening on port ${port}`));
