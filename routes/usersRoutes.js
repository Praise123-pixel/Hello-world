const express = require("express");
const router = express.Router();

// router.get("/newdashboard", async (req, res) => {
//   try {
//     // expenses for buying wood- stock
//     let totalCost
//   } catch (error) {
    
//   }
// })

router.get("/users", (req, res) => {
  res.render("users");
});

router.post("/users", (req, res) => {
  console.log(req.body);
  res.redirect("/dashboard");
});


router.get("/users", async (req, res) => {
  try {
    const users = await UserModel.find();
    res.render("userstable", { users }); // 👈 pass users to Pug
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Getting users from the database
router.get("/userstable", async (req, res) => {
  try {
    let users = await UserModelModel.find().sort({ $natural: -1 });
    console.log(users)
    res.render("userstable",{users} );
  } catch (error) {
    res.status(400).send("Unable to get users from the database.");
  }
});
// // Show Registration Form
// router.get("/users", (req, res) => {
//   res.render("users"); // Only renders the form
// });

// // Handle Registration and Redirect to Users Table
// router.post("/users", async (req, res) => {
//   try {
//     const { fullName, email, password, phone, role } = req.body;
//     if (!fullName || !email || !password || !phone || !role) {
//       return res.status(400).send("All fields are required.");
//     }
//     await new UserModel({ fullName, email, password, phone, role }).save();
//     res.redirect("/usersTable"); // Redirect to users table page
//   } catch (err) {
//     console.error("Error creating user:", err);
//     res.status(500).send("Failed to save user");
//   }
// });

// // Show Users Table Page
// router.get("/usersTable", async (req, res) => {
//   try {
//     const users = await UserModel.find();
//     res.render("usersTable", { users }); // Pass users to usersTable.pug
//   } catch (err) {
//     console.error("Error fetching users:", err);
//     res.status(500).send("Failed to load users");
//   }
// });















module.exports = router;
