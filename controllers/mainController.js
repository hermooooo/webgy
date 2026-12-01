const User = require("../models/User");
const Mu = require("../models/Mu");
const Kapcsolat = require("../models/Kapcsolat");
const Alkoto = require("../models/Alkoto");
const Uzenet = require("../models/Uzenet");
const bcrypt = require("bcrypt");

exports.homeIndex = async (req, res) => {
  try {
    const muvekSzama = await Mu.countDocuments();
    const alkotokSzama = await Alkoto.countDocuments();
    const kapcsolatokSzama = await Kapcsolat.countDocuments();
    res.render("home", { muvekSzama, alkotokSzama, kapcsolatokSzama });
  } catch (err) {
    console.error(err);
    res.render("home", { muvekSzama: 0, alkotokSzama: 0, kapcsolatokSzama: 0 });
  }
};

exports.adatbazisIndex = async (req, res) => {
  try {
    const muvek = await Mu.find().sort({ ev: 1, id: 1 });
    const kapcsolatok = await Kapcsolat.find();
    const alkotok = await Alkoto.find();

    const alkotoMap = {};
    alkotok.forEach(a => {
      alkotoMap[a.id] = a.nev;
    });

    const osszesitettMuvek = muvek.map(m => {
      const muKapcsolatok = kapcsolatok.filter(k => k.muid === m.id);
      const zene = muKapcsolatok
        .filter(k => k.tipus === "zene")
        .map(k => alkotoMap[k.alkotoid] || "Ismeretlen")
        .join(", ");
      const szoveg = muKapcsolatok
        .filter(k => k.tipus === "szöveg")
        .map(k => alkotoMap[k.alkotoid] || "Ismeretlen")
        .join(", ");
      const forditas = muKapcsolatok
        .filter(k => k.tipus === "fordítás")
        .map(k => alkotoMap[k.alkotoid] || "Ismeretlen")
        .join(", ");

      return {
        id: m.id,
        cim: m.cim,
        eredeti: m.eredeti,
        szinhaz: m.szinhaz,
        ev: m.ev,
        felvonas: m.felvonas,
        kep: m.kep,
        zene: zene || "-",
        szoveg: szoveg || "-",
        forditas: forditas || "-"
      };
    });

    res.render("adatbazis", {
      muvek: osszesitettMuvek,
      alkotokCount: alkotok.length,
      kapcsolatokCount: kapcsolatok.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Adatbázis hiba történt.");
  }
};

exports.diagramIndex = async (req, res) => {
  try {
    const muvek = await Mu.find();
    const szinhazDb = {};

    muvek.forEach(m => {
      const nev = m.szinhaz || "Ismeretlen";
      szinhazDb[nev] = (szinhazDb[nev] || 0) + 1;
    });

    const szinhazak = Object.keys(szinhazDb);
    const darabszamok = Object.values(szinhazDb);

    res.render("diagram", { szinhazak, darabszamok });
  } catch (err) {
    console.error(err);
    res.status(500).send("Hiba a diagram adatainak lekérésekor.");
  }
};

exports.kapcsolatGet = (req, res) => {
  res.render("kapcsolat", { adatok: {}, errors: {} });
};

exports.kapcsolatPost = async (req, res) => {
  try {
    await Uzenet.create({
      nev: req.body.nev,
      email: req.body.email,
      targy: req.body.targy,
      uzenet: req.body.uzenet
    });
    req.session.message = "Üzenetét sikeresen rögzítettük az adatbázisban!";
    res.redirect("/kapcsolat");
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      return res.render("kapcsolat", { adatok: req.body, errors: err.errors });
    }
    res.status(500).send("Szerver hiba történt.");
  }
};

exports.uzenetekIndex = async (req, res) => {
  try {
    const uzenetek = await Uzenet.find().sort({ createdAt: -1 });
    res.render("uzenetek", { uzenetek });
  } catch (err) {
    console.error(err);
    res.status(500).send("Hiba az üzenetek betöltésekor.");
  }
};

exports.crudIndex = async (req, res) => {
  try {
    const muvek = await Mu.find().sort({ id: 1 });
    res.render("crud", { muvek });
  } catch (err) {
    console.error(err);
    res.status(500).send("Hiba a művek listázásakor.");
  }
};

exports.crudNewGet = async (req, res) => {
  const utolso = await Mu.findOne().sort({ id: -1 });
  const kovetkezoId = utolso ? utolso.id + 1 : 1;
  res.render("crud_new", { mu: { id: kovetkezoId }, errors: {} });
};

exports.crudInsertPost = async (req, res) => {
  try {
    await Mu.create({
      id: Number(req.body.id),
      cim: req.body.cim,
      eredeti: req.body.eredeti || "",
      szinhaz: req.body.szinhaz,
      ev: req.body.ev ? Number(req.body.ev) : undefined,
      felvonas: req.body.felvonas ? Number(req.body.felvonas) : undefined,
      kep: req.body.kep ? Number(req.body.kep) : undefined
    });
    req.session.message = "Új operett sikeresen hozzáadva!";
    res.redirect("/crud");
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      return res.render("crud_new", { mu: req.body, errors: err.errors });
    }
    if (err.code === 11000) {
      return res.render("crud_new", {
        mu: req.body,
        errors: { id: { message: "Ez az azonosító már létezik!" } }
      });
    }
    res.status(500).send("Hiba a mentés során.");
  }
};

exports.crudEditGet = async (req, res) => {
  try {
    const mu = await Mu.findById(req.params.id);
    if (!mu) {
      return res.redirect("/crud");
    }
    res.render("crud_edit", { mu, errors: {} });
  } catch (err) {
    console.error(err);
    res.redirect("/crud");
  }
};

exports.crudUpdatePost = async (req, res) => {
  try {
    await Mu.findByIdAndUpdate(
      req.body._id,
      {
        id: Number(req.body.id),
        cim: req.body.cim,
        eredeti: req.body.eredeti || "",
        szinhaz: req.body.szinhaz,
        ev: req.body.ev ? Number(req.body.ev) : null,
        felvonas: req.body.felvonas ? Number(req.body.felvonas) : null,
        kep: req.body.kep ? Number(req.body.kep) : null
      },
      { runValidators: true }
    );
    req.session.message = "A mű adatai sikeresen módosítva!";
    res.redirect("/crud");
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      return res.render("crud_edit", { mu: req.body, errors: err.errors });
    }
    res.status(500).send("Hiba a módosítás során.");
  }
};

exports.crudDelete = async (req, res) => {
  try {
    await Mu.findByIdAndDelete(req.params.id);
    req.session.message = "A mű törölve lett az adatbázisból.";
    res.redirect("/crud");
  } catch (err) {
    console.error(err);
    res.status(500).send("Hiba a törlés során.");
  }
};

exports.registerGet = (req, res) => {
  res.render("register");
};

exports.registerPost = async (req, res) => {
  try {
    const existingUser = await User.findOne({ username: req.body.username });
    if (existingUser) {
      req.session.message = "Már van ilyen felhasználó!";
      return res.redirect("/register");
    }
    if (!req.body.username || req.body.username.length < 3 || !req.body.password || req.body.password.length < 3) {
      req.session.message = "A felhasználónév és a jelszó legalább 3 karakter legyen!";
      return res.redirect("/register");
    }
    const hash = await bcrypt.hash(req.body.password, 10);
    await User.create({
      username: req.body.username,
      password: hash,
      role: "user"
    });
    req.session.message = "Sikeres regisztráció! Most már bejelentkezhet.";
    res.redirect("/login");
  } catch (err) {
    console.error(err);
    req.session.message = "Hiba történt a regisztráció során.";
    res.redirect("/register");
  }
};

exports.loginGet = (req, res) => {
  res.render("login");
};

exports.loginPost = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.body.username });
    if (!user) {
      req.session.message = "Nem sikerült a bejelentkezés!";
      return res.redirect("/login");
    }
    const ok = await bcrypt.compare(req.body.password, user.password);
    if (!ok) {
      req.session.message = "Nem sikerült a bejelentkezés!";
      return res.redirect("/login");
    }
    req.session.user = {
      id: user._id,
      username: user.username,
      role: user.role
    };
    if (user.role === "admin") {
      res.redirect("/crud");
    } else {
      res.redirect("/uzenetek");
    }
  } catch (err) {
    console.error(err);
    req.session.message = "Hiba történt a bejelentkezés során.";
    res.redirect("/login");
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
};
