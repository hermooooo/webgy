const mongoose = require("mongoose");

const kapcsolatSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  muid: { type: Number, required: true },
  tipus: { type: String, required: true },
  alkotoid: { type: Number, required: true }
}, {
  collection: "kapcsolat",
  versionKey: false
});

module.exports = mongoose.model("Kapcsolat", kapcsolatSchema);
