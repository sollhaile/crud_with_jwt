import React from 'react'

function ProductDetails({ name, price, DiscountPrice, description }) {
  return (
    <div>
      <h2>Product Details</h2>
      <p>Name: {name}</p>

      {DiscountPrice ? (
        <>
          <p>
            Price: <del>${price}</del>
          </p>
          <p style={{ color: 'red' }}>Discount Price: ${DiscountPrice}</p>
        </>
      ) : (
        <p>Price: ${price}</p>
      )}

      <p>Description: {description}</p>
      <button>Buy Now</button>
    </div>
  )
}

export default ProductDetails
