const express = require("express");
const mongoose = require("mongoose");
const { PostModel, validPost } = require("../models/postModel");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const data = await PostModel.find({});
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(502).json({ err: "There was an error, try again later" });
  }
});

router.get("/single/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ err: "Invalid ID format" });
  }

  try {
    const data = await PostModel.findById(id);
    if (!data) {
      return res.status(404).json({ err: "Post not found" });
    }
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(502).json({ err: "There was an error, try again later" });
  }
});

router.post("/", async (req, res) => {
  const validBody = validPost(req.body);
  if (validBody.error) {
    return res.status(400).json({ error: validBody.error.details });
  }

  try {
    const postItem = new PostModel(req.body);
    await postItem.save();
    res.status(201).json(postItem);
  } catch (err) {
    console.error(err);
    res.status(502).json({ err: "There was an error saving the post" });
  }
});

module.exports = router;
