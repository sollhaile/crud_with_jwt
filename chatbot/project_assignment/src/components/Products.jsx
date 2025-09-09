import React from 'react'

function Products({items}) {
  return (
    <div>
      <h2>Products Page</h2>
      <p>List of products will be displayed here.</p>
      <ul>
        {items.map(item => 
        <li key={item}>{item}
        </li>)}
      </ul>
<button>Add to Cart</button>
      
    </div>
  )
}

export default Products
