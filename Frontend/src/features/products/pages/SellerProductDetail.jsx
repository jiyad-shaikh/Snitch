import { useProduct } from '../hooks/useProduct'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router'

const SellerProductDetail = () => {
  const { productId } = useParams()
  const [product, setProduct] = useState(null)
  const {handleGetProductById} = useProduct()

  async function fetchProductDetails(productId) {
    try {
      const data = await handleGetProductById(productId)
      setProduct(data)
      console.log('Fetched product details:', data)
    } catch (error) {
      console.error('Error fetching product details:', error)
    }
  }

  useEffect(() => {
    fetchProductDetails(productId)
  }, [productId])
  
  

  return (
    <div>
      <h1>Seller Product Detail Page</h1>
      <br></br>
      {product && (
        <div>
          <h2>{product.title}</h2>
          <p>{product.description}</p>
          <p>Price: {product.price.amount} {product.price.currency}</p>
        </div>
      )}
      <br></br>
      <p>This is the detail page for a specific seller product.</p>
    </div>
  )
}

export default SellerProductDetail
