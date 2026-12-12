import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  const isCsv =
    file.originalname.toLowerCase().endsWith(".csv") &&
    [
      "text/csv",
      "application/vnd.ms-excel",
      "application/csv",
      "text/plain",
    ].includes(file.mimetype);

  if (!isCsv) {
    return callback(new Error("Only CSV files are allowed."));
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;
