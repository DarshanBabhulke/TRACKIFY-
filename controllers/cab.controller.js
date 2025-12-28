exports.createCab = (req, res) => {
  res.status(200).json({ message: "Create cab API working" });
};

exports.getCabs = (req, res) => {
  res.status(200).json({ message: "Get cabs API working" });
};
