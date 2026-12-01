const mongoose = require("mongoose");

const alkotoSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  nev: { type: String, required: true }
}, {
  collection: "alkoto",
  versionKey: false
});

module.exports = mongoose.model("Alkoto", alkotoSchema);
