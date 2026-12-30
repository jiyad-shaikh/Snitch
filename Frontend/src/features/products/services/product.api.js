import axios from 'axios';

const productInstance = axios.create({
    baseURL : "/api/product",
    withCredentials : true,  
})

export async function createProduct(formData){

    const response = await productInstance.post("/" , formData)
    return response.data
}

export async function getSellerProduct(){
    const response = await productInstance.get("/seller")
    return response.data;
}

export async function getAllProducts(){
    const response = await productInstance.get("/")
    return response.data
}

export async function getProductById(productId){
    const response = await productInstance.get(`/detail/${productId}`)
    return response.data
}


export async function addProductVariant(productId, newProductVariant) {

    const formData = new FormData()

    // Add actual image files
    newProductVariant.images.forEach((image) => {
        if (image.file) {
            formData.append("images", image.file)
        }
    })

    // Add image URLs separately
    const imageUrls = newProductVariant.images
        .filter((image) => !image.file && image.url)
        .map((image) => image.url)

    formData.append("imageUrls", JSON.stringify(imageUrls))

    // Add other variant information
    formData.append("priceAmount", newProductVariant.price.amount)
    formData.append("priceCurrency", newProductVariant.price.currency)
    formData.append("stock", newProductVariant.stock)
    formData.append(
        "attributes",
        JSON.stringify(newProductVariant.attributes)
    )

    const response = await productInstance.post(
        `/${productId}/variants`,
        formData
    )

    return response.data
}
