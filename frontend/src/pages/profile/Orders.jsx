import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

// Utility: truncate text to approx `n` characters with ellipsis
const truncate = (str, n = 60) => str?.length > n ? str.slice(0, n - 1) + '…' : str

// Sample data to display if backend is not available or for previews
const sampleOrders = [
  {
    _id: 'ord_1',
    book: { title: 'Deep Work', description: 'Rules for focused success in a distracted world — powerful strategies for focused work and productivity.', price: 499 },
    status: 'Order Placed',
    mode: 'COD'
  },
  {
    _id: 'ord_2',
    book: { title: 'Eloquent JavaScript', description: 'A Modern Introduction to Programming — comprehensive and approachable book about JavaScript.', price: 799 },
    status: 'Shipped',
    mode: 'Online'
  },
  {
    _id: 'ord_3',
    book: { title: 'Clean Code', description: 'A Handbook of Agile Software Craftsmanship — timeless practices for writing clean code and maintaining quality.', price: 899 },
    status: 'Delivered',
    mode: 'Online'
  }
]

const Orders = ({ orders: propOrders } = {}) => {
  const navigate = useNavigate()
  const [orders, setOrders] = useState(propOrders || [])
  const [loading, setLoading] = useState(!propOrders)
  const [error, setError] = useState(null)

  useEffect(() => {
    // If orders provided via prop, skip fetching
    if (propOrders) return

    const fetchOrders = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('token')
        const userId = localStorage.getItem('userId')
        if (!token || !userId) {
          // fallback to sample data for unauthenticated preview
          setOrders(sampleOrders)
          return
        }
        const headers = { id: userId, authorization: `Bearer ${token}` }
        const resp = await axios.get('http://localhost:1000/api/v1/get-order-history', { headers })
        setOrders(resp.data.data || [])
      } catch (err) {
        console.error('Failed to load orders', err)
        setError(err.response?.data?.message || err.message)
        setOrders(sampleOrders)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [propOrders])

  if (loading) return <div className="p-6 bg-zinc-800 rounded-lg text-white">Loading orders…</div>
  if (error) return <div className="p-6 bg-zinc-800 rounded-lg text-red-400">Error: {String(error)}</div>

  return (
    <section className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-6 text-left">Your Order History</h1>

      {/* Desktop / wide screens: table */}
      <div className="hidden md:block bg-zinc-800 rounded-lg overflow-x-auto">
        <table className="w-full" role="table" aria-label="Order history table">
          <thead>
            <tr className="text-left text-zinc-400 border-b border-zinc-700 bg-zinc-900">
              <th className="px-3 sm:px-4 py-3 w-12 text-xs sm:text-sm">Sr.</th>
              <th className="px-3 sm:px-4 py-3 text-xs sm:text-sm">Books</th>
              <th className="px-3 sm:px-4 py-3 text-xs sm:text-sm">Description</th>
              <th className="px-3 sm:px-4 py-3 w-24 sm:w-28 text-xs sm:text-sm">Price</th>
              <th className="px-3 sm:px-4 py-3 w-32 sm:w-40 text-xs sm:text-sm">Status</th>
              <th className="px-3 sm:px-4 py-3 w-20 sm:w-28 text-xs sm:text-sm">Mode</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o, i) => (
              <tr key={o._id} className="bg-zinc-800 hover:bg-zinc-700 transition-colors border-b border-zinc-700">
                <td className="px-3 sm:px-4 py-4 align-top text-zinc-300 text-sm">{i + 1}</td>
                <td className="px-3 sm:px-4 py-4 align-top">
                  <div>
                    <button
                      onClick={() => o.book?._id && navigate(`/view-book-detalis/${o.book._id}`)}
                      aria-label={`View details for ${o.book?.title || 'book'}`}
                      className="text-white font-semibold hover:underline text-left text-sm"
                    >
                      {o.book?.title || 'Untitled'}
                    </button>
                  </div>
                </td>
                <td className="px-3 sm:px-4 py-4 align-top text-zinc-300 text-sm">
                  <div className="max-w-[48ch] overflow-hidden whitespace-nowrap text-ellipsis truncate">
                    {o.book?.description || '-'}
                  </div>
                </td>
                <td className="px-3 sm:px-4 py-4 align-top text-zinc-200 text-sm font-medium">₹ {o.book?.price ?? '-'}</td>
                <td className="px-3 sm:px-4 py-4 align-top">
                  <button
                    role="button"
                    aria-label={`Order status: ${o.status}`}
                    className="text-green-400 hover:text-green-300 cursor-pointer text-sm"
                    onClick={() => alert(`Status: ${o.status}`)}
                  >
                    {o.status}
                  </button>
                </td>
                <td className="px-3 sm:px-4 py-4 align-top text-zinc-300 text-sm">{o.mode || 'COD'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards */}
      <div className="md:hidden space-y-3">
        {orders.map((o, i) => (
          <article key={o._id} className="bg-zinc-800 rounded-lg p-3 sm:p-4 hover:bg-zinc-700 transition-colors" aria-labelledby={`order-${o._id}`}>
            <div className="flex justify-between items-start mb-3 gap-2">
              <h2 id={`order-${o._id}`} className="text-base sm:text-lg font-semibold text-white flex-1">
                <button
                  onClick={() => o.book?._id && navigate(`/view-book-detalis/${o.book._id}`)}
                  aria-label={`View details for ${o.book?.title || 'book'}`}
                  className="text-left text-white font-semibold hover:underline text-sm sm:text-base"
                >
                  {i + 1}. {o.book?.title}
                </button>
              </h2>
              <div className="text-zinc-300 text-sm font-medium whitespace-nowrap">₹ {o.book?.price ?? '-'}</div>
            </div>
            <p className="text-zinc-300 text-xs sm:text-sm mb-3 line-clamp-2">{o.book?.description || '-'}</p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                role="button"
                aria-label={`Order status: ${o.status}`}
                className="text-green-400 hover:text-green-300 cursor-pointer text-sm font-medium"
                onClick={() => alert(`Status: ${o.status}`)}
              >
                {o.status}
              </button>
              <div className="text-zinc-300 text-xs sm:text-sm">Mode: <span className="text-white font-medium">{o.mode || 'COD'}</span></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Orders
