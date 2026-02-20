const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const methodOverride = require("method-override");

const app = express();

// ======================
// CONNECT DATABASE
// ======================
mongoose.connect("mongodb://127.0.0.1:27017/todo", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// ======================
// MIDDLEWARE
// ======================
app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.use(session({
  secret: "secretkey",
  resave: false,
  saveUninitialized: false
}));

// Truyền user vào tất cả view
app.use((req, res, next) => {
  res.locals.currentUser = req.session.userId;
  res.locals.currentRole = req.session.role;
  next();
});

// ======================
// ROUTES
// ======================
app.use(require("./routes/userRoutes"));
app.use(require("./routes/taskRoutes"));

// ======================
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});