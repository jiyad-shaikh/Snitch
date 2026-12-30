
import productModel from "../models/product.model.js";
import { uploadFile } from "../services/storage.service.js";

export async function createProduct(req, res) {
    try {

        console.log("Request body:", req.body);
        console.log("Request files:", req.files);
        console.log("Authenticated user:", req.user?._id);

        const { title, description, priceAmount, priceCurrency } = req.body;

        const seller = req.user;

        const images = await Promise.all(
            req.files.map(async (file) => {
                return await uploadFile({
                    buffer: file.buffer,
                    fileName: file.originalname
                });
            })
        );

        const product = await productModel.create({
            title,
            description,
            price: {
                amount: priceAmount,
                currency: priceCurrency
            },
            images,
            seller: seller._id
        });

        res.status(201).json({
            message: "Product created successfully",
            success: true,
            product
        });

    } catch (error) {
        console.error("Create product error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create product"
        });
    }
}

export async function getSellerProduct(req, res) {
    try {
        const seller = req.user;

        const products = await productModel.find({
            seller: seller._id
        });

        res.status(200).json({
            message: "Products fetched successfully",
            success: true,
            products
        });

    } catch (error) {
        console.error("Fetch products error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch products"
        });
    }
}

export async function getAllProducts(req, res) {
    const products = await productModel.find()

    return res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })
}

export async function getProductDetails(req, res) {
    const { id } = req.params;

    const product = await productModel.findById(id)

    if (!product) {
        return res.status(404).json({
            message: "Product not found",
            success: false
        })
    }

    return res.status(200).json({
        message: "Product details fetched successfully",
        success: true,
        product
    })
}

export async function addProductVariant(req, res) {
    const ProductId = req.params.productId;

    const product = await productModel.findOne({ _id: ProductId, seller: req.user._id });

    if (!product) {
        return res.status(404).json({
            message: "Product not found or you are not authorized to add variants to this product",
            success: false
        });
    }  
    
    const files = req.files || []
const images = []

try {
    const uploadedImages = await Promise.all(
        files.map(async (file) => {
            return await uploadFile({
                buffer: file.buffer,
                fileName: file.originalname
            })
        })
    )

    images.push(...uploadedImages)

    const imageUrls = JSON.parse(req.body.imageUrls || "[]")

    if (!Array.isArray(imageUrls)) {
        return res.status(400).json({
            message: "Invalid image URLs",
            success: false
        })
    }

    const validUrls = imageUrls.filter((url) => {
        try {
            const parsed = new URL(url)
            return ["http:", "https:"].includes(parsed.protocol)
        } catch {
            return false
        }
    })

    if (validUrls.length !== imageUrls.length) {
        return res.status(400).json({
            message: "One or more image URLs are invalid",
            success: false
        })
    }

    images.push(
        ...validUrls.map((url) => ({ url }))
    )

} catch (error) {
    console.error("Error uploading files:", error)

    return res.status(500).json({
        message: "Failed to upload images",
        success: false
    })
}  

    const price = req.body.priceAmount
    const stock = req.body.stock
    const attributes = JSON.parse(req.body.attributes || "{}")

    product.variants.push({
        images,
        price: {
            amount: Number(req.body.priceAmount) || product.price.amount,
            currency: req.body.priceCurrency || product.price.currency
        },
        stock: Number(req.body.stock) || 0,
        attributes: JSON.parse(req.body.attributes || "{}")
    })

    await product.save();

    return res.status(200).json({
        message: "Variant added successfully",
        success: true,
        product
    });
    
}


// export async function addProductVariant(req, res) {
//     try {
//         const { productId } = req.params

//         // 1. Find product belonging to this seller
//         const product = await productModel.findOne({
//             _id: productId,
//             seller: req.user._id
//         })

//         if (!product) {
//             return res.status(404).json({
//                 message: "Product not found or unauthorized",
//                 success: false
//             })
//         }

//         // 2. Validate price and stock
//         const price = Number(req.body.priceAmount)
//         const stock = Number(req.body.stock)

//         if (!Number.isFinite(price) || price <= 0) {
//             return res.status(400).json({
//                 message: "Invalid price",
//                 success: false
//             })
//         }

//         if (!Number.isInteger(stock) || stock < 0) {
//             return res.status(400).json({
//                 message: "Invalid stock",
//                 success: false
//             })
//         }

//         // 3. Upload images
//         const files = req.files || []

//         const uploadedImages = await Promise.all(
//             files.map(async (file) => {
//                 return await uploadFile({
//                     buffer: file.buffer,
//                     fileName: file.originalname
//                 })
//             })
//         )

//         // 4. Get existing image URLs
//         const imageUrls = JSON.parse(req.body.imageUrls || "[]")

//         if (!Array.isArray(imageUrls)) {
//             return res.status(400).json({
//                 message: "Invalid image URLs",
//                 success: false
//             })
//         }

//         // 5. Combine uploaded images and existing URLs
//         const images = [
//             ...uploadedImages,
//             ...imageUrls.map((url) => ({ url }))
//         ]

//         // 6. Parse attributes
//         const attributes = JSON.parse(req.body.attributes || "{}")

//         // 7. Add variant
//         product.variants.push({
//             images,
//             price: {
//                 amount: price,
//                 currency: req.body.priceCurrency || product.price.currency
//             },
//             stock,
//             attributes
//         })

//         // 8. Save to MongoDB
//         await product.save()

//         return res.status(201).json({
//             message: "Variant added successfully",
//             success: true,
//             product
//         })

//     } catch (error) {
//         console.error("Add variant error:", error)

//         return res.status(500).json({
//             message: "Failed to add product variant",
//             success: false
//         })
//     }
// }
