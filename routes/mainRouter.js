const router = require("express").Router();
const controller = require("../controllers/mainController");

const isLoggedIn = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  res.redirect("/login");
};

const isAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === "admin") {
    return next();
  }
  res.redirect("/");
};

router.get("/", controller.homeIndex);
router.get("/adatbazis", controller.adatbazisIndex);
router.get("/diagram", controller.diagramIndex);

router.get("/kapcsolat", controller.kapcsolatGet);
router.post("/kapcsolat", controller.kapcsolatPost);

router.get("/uzenetek", isLoggedIn, controller.uzenetekIndex);

router.get("/crud", isAdmin, controller.crudIndex);
router.get("/crud/new", isAdmin, controller.crudNewGet);
router.post("/crud/insert", isAdmin, controller.crudInsertPost);
router.get("/crud/edit/:id", isAdmin, controller.crudEditGet);
router.post("/crud/update", isAdmin, controller.crudUpdatePost);
router.get("/crud/delete/:id", isAdmin, controller.crudDelete);

router.get("/register", controller.registerGet);
router.post("/register", controller.registerPost);
router.get("/login", controller.loginGet);
router.post("/login", controller.loginPost);
router.get("/logout", controller.logout);

module.exports = router;
