const express = require("express");
const router = express.Router();
const Joi = require("joi");

const { ToyModel, validateToy } = require("../models/toyModel");
const { auth } = require("../middlewares/auth");

router.get("/", async (req, res) => {
  const schema = Joi.object({
    skip: Joi.number().min(0).optional().default(0), 
  });

  const { error, value } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({ err: error.details });
  }

  const { skip } = value;

  try {
    const perPage = 10;
    const toys = await ToyModel.find({})
      .skip(skip * perPage)
      .limit(perPage)
      .sort({ _id: -1 });

    res.json(toys);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error fetching toys" });
  }
});

router.get("/search", async (req, res) => {
  const schema = Joi.object({
    s: Joi.string().trim().min(1).max(100).optional().default(''), 
    skip: Joi.number().min(0).optional().default(0), 
  });

  const { error, value } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({ err: error.details });
  }

  const { s, skip } = value;

  try {
    const perPage = 10;
    const toys = await ToyModel.find({
      $or: [
        { name: { $regex: s, $options: "i" } },
        { info: { $regex: s, $options: "i" } }
      ]
    })
      .skip(skip * perPage)
      .limit(perPage);

    res.json(toys);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error searching toys" });
  }
});

router.get("/category", async (req, res) => {
  const schema = Joi.object({
    catname: Joi.string().min(1).max(50).optional(), 
    skip: Joi.number().min(0).optional().default(0),
  });

  const { error, value } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({ err: error.details });
  }

  const { catname, skip } = value;

  try {
    const perPage = 10;
    const toys = await ToyModel.find({ category: catname })
      .skip(skip * perPage)
      .limit(perPage);

    res.json(toys);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error filtering by category" });
  }
});

router.get("/prices", async (req, res) => {
  const schema = Joi.object({
    min: Joi.number().min(0).optional().default(0),
    max: Joi.number().min(Joi.ref('min')).optional().default(Infinity), 
    skip: Joi.number().min(0).optional().default(0),
  });

  const { error, value } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({ err: error.details });
  }

  const { min, max, skip } = value;

  try {
    const perPage = 10;
    const toys = await ToyModel.find({
      price: { $gte: min, $lte: max }
    })
      .skip(skip * perPage)
      .limit(perPage);

    res.json(toys);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error filtering by price range" });
  }
});

router.get("/single/:id", async (req, res) => {
  try {
    const toy = await ToyModel.findById(req.params.id);
    if (!toy) {
      return res.status(404).json({ err: "Toy not found" });
    }
    res.json(toy);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error fetching toy by ID" });
  }
});

router.get("/count", async (req, res) => {
  try {
    const count = await ToyModel.countDocuments();
    res.json({ count });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error counting toys" });
  }
});

router.post("/", auth, async (req, res) => {
  const { error } = validateToy(req.body);
  if (error) {
    return res.status(400).json(error.details);
  }

  try {
    const toy = new ToyModel({
      ...req.body,
      user_id: req.tokenData._id
    });
    await toy.save();
    res.status(201).json(toy);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error creating toy" });
  }
});

router.put("/:id", auth, async (req, res) => {
  let toy;
  try {
    toy = await ToyModel.findById(req.params.id);
    if (!toy) {
      return res.status(404).json({ err: "Toy not found" });
    }
  } catch (err) {
    console.log(err);
    return res.status(502).json({ err: "Error finding toy" });
  }

  if (toy.user_id.toString() !== req.tokenData._id.toString()) {
    return res.status(403).json({ err: "You are not allowed to edit this toy" });
  }

  const { error } = validateToy(req.body);
  if (error) {
    return res.status(400).json(error.details);
  }

  try {
    Object.assign(toy, req.body);
    await toy.save();
    res.json(toy);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error updating toy" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  let toy;
  try {
    toy = await ToyModel.findById(req.params.id);
    if (!toy) {
      return res.status(404).json({ err: "Toy not found" });
    }
  } catch (err) {
    console.log(err);
    return res.status(502).json({ err: "Error finding toy" });
  }

  if (toy.user_id.toString() !== req.tokenData._id.toString()) {
    return res.status(403).json({ err: "You are not allowed to delete this toy" });
  }

  try {
    await toy.remove();
    res.json({ msg: "Toy deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: "Error deleting toy" });
  }
});

module.exports = router;
