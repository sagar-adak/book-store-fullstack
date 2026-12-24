import React, { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from '../BookCard/BookCard'
import Loader from '../Loader/Loader'

const RecentlyAdded = () => {
  const [Data, setData] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    const fetch = async () => {
      try {
        const response = await axios.get("https://book-store-fullstack-1-0vro.onrender.com/api/v1/get-recently-books");
        setData(response.data.data);
        setError('')
      } catch (err) {
        console.error('Failed to load recently added books:', err)
        setError(err.response?.data?.message || err.message || 'Could not load recently added books')
      }
    };
    fetch();
    window.addEventListener('booksChanged', fetch);
    return () => window.removeEventListener('booksChanged', fetch);
  }, []);
  return (
    <div className='mt-8 px-4'>
      <h4 className='text-3xl text-yellow-100'>Recently Added books</h4>
      {error && <div className='my-4 text-red-400'>Could not load recently added books: {error}</div>}
      {!Data && <div className='flex items-center justify-center my-8'> 
        <Loader />{" "}
         </div>} 
      <div className='my-8 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-8'>
        {Data && Data.map((items, i) => (
          <div key={i}>
            <BookCard data={items} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default RecentlyAdded
