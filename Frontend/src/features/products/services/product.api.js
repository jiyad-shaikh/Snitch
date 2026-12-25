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