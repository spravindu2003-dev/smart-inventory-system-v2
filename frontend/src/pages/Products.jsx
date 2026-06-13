import { useEffect, useState } from 'react'
import '../styles/Products.css'

function Products() {

  const [products, setProducts] = useState([])

  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [qty, setQty] = useState("")
  const [note, setNote] = useState("")
  const [minQty, setMinQty] = useState(5)

  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")

  /*
  -----------------------------------
  LOAD FROM BACKEND (NEW)
  -----------------------------------
  */
  useEffect(() => {
    fetch("http://localhost:5000/products")
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.log(err))
  }, [])

  /*
  -----------------------------------
  SAVE PRODUCTS (still frontend only for now)
  -----------------------------------
  */
  const saveProducts = (data) => {
    setProducts(data)
  }

  /*
  -----------------------------------
  ADD PRODUCT (still frontend only for now)
  -----------------------------------
  */
  const addProduct = () => {

    if (!name || !price || !qty) {
      alert("Please fill all fields")
      return
    }

    const newProduct = {
      name,
      price: Number(price),
      qty: Number(qty),
      minQty: Number(minQty),
      note: note || "",
      status: "active"
    }

    const updatedProducts = [...products, newProduct]

    saveProducts(updatedProducts)

    setName("")
    setPrice("")
    setQty("")
    setNote("")
    setMinQty(5)
  }

  /*
  -----------------------------------
  FILTER
  -----------------------------------
  */
  const filteredProducts = products.filter((p) => {

    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase())

    const matchFilter =
      filter === "all" ? true : p.status === filter

    return matchSearch && matchFilter
  })

  return (

    <main className="products-page">

      <h2>Products</h2>

      {/* FORM */}
      <div className="products-form">

        <input
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <input
          type="number"
          placeholder="Quantity"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />

        <input
          type="number"
          placeholder="Min Qty"
          value={minQty}
          onChange={(e) => setMinQty(e.target.value)}
        />

        <input
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <button onClick={addProduct}>
          Add Product
        </button>

      </div>

      {/* LIST */}
      <div className="products-list">

        {filteredProducts.map((p, i) => (

          <div key={i} className="products-card">

            <h3>{p.name}</h3>
            <p>Rs {p.price}</p>
            <p>Qty: {p.qty}</p>
            <p>Status: {p.status}</p>

          </div>

        ))}

      </div>

    </main>
  )
}

export default Products