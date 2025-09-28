const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { validateUser, UserModel } = require("./models/userModel");
const { ToyModel, validateToy } = require("./models/toyModel"); 
const authMiddleware = require("./middleware/auth"); 
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is up and running!");
});

app.post("/users", async (req, res) => {
  const validBody = validateUser(req.body);
  if (validBody.error) {
    return res.status(400).json(validBody.error.details);
  }

  try {
    const existingUser = await UserModel.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(400).json({ err: "Email already exists" });
    }

    const user = new UserModel(req.body);
    user.password = await bcrypt.hash(user.password, 10); 
    await user.save();
    user.password = "******";  
    res.status(201).json(user);
  } catch (err) {
    console.error(err);
    res.status(502).json({ err: "Server error" });
  }
});

app.post("/users/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await UserModel.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "Email or password is incorrect" });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(400).json({ message: "Email or password is incorrect" });
  }

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
  res.json({ token });
});

app.post("/toys", authMiddleware, async (req, res) => {
  const validBody = validateToy(req.body);  
  if (validBody.error) {
    return res.status(400).json(validBody.error.details);
  }

  try {
    const newToy = new ToyModel({
      ...req.body,
      user_id: req.user._id, 
    });
    await newToy.save();
    res.status(201).json(newToy);
  } catch (err) {
    console.error(err);
    res.status(502).json({ err: "Server error" });
  }
});

app.get("/toys", async (req, res) => {
  const skip = parseInt(req.query.skip) || 0; 
  try {
    const toys = await ToyModel.find().skip(skip).limit(10);
    res.status(200).json(toys);
  } catch (err) {
    console.error(err);
    res.status(502).json({ err: "Server error" });
  }
});

const PORT = 3001;
mongoose.connect("mongodb://127.0.0.1:27017/toysDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });
