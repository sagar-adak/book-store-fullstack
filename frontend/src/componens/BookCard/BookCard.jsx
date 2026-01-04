import React from 'react'
import { Link } from 'react-router-dom';
const BookCard = ({ data }) => {
  return (
    <>
    <Link to={`/view-book-detalis/${data._id}`}>
      <div className='bg-zinc-800 rounded p-4 flex flex-col hover:bg-zinc-700 transition-colors'>
        <div className='bg-zinc-900 rounded flex justify-center items-center'>
          <img src={data.url} alt="/" className='h-[20vh]'/> 
        </div>
        <h2 className='mt-4 text-xl text-white font-semibold'>{data.title}</h2>
        <p className='mt-2 text-zinc-400'>By {data.author}</p>
        <p className='mt-2 text-zinc-200'>₹ {data.price}</p>
      </div>
    </Link>
    </>
  )
}

export default BookCard