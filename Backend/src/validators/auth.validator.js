import {body, validationResult} from "express-validator";

function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

export const registerValidator = [
  body("email")
    .isEmail()
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 }),
  body("contact")
    .isMobilePhone()
    .withMessage("Invalid contact number")
    .matches(/^\d{10}$/)
    .withMessage("Contact number must be 10 digits"),
  body("fullname")
    .notEmpty()
    .withMessage("Full name is required"),
  body("isSeller")
    .isBoolean()
    .withMessage("isSeller must be a boolean"),
  validateRequest
];

  

