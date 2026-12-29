import React, { useEffect, useState } from 'react'
import axios from 'axios'
import Loader from '../componens/Loader/Loader'
import { useNavigate } from 'react-router-dom'

const Cart = () => {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [placing, setPlacing] = useState(false)

  // Razorpay payment state
  const [paying, setPaying] = useState(false)

  const navigate = useNavigate()

  // Extracted fetch function so we can call it from handlers and listeners
  const fetchCart = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Authentication required')
      const headers = { authorization: `Bearer ${token}` }
      const resp = await axios.put('https://book-store-fullstack-1-0vro.onrender.com/api/v1/get-user-cart', null, { headers })
      setBooks(resp.data.message || resp.data || [])
      setError(null)
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCart()

    // Listen for cart changes and refresh
    const handler = () => fetchCart()
    window.addEventListener('cartChanged', handler)
    return () => window.removeEventListener('cartChanged', handler)
  }, [])

  // Remove from cart
  const handleRemoveFromCart = async (bookId) => {
    if (!confirm('Remove this book from cart?')) return
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Authentication required')
      const headers = { authorization: `Bearer ${token}` }
      const resp = await axios.put(`https://book-store-fullstack-1-0vro.onrender.com/api/v1/remove-from-cart/${bookId}`, null, { headers })
      console.log('Removed from cart:', resp.data)

      // Refresh the list
      await fetchCart()

      // Notify other parts of the app
      window.dispatchEvent(new Event('cartChanged'))
    } catch (err) {
      console.error('Error removing from cart:', err)
      alert(err.response?.data?.message || err.message)
    }
  }

  // Place order - COD
  const handlePlaceOrder = async () => {
    if (books.length === 0) {
      alert('Your cart is empty!')
      return
    }

    if (!confirm('Place your order?')) return

    try {
      setPlacing(true)
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Authentication required')
      const headers = { authorization: `Bearer ${token}` }

      const resp = await axios.post(
        'https://book-store-fullstack-1-0vro.onrender.com/api/v1/place-order',
        { paymentMethod: 'COD' },
        { headers }
      )

      console.log('Order placed:', resp.data)

      // Show success message
      alert(resp.data.message || 'Order placed successfully')

      // Clear local cart state immediately
      setBooks([])

      // Refresh cart from server to ensure sync
      await fetchCart()

      // Notify other parts of the app
      window.dispatchEvent(new Event('cartChanged'))
    } catch (err) {
      console.error('Error placing order:', err)
      alert(err.response?.data?.message || err.message)
    } finally {
      setPlacing(false)
    }
  }

  // Load Razorpay Checkout SDK
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true)
        return
      }

      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'

      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)

      document.body.appendChild(script)
    })
  }

  // Online payment
  const handleOnlinePayment = async () => {
    if (books.length === 0) {
      alert('Your cart is empty!')
      return
    }

    if (paying || placing) return

    try {
      setPaying(true)

      const token = localStorage.getItem('token')
      if (!token) throw new Error('Authentication required')

      const headers = { authorization: `Bearer ${token}` }

      const loaded = await loadRazorpay()

      if (!loaded) {
        throw new Error('Unable to load Razorpay Checkout')
      }

      // Create Razorpay order
      const resp = await axios.post(
        'https://book-store-fullstack-1-0vro.onrender.com/api/payment/create-order',
        {},
        { headers }
      )

      const { key, orderId, amount, currency } = resp.data

      // Razorpay Checkout configuration
      const options = {
        key: key,
        amount: amount,
        currency: currency,
        name: 'Book Store',
        description: 'Book Purchase',
        order_id: orderId,

        // Verify payment after successful checkout
        handler: async function (response) {
          try {
            const verification = await axios.post(
              'https://book-store-fullstack-1-0vro.onrender.com/api/payment/verify-payment',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              },
              { headers }
            )

            alert(verification.data.message || 'Payment successful!')

            await fetchCart()

            window.dispatchEvent(new Event('cartChanged'))

          } catch (err) {
            console.error('Payment verification error:', err)

            alert(
              'Payment confirmation could not be completed. Please check your payment status before paying again.'
            )
          } finally {
            setPaying(false)
          }
        },

        modal: {
          ondismiss: function () {
            setPaying(false)
          }
        },

        theme: {
          color: '#16a34a'
        }
      }

      const razorpay = new window.Razorpay(options)

      razorpay.on('payment.failed', function (response) {
        alert(response.error.description || 'Payment failed')
      })

      razorpay.open()

    } catch (err) {
      console.error('Online payment error:', err)
      alert(err.response?.data?.message || err.message)
      setPaying(false)
    }
  }

  if (loading) return <div className='p-6'><Loader /></div>
  if (error) return <div className='p-6 text-red-400'>Error: {String(error)}</div>

  // Calculate total price
  const totalPrice = books.reduce((sum, book) => sum + (book.price || 0), 0)

  return (
    <div className='p-6'>
      <h2 className='text-2xl text-white mb-4'>Cart</h2>
      {books.length === 0 ? (
        <div className='text-zinc-400'>Your cart is empty.</div>
      ) : (
        <>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6'>
            {books.map(b => (
              <div key={b._id} className='bg-zinc-800 p-4 rounded'>
                <img src={b.url} alt={b.title} className='h-48 w-full object-contain mb-3' />
                <h3 className='text-lg text-white'>{b.title}</h3>
                <p className='text-zinc-400 text-sm'>by {b.author}</p>
                <p className='text-white font-semibold mt-2'>₹ {b.price}</p>
                <div className='mt-3 flex gap-2'>
                  <button onClick={() => navigate(`/view-book-detalis/${b._id}`)} className='px-3 py-1 bg-yellow-500 hover:bg-yellow-600 rounded text-black flex-1 transition'>View</button>
                  <button onClick={() => handleRemoveFromCart(b._id)} disabled={paying || placing} className='px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-white flex-1 transition'>Remove</button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Box */}
          <div className='bg-zinc-800 p-6 rounded mt-6 sticky bottom-0'>
            <div className='flex justify-between items-center mb-4'>
              <div>
                <p className='text-zinc-400 text-sm'>Total Books</p>
                <p className='text-3xl font-bold text-white'>{books.length}</p>
              </div>
              <div>
                <p className='text-zinc-400 text-sm'>Total Price</p>
                <p className='text-3xl font-bold text-yellow-500'>₹ {totalPrice}</p>
              </div>
            </div>

            {/* Cash on Delivery */}
            <button
              onClick={handlePlaceOrder}
              disabled={placing || paying}
              className='w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {placing ? 'Placing Order...' : 'Cash on Delivery'}
            </button>

            {/* Online Payment */}
            <button
              onClick={handleOnlinePayment}
              disabled={paying || placing}
              className='w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {paying ? 'Processing Payment...' : 'Pay Online'}
            </button>

          </div>
        </>
      )}
    </div>
  )
}

export default Cart