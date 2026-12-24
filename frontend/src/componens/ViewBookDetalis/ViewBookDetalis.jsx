import React, { useEffect, useState } from 'react'
import axios from 'axios'
import Loader from '../Loader/Loader'
import { useParams, useNavigate } from 'react-router-dom'
import { GrLanguage } from "react-icons/gr";
import { FaHeart, FaShoppingCart, FaEdit } from "react-icons/fa";
import { MdOutlineDelete } from "react-icons/md";
import { useSelector } from 'react-redux';

const API_URL = import.meta.env.VITE_API_URL || (
  import.meta.env.DEV
    ? 'https://book-store-fullstack-1-0vro.onrender.com/api/v1'
    : 'https://book-store-fullstack-1-0vro.onrender.com/api/v1'
);

const getBookImageSrc = (url) => {
  if (!url) return '';
  try {
    const imageUrl = new URL(url, window.location.origin);
    // The stored development URL points to this frontend's public folder.
    // Use its path so the same public asset also works from a deployed frontend.
    if (imageUrl.hostname === 'localhost' && imageUrl.port === '5173') {
      return `${imageUrl.pathname}${imageUrl.search}`;
    }
  } catch {
    return url;
  }
  return url;
};

const ViewBookDetalis = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const [Data, setData] = useState({});
    const [loading, setLoading] = useState(true);
    const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
    const role = useSelector((state) => state.auth.role);

    // Handler to add book to favourites
    const handleAddToFavourites = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        if (!token || !userId) {
          alert('Please login first');
          navigate('/LogIn');
          return;
        }
        const headers = { id: userId, authorization: `Bearer ${token}`, bookid: id };
        const resp = await axios.put(`${API_URL}/add-book-to-favourites`, {}, { headers });
        console.log('Added to favourites:', resp.data);
        alert(resp.data.message || 'Added to favourites');
        window.dispatchEvent(new Event('favouritesChanged'));
        navigate('/Profile/favourites');
      } catch (err) {
        console.error('Error adding to favourites:', err);
        alert(err.response?.data?.message || err.message);
      }
    };

    // Handler to add book to cart
    const handleAddToCart = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        if (!token || !userId) {
          alert('Please login first');
          navigate('/LogIn');
          return;
        }
        const headers = { id: userId, authorization: `Bearer ${token}`, bookid: id };
        const resp = await axios.put(`${API_URL}/add-to-cart`, {}, { headers });
        console.log('Added to cart:', resp.data);
        alert(resp.data.message || 'Added to cart');
        window.dispatchEvent(new Event('cartChanged'));
        navigate('/cart');
      } catch (err) {
        console.error('Error adding to cart:', err);
        alert(err.response?.data?.message || err.message);
      }
    };

    // Handler to edit book (admin only)
    const handleEditBook = () => {
      navigate(`/admin/edit-book/${id}`);
    };

    // Handler to delete book (admin only)
    const handleDeleteBook = async () => {
      try {
        const confirmDelete = window.confirm('Are you sure you want to delete this book?');
        if (!confirmDelete) return;

        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        if (!token || !userId) {
          alert('Please login first');
          navigate('/LogIn');
          return;
        }

        const headers = { id: userId, authorization: `Bearer ${token}` };
        const resp = await axios.delete(`${API_URL}/delete-book/${id}`, { headers });
        console.log('Book deleted:', resp.data);
        alert(resp.data.message || 'Book deleted successfully');
        window.dispatchEvent(new Event('booksChanged'));
        navigate('/all-books');
      } catch (err) {
        console.error('Error deleting book:', err);
        alert(err.response?.data?.message || err.message);
      }
    };
    
    useEffect(() => {
      const fetchData = async () => {
        try {
          setLoading(true);
          const response = await axios.get(`${API_URL}/get-book-by-id/${id}`);
          setData(response.data.data ?? null);
        } catch (error) {
          console.error("Error fetching books:", error);
          setData(null);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }, [id])

  if (loading) {
    return (
      <div className='px-12 py-8 bg-zinc-900 flex justify-center items-center'>
        <Loader />
      </div>
    );
  }

  return (
    <> 
        {Data && <div className='px-4 sm:px-8 lg:px-12 py-4 sm:py-6 lg:py-8 bg-zinc-900'>
          <div className='flex flex-col lg:flex-row gap-4 lg:gap-8'>
            <div className='bg-zinc-800 rounded p-4 w-full lg:w-3/6 min-h-[300px] lg:min-h-[88vh] flex flex-col items-center justify-center'>
              {Data?.url ? (
                <img 
                  src={getBookImageSrc(Data.url)}
                  alt={Data.title || 'Book cover'} 
                  className='max-h-[300px] sm:max-h-[400px] lg:max-h-[70vh] w-auto object-contain' 
                />
              ) : (
                <div className='text-zinc-500'>No image available</div>
              )}
              {isLoggedIn && role === 'admin' ? (
                <div className='flex gap-4 mt-6 w-full'>
                  <button onClick={handleEditBook} className='flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded transition flex-1'>
                    <FaEdit /> Edit
                  </button>
                  <button onClick={handleDeleteBook} className='flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition flex-1'>
                    <MdOutlineDelete /> Delete
                  </button>
                </div>
              ) : isLoggedIn ? (
                <div className='flex gap-4 mt-6 w-full'>
                  <button onClick={handleAddToFavourites} className='flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition flex-1'>
                    <FaHeart /> Favourites
                  </button>
                  <button onClick={handleAddToCart} className='flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition flex-1'>
                    <FaShoppingCart /> Cart
                  </button>
                </div>
              ) : null}
            </div>
            <div className='p-4 w-full lg:w-3/6'>
              <h1 className='text-2xl sm:text-3xl lg:text-4xl text-zinc-300 font-semibold'>{Data?.title}</h1>
              <p className='text-zinc-400 mt-1 text-sm sm:text-base'>by {Data?.author}</p>
              <p className='text-zinc-500 mt-4 text-base sm:text-lg lg:text-xl'>{Data?.desc}</p>
              <p className='flex mt-4 items-center justify-start text-zinc-400 text-sm sm:text-base'>
                <GrLanguage className='me-2 sm:me-3' />  {Data?.language}
              </p>
              <p className='mt-4 text-xl sm:text-2xl lg:text-3xl text-zinc-100 font-semibold'>
                price : ₹ {Data.price}{""}
              </p>
            </div>
          </div>
        </div>}
    {!Data && <div className='h-screen bg-zinc-900 flex items-center justify-center text-zinc-300'>Book not found or could not be loaded.
    </div> }
    </>
  )
}

export default ViewBookDetalis
