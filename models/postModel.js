const mongoose = require("mongoose");
const Joi = require("joi");

const schema = new mongoose.Schema({
  title: { type: String, required: true },
  info: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }, 
}, { timestamps: true });

exports.PostModel = mongoose.model("posts", schema);

exports.validPost = (_reqBody) => {
  const JoiSchema = Joi.object({
    title: Joi.string().min(2).max(150).required().messages({
     
    }),
    info: Joi.string().min(2).max(500).required().messages({
    
    }),
    status: Joi.string().valid('active', 'inactive') 
  });

  return JoiSchema.validate(_reqBody);
}
