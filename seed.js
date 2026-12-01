require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");
const Mu = require("./models/Mu");
const Kapcsolat = require("./models/Kapcsolat");
const Alkoto = require("./models/Alkoto");

const alkotok = [
  { id: 1, nev: "Kálmán Imre" },
  { id: 2, nev: "Lehár Ferenc" },
  { id: 3, nev: "Huszka Jenő" },
  { id: 4, nev: "Kacsóh Pongrác" },
  { id: 5, nev: "Ábrahám Pál" },
  { id: 6, nev: "Jacobi Viktor" },
  { id: 7, nev: "Szirmai Albert" },
  { id: 8, nev: "Fényes Szabolcs" },
  { id: 9, nev: "Johann Strauss" },
  { id: 10, nev: "Stein Leo" },
  { id: 11, nev: "Jenbach Béla" },
  { id: 12, nev: "Gábor Andor" },
  { id: 13, nev: "Bakonyi Károly" },
  { id: 14, nev: "Martos Ferenc" },
  { id: 15, nev: "Heltai Jenő" },
  { id: 16, nev: "Bródy Miksa" },
  { id: 17, nev: "Harmath Imre" },
  { id: 18, nev: "Békeffi István" },
  { id: 19, nev: "Mérei Adolf" },
  { id: 20, nev: "Harsányi Zsolt" }
];

const muvek = [
  { id: 1, cim: "Bob herceg", eredeti: "", szinhaz: "Népszínház", ev: 1902, felvonas: 3, kep: 3 },
  { id: 2, cim: "János vitéz", eredeti: "", szinhaz: "Király Színház", ev: 1904, felvonas: 3, kep: 4 },
  { id: 3, cim: "A víg özvegy", eredeti: "Die lustige Witwe", szinhaz: "Theater an der Wien", ev: 1905, felvonas: 3, kep: 3 },
  { id: 4, cim: "Luxemburg grófja", eredeti: "Der Graf von Luxemburg", szinhaz: "Theater an der Wien", ev: 1909, felvonas: 3, kep: 3 },
  { id: 5, cim: "Cigányszerelem", eredeti: "Zigeunerliebe", szinhaz: "Carltheater", ev: 1910, felvonas: 3, kep: 3 },
  { id: 6, cim: "Leányvásár", eredeti: "", szinhaz: "Király Színház", ev: 1911, felvonas: 3, kep: 3 },
  { id: 7, cim: "Sybill", eredeti: "", szinhaz: "Király Színház", ev: 1914, felvonas: 3, kep: 3 },
  { id: 8, cim: "Csárdáskirálynő", eredeti: "Die Csárdásfürstin", szinhaz: "Johann Strauss Theater", ev: 1915, felvonas: 3, kep: 3 },
  { id: 9, cim: "Mágnás Miska", eredeti: "", szinhaz: "Király Színház", ev: 1916, felvonas: 3, kep: 3 },
  { id: 10, cim: "Marica grófnő", eredeti: "Gräfin Mariza", szinhaz: "Theater an der Wien", ev: 1924, felvonas: 3, kep: 3 },
  { id: 11, cim: "A cirkuszhercegnő", eredeti: "Die Zirkusprinzessin", szinhaz: "Theater an der Wien", ev: 1926, felvonas: 3, kep: 3 },
  { id: 12, cim: "A mosoly országa", eredeti: "Das Land des Lächelns", szinhaz: "Metropol-Theater", ev: 1929, felvonas: 3, kep: 3 },
  { id: 13, cim: "Viktória", eredeti: "Viktoria und ihr Husar", szinhaz: "Király Színház", ev: 1930, felvonas: 3, kep: 4 },
  { id: 14, cim: "Bál a Savoyban", eredeti: "Ball im Savoy", szinhaz: "Grosses Schauspielhaus", ev: 1932, felvonas: 3, kep: 3 },
  { id: 15, cim: "Mária főhadnagy", eredeti: "", szinhaz: "Fővárosi Operettszínház", ev: 1942, felvonas: 3, kep: 3 }
];

const kapcsolatok = [
  { id: 1, muid: 1, tipus: "zene", alkotoid: 3 },
  { id: 2, muid: 1, tipus: "szöveg", alkotoid: 13 },
  { id: 3, muid: 1, tipus: "szöveg", alkotoid: 14 },
  { id: 4, muid: 2, tipus: "zene", alkotoid: 4 },
  { id: 5, muid: 2, tipus: "szöveg", alkotoid: 13 },
  { id: 6, muid: 2, tipus: "szöveg", alkotoid: 15 },
  { id: 7, muid: 3, tipus: "zene", alkotoid: 2 },
  { id: 8, muid: 3, tipus: "szöveg", alkotoid: 10 },
  { id: 9, muid: 3, tipus: "fordítás", alkotoid: 19 },
  { id: 10, muid: 4, tipus: "zene", alkotoid: 2 },
  { id: 11, muid: 4, tipus: "fordítás", alkotoid: 12 },
  { id: 12, muid: 5, tipus: "zene", alkotoid: 2 },
  { id: 13, muid: 5, tipus: "fordítás", alkotoid: 12 },
  { id: 14, muid: 6, tipus: "zene", alkotoid: 6 },
  { id: 15, muid: 6, tipus: "szöveg", alkotoid: 14 },
  { id: 16, muid: 6, tipus: "szöveg", alkotoid: 16 },
  { id: 17, muid: 7, tipus: "zene", alkotoid: 6 },
  { id: 18, muid: 7, tipus: "szöveg", alkotoid: 14 },
  { id: 19, muid: 7, tipus: "szöveg", alkotoid: 16 },
  { id: 20, muid: 8, tipus: "zene", alkotoid: 1 },
  { id: 21, muid: 8, tipus: "szöveg", alkotoid: 10 },
  { id: 22, muid: 8, tipus: "szöveg", alkotoid: 11 },
  { id: 23, muid: 8, tipus: "fordítás", alkotoid: 12 },
  { id: 24, muid: 9, tipus: "zene", alkotoid: 7 },
  { id: 25, muid: 9, tipus: "szöveg", alkotoid: 13 },
  { id: 26, muid: 9, tipus: "szöveg", alkotoid: 12 },
  { id: 27, muid: 10, tipus: "zene", alkotoid: 1 },
  { id: 28, muid: 10, tipus: "fordítás", alkotoid: 20 },
  { id: 29, muid: 11, tipus: "zene", alkotoid: 1 },
  { id: 30, muid: 11, tipus: "fordítás", alkotoid: 20 },
  { id: 31, muid: 12, tipus: "zene", alkotoid: 2 },
  { id: 32, muid: 12, tipus: "fordítás", alkotoid: 20 },
  { id: 33, muid: 13, tipus: "zene", alkotoid: 5 },
  { id: 34, muid: 13, tipus: "szöveg", alkotoid: 17 },
  { id: 35, muid: 14, tipus: "zene", alkotoid: 5 },
  { id: 36, muid: 14, tipus: "fordítás", alkotoid: 17 },
  { id: 37, muid: 15, tipus: "zene", alkotoid: 3 },
  { id: 38, muid: 15, tipus: "szöveg", alkotoid: 18 }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB kapcsolat létrejött.");

    await Alkoto.deleteMany({});
    await Mu.deleteMany({});
    await Kapcsolat.deleteMany({});
    await User.deleteMany({});

    await Alkoto.insertMany(alkotok);
    await Mu.insertMany(muvek);
    await Kapcsolat.insertMany(kapcsolatok);

    const adminHash = await bcrypt.hash("admin123", 10);
    const userHash = await bcrypt.hash("aaa", 10);

    await User.create([
      { username: "admin", password: adminHash, role: "admin" },
      { username: "aaa", password: userHash, role: "user" }
    ]);

    console.log("Adatbázis sikeresen feltöltve (admin / admin123 és aaa / aaa).");
    await mongoose.connection.close();
  } catch (err) {
    console.error("Hiba a feltöltés során:", err);
  }
};

seedDatabase();
