exports.isLoggedIn = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect("/login");
    }
    next();
};

exports.isAdmin = (req, res, next) => {
    if (req.session.role !== "admin") {
        return res.send("Ban khong co quyen");
    }
    next();
};