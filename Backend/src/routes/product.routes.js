import express from 'express'
import { authenticateSeller } from '../middlewares/auth.middleware.js';
import { createProduct, getSellerProduct, getAllProducts, getProductDetails, addProductVariant } from '../controllers/product.controller.js';
import { createProductValidator } from '../validators/product.validator.js';
import multer from "multer";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 //5 MB
    }
})

const productRouter = express.Router();

//To create products - only sellers can access
productRouter.post("/", authenticateSeller, upload.array("images", 7), createProductValidator, createProduct );

//To get all the created products of the authenticated seller- only sellers can access 
productRouter.get("/seller", authenticateSeller, getSellerProduct) 

//To get all the products - accessible to all users
productRouter.get('/',getAllProducts)

//To get the details of a product by its ID - accessible to all users
productRouter.get("/detail/:id", getProductDetails)

//To add variants to a product - only sellers can access
productRouter.post("/:productId/variants", authenticateSeller, upload.array("images", 7) , addProductVariant);



export default productRouter;