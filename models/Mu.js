const mongoose = require("mongoose");

const muSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: [true, "Az azonosító megadása kötelező!"],
    unique: true
  },
  cim: {
    type: String,
    required: [true, "A mű címének megadása kötelező!"],
    minlength: [2, "A cím legalább 2 karakter hosszú legyen!"]
  },
  eredeti: {
    type: String,
    default: ""
  },
  szinhaz: {
    type: String,
    required: [true, "A színház nevének megadása kötelező!"],
    minlength: [3, "A színház neve legalább 3 karakter legyen!"]
  },
  ev: {
    type: Number,
    min: [1800, "Az évszám legalább 1800 legyen!"],
    max: [2030, "Érvénytelen évszám!"]
  },
  felvonas: {
    type: Number,
    min: [1, "A felvonások száma legalább 1 legyen!"]
  },
  kep: {
    type: Number,
    min: [0, "A képek száma nem lehet negatív!"]
  }
}, {
  collection: "mu",
  versionKey: false
});

module.exports = mongoose.model("Mu", muSchema);
