const mongoose = require("mongoose");

const uzenetSchema = new mongoose.Schema({
  nev: {
    type: String,
    required: [true, "A név megadása kötelező!"],
    minlength: [3, "A név legalább 3 karakter hosszú legyen!"]
  },
  email: {
    type: String,
    required: [true, "Az e-mail cím megadása kötelező!"],
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Érvénytelen e-mail cím formátum!"]
  },
  targy: {
    type: String,
    required: [true, "A tárgy megadása kötelező!"],
    minlength: [3, "A tárgy legalább 3 karakter hosszú legyen!"]
  },
  uzenet: {
    type: String,
    required: [true, "Az üzenet szövege kötelező!"],
    minlength: [10, "Az üzenet legalább 10 karakter hosszú legyen!"]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: "uzenetek",
  versionKey: false
});

module.exports = mongoose.model("Uzenet", uzenetSchema);
