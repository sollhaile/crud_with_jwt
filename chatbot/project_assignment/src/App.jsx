import { useState } from 'react'
import Hello from './components/Hello'
import LoginForm from './components/LoginForm'
import Products from './components/Products'
import ProductDetails from './components/ProductDetails'

function App() {
  
  return (
    <>
      <Hello />
      <LoginForm />
      <Products items={['cotton', 'XXL', '123']} />
      <ProductDetails name="cotton" price="123" description="good" />
      <ProductDetails name="silk" price="456" description="better" DiscountPrice="5" />
    </>
  )
}

export default App
