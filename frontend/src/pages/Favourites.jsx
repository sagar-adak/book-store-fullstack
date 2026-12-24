import React, { useEffect, useState } from 'react'
import axios from 'axios'
import Loader from '../componens/Loader/Loader'
import { useNavigate } from 'react-router-dom'
import { MdOutlineDelete } from 'react-icons/md'

const Favourites = () => {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  // Extracted fetch function so we can call it from handlers and listeners
  const fetchFavourites = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const userId = localStorage.getItem('userId')
      if (!token || !userId) throw new Error('Authentication required')
      const headers = { id: userId, authorization: `Bearer ${token}` }
      const resp = await axios.get('https://book-store-fullstack-1-0vro.onrender.com/api/v1/get-Favourites-Book', { headers })
      setBooks(resp.data.data || resp.data)
      setError(null)
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFavourites()
    
    // Listen for favourites changes and refresh
    const handler = () => fetchFavourites()
    window.addEventListener('favouritesChanged', handler)
    return () => window.removeEventListener('favouritesChanged', handler)
  }, [])

  // Remove book from favourites
  const handleRemoveFavourite = async (bookId) => {
    if (!confirm('Remove this book from favourites?')) return
    try {
      const token = localStorage.getItem('token')
      const userId = localStorage.getItem('userId')
      if (!token || !userId) throw new Error('Authentication required')
      const headers = { id: userId, authorization: `Bearer ${token}`, bookid: bookId }
      const resp = await axios.put('https://book-store-fullstack-1-0vro.onrender.com/api/v1/remove-book-to-favourites', null, { headers })
      console.log('Removed from favourites:', resp.data)
      // Refresh the list
      fetchFavourites()
      // Notify other parts of the app
      window.dispatchEvent(new Event('favouritesChanged'))
    } catch (err) {
      console.error('Error removing favourite:', err)
      alert(err.response?.data?.message || err.message)
    }
  }

  if (loading) return <div className='p-6'><Loader /></div>
  if (error) return <div className='p-6 text-red-400'>Error: {String(error)}</div>

  return (
    <div className='p-6'>
      <h2 className='text-2xl text-white mb-4'>Favourites</h2>
      {books.length === 0 ? (
        <div className='text-zinc-400'>No favourites yet.</div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          {books.map(b => (
            <div key={b._id} className='bg-zinc-800 p-4 rounded'>
              <img src={b.url} alt={b.title} className='h-48 w-full object-contain mb-3' />
              <h3 className='text-lg text-white'>{b.title}</h3>
              <p className='text-zinc-400 text-sm'>by {b.author}</p>
              <div className='mt-3 flex gap-2'>
                <button onClick={() => navigate(`/view-book-detalis/${b._id}`)} className='px-3 py-1 bg-yellow-500 rounded text-black flex-1'>View</button>
                <button onClick={() => handleRemoveFavourite(b._id)} className='px-3 py-1 bg-red-600 rounded text-white flex-1 flex items-center justify-center gap-1'>
                  <MdOutlineDelete /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Favourites
