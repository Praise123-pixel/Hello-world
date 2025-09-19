const express = require("express");
const router = express.Router();
const passport = require('passport');
const UserModel = require("../models/userModel");
const StockModel = require("../models/stockModel");

//getting the form page
router.get("/form", (req, res) => {
  res.render("form", { title: "form page" });
});

router.post("/form", async (req, res) => {               
  try {
    const user = new UserModel(req.body);
    console.log(req.body);
    let existingUser = await UserModel.findOne({email:req.body.email});
    if (existingUser){
      return res.status(400).send("Already registered email")
    }else{
      await UserModel.register(user, req.body.password,(error)=>{
         if(error){
            throw error;
         }
         res.redirect("/login");
      })
    }
  } catch (error) {
   res.status(400).send("Try again")
  } 
  // added this res.redirect that directs me to the login page from form page.
});
  
  

router.get("/manager", (req, res) => {
  res.render("manager", { title: "manager page" });
});

router.post("/manager", (req, res) => {
  console.log(req.body);
  res.redirect("/dashboard");
});

router.get("/login", (req, res) => {
  res.render("login", { title: "login page" });
});

router.post("/login", passport.authenticate("local", {failureRedirect:'/login'}), (req, res) => {
req.session.user = req.user;
if(req.user.role === "manager"){
  res.redirect("/dashboard")
}else if(req.user.role === "agent"){
  res.redirect("/Addsales")
}else (res.render("noneuser"))
});


router.get("/logout", (req,res) =>{
  if(req.session){
    req.session.destroy((error)=>{
      if (error){
        return res.status(500).send('Error logging out')
      }
      res.redirect('/')
    })
  }
});

router.get('/getusers', async(req,res)=>{
  try {
    let users = await UserModel.find().sort({$natural: -1});
    console.log(users)
     res.render('usertable',{users});  
  } catch (error) {
    res.status(400).send('Users not found')
  }
});


// router.get("/getusers", async(req, res) => {
//   try {
//     let users = await UserModel.find().sort({$natural: -1});
//     console.log('usertable',{user});
    
//   } catch (error) {
//     res.status(400).send("Users not found.");
//   }
//   res.render("usertable",)
// });

// router.get("/dashboard", async (req, res) => {
//   try {
//     // Expenses for buying wood stock
//     let totalExpenseTimber = await WoodStock.aggregate([
//       { $match: { productName: "Timber" } }, // Change "Timber" to the product name you want
//       {
//         $group: {
//           _id: null,
//           totalQuantity: { $sum: "$quantity" },
//           totalPrice: { $sum: { $multiply: ["$quantity", "$price"] } }
//         }
//       }
//     ]);

//     // Set default values if no expenses are found
//     totalExpenseTimber = totalExpenseTimber[0] ?? {
//       totalQuantity: 0,
//       totalPrice: 0
//     };

//     res.render("Dashboard", {
//       totalExpenseTimber,
//       // totalExpensesHardwood, // define these before using them
//       // totalExpensesPoles
//     });

//   } catch (error) {
//     console.error("Aggregation Error:", error.message);
//     res.status(400).send("Unable to find the Item from the DB");
//   }
// });






module.exports = router;
