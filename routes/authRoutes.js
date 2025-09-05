const express = require("express");
const router = express.Router();

const UserModel = require("../models/userModel")
//getting the form page
router.get("/form", (req, res) => {
  res.render("form", { title: "form page" });
});

router.post("/form", (req, res) => {
  const user =new UserModel(req.body);
    console.log(req.body);
  user.save()
  res.redirect("/login");
});

router.get("/manager", (req, res) => {
  res.render("manager", { title: "manager page" });
});

router.post("/manager", (req, res) => {
  console.log(req.body);
  res.redirect("/login");
});

router.get("/login", (req, res) => {
  res.render("login", { title: "login page" });
});

router.post("/login", (req, res) => {
  console.log(req.body);
  res.redirect("/stock");
});

// router.get("/stock", (req, res) => {
//   res.render("stock", { title: "stock page" });
// });

// router.post("/stock ", (req, res) => {
//   console.log(req.body);
//   res.redirect("/stock");
















module.exports = router;
