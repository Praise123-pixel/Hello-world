const express = require("express");
const router = express.Router();
const path = require('path')

// router .get("/", (req, res) => {
//   // new
//   res.send("Homepage! Hello world.")
// });

// router .post("/about", (req, res) => {
//   res.send("Got a POST request");
// });

// Manager's rout
router .get("/register-manager", (req, res) =>{
  res.sendFile(__dirname + "/html/manager.html");
})


router .post("/about", (req, res) => {
  console.log(req, body);
});

// Sale's agent rout
 router .get("/register-sales", (req, res) =>{
  res.sendFile(__dirname + "/html/sales.html");
})

router .post("/about", (req, res) => {
  console.log(req, body);
});

// Stock's rout
 router .get("/register-stock", (req, res) =>{
  res.sendFile(__dirname + "/html/stock.html");
})

router .post("/about", (req, res) => {
  console.log(req, body);
});

router .get("/about", (req, res) => {
  // new
  res.send("About page. Nice.");
});

router .get("/praise", (req, res) => {
  // new
  res.send("Praise's page.");
});

router .post("/about", (req, res) => {
  res.send("Got a POST request");
});
router .put("/user", (req, res) => {
  res.send("Got a PUT request at /user");
});
router .delete("/user", (req, res) => {
  res.send("Got a DELETE request at /user");
});

//path parameters and query strings
//path params
router .get("/pathparams/:username", (req, res) => {
  res.send(`this is the username ` + req.params.username);
});

//query strings
router .get("/students", (req, res) => {
  res.send(
    `This is  ` +
      req.query.name +
      ` from cohort ` +
      req.query.cohort +
      ` class of ` +
      req.query.class +
      ` she is ` +
      req.query.gender
  );
});

//router .METHOD(PATH, HANDLER);
//SERVING HTML FILES
//Home page route

router .get("/", (req, res) => {
  res.sendFile(path.join(__dirname + "/../html/index.html"));
});

router .post("/", (req, res) => {
  console.log(req.body);
});

router .get("/about", (req, res) => {
  res.send("About page");
});

// router .use((req, res, next) => {
//   console.log("A new request received at " + Date.now());
//   next();
// });

//be able to get the forms

router .get("/forms", (req, res) => {
  res.sendFile(path.join(__dirname + "/../html/form.html"));
});

router .post("/forms", (req, res) => {
  console.log(req.body);
});

module.exports = router

// router .get(/registeruser, (req, res) => {
//   res.sendFile(__dirname + "/html/land.html");
// });