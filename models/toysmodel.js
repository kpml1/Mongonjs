const mongoose = require("mongoose");
const Joi = require("joi");

const toySchema = new mongoose.Schema({
  name: { type: String, required: true },
  info: { type: String },
  category: { 
    type: String, 
    required: true,
    enum: ['Action Figure', 'Doll', 'Puzzle', 'Game'], 
  },
  img_url: { type: String },
  price: { type: Number, required: true },
  date_created: { type: Date, default: Date.now },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

const ToyModel = mongoose.model("Toy", toySchema);

const validateToy = (_reqBody) => {
  const joiSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    info: Joi.string().min(2).max(500).allow(""), 
    category: Joi.string().min(2).max(100).valid('Action Figure', 'Doll', 'Puzzle', 'Game').required(), // קטגוריה מוגדרת מראש
    img_url: Joi.string().uri().allow(""), 
    price: Joi.number().min(0).max(10000).required() 
  });

  return joiSchema.validate(_reqBody);
};

module.exports = {
  ToyModel,
  validateToy
};
