const mongoose = require("mongoose");
const Joi = require("joi");
const jwt = require("jsonwebtoken");

const schema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true }, 
  password: { type: String, required: true },
    role: { type: String, default: "USER" }
}, { timestamps: true });

exports.UserModel = mongoose.model("users", schema);

exports.createToken = (user_id) => {
  const token = jwt.sign({ _id: user_id }, process.env.JWT_SECRET);
  return token;
}

exports.validUser = (_reqBody) => {
  const JoiSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().min(2).max(100).email().required(),
    password: Joi.string().min(6).max(100).required() 
  });

  return JoiSchema.validate(_reqBody);
}

exports.validLogin = (_reqBody) => {
  const JoiSchema = Joi.object({
    email: Joi.string().min(2).max(100).email().required(),
    password: Joi.string().min(6).max(100).required() 
  });

  return JoiSchema.validate(_reqBody);
}
