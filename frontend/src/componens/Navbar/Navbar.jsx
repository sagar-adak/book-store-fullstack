import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaGripLines, FaShoppingCart } from "react-icons/fa";
import { useSelector } from 'react-redux';
import axios from 'axios';

const Navbar = () => {
  const baseLinks = [
    { title: "Home", links: "/" },
    { title: "All Books", links: "/all-books" },
  ];
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const role = useSelector((state) => state.auth.role);
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  const authLinks = isLoggedIn
    ? [
      { title: role === 'admin' ? "Admin Profile" : "Profile", links: "/Profile" },
    ]
    : [];

  const [MobileNav, setMobileNav] = useState("hidden");

  // Fetch cart count from backend
  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      if (!token || !userId) {
        setCartCount(0);
        return;
      }
      const headers = { id: userId, authorization: `Bearer ${token}` };
      const resp = await axios.put('https://book-store-fullstack-1-0vro.onrender.com/api/v1/get-user-cart', null, { headers });
      const books = resp.data.message || resp.data || [];
      setCartCount(Array.isArray(books) ? books.length : 0);
      console.log('Cart count updated:', books.length);
    } catch (err) {
      console.error('Error fetching cart count', err);
      setCartCount(0);
    }
  };

  // On mount and when cart changes, fetch count
  useEffect(() => {
    fetchCartCount();
    // Listen for cart changes and refresh count
    const handler = () => fetchCartCount();
    window.addEventListener('cartChanged', handler);
    return () => window.removeEventListener('cartChanged', handler);
  }, []);

  return (
    <>
      <nav className='z-50 relative flex bg-zinc-800 text-white px-8 py-4 items-center justify-between'>
        <Link to={"/"} className='flex items-center'>
          <img className='h-10 me-4'
            src='https://cdn-icons-png.flaticon.com/128/10433/10433049.png' alt='logo' />
          <h1 className='text-2xl font-semibold'>BookHeaven</h1>
        </Link>

        <div className='nav-links-bookhevan block md:flex items-center gap-4'>
          <div className='hidden md:flex gap-4'>
            {baseLinks.map((item, i) => (
              <Link
                to={item.links}
                className='hover:text-blue-500 transition-all duration-300'
                key={i}>
                {item.title}
              </Link>
            ))}
            {authLinks.map((item, i) => (
              <Link
                to={item.links}
                className='hover:text-blue-500 transition-all duration-300'
                key={"auth-" + i}>
                {item.title}
              </Link>
            ))}
          </div>

          <div className='hidden md:flex gap-4'>
            {!isLoggedIn && (
              <>
                <Link to={"/LogIn"}
                  className='px-2 py-1 border border-blue-500 rounded hover:bg-blue-500 hover:text-white transition-all duration-300'>
                  LogIn
                </Link >
                <Link to={"/SignUp"}
                  className='px-2 py-1 border border-blue-500 rounded hover:bg-blue-500 hover:text-white transition-all duration-300'>
                  SignUp
                </Link>
              </>
            )}
            {isLoggedIn && (
              <button onClick={() => navigate('/cart')} className='relative px-3 py-2 rounded hover:bg-zinc-700 transition flex items-center gap-2 text-white'>
                <FaShoppingCart className='text-xl' />
                {cartCount > 0 && (
                  <span className='absolute -top-2 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 font-semibold'>{cartCount}</span>
                )}
              </button>
            )}
          </div>

          <button
            onClick={() => setMobileNav(MobileNav === "hidden" ? "block" : "hidden")}
            className='block md:hidden text-white text-2xl hover:text-zinc-400'>
            <FaGripLines />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {MobileNav === "block" && (
        <div className="bg-zinc-800 h-screen absolute top-0 left-0 w-full z-40 flex flex-col items-center justify-center">
          {baseLinks.concat(authLinks).map((item, i) => (
            <Link
              to={item.links}
              onClick={() => setMobileNav("hidden")}
              className='text-white text-4xl mb-8 font-semibold hover:text-blue-500 transition-all duration-300'
              key={i}
            >
              {item.title}
            </Link>
          ))}

          {isLoggedIn && (
            <button
              onClick={() => {
                navigate('/cart');
                setMobileNav("hidden");
              }}
              className='relative text-white text-4xl mb-8 font-semibold hover:text-blue-500 transition-all duration-300 flex items-center gap-3'
            >
              <FaShoppingCart />
              {cartCount > 0 && (
                <span className='bg-red-500 text-white text-sm rounded-full px-2 py-1 font-semibold'>{cartCount}</span>
              )}
            </button>
          )}

          {!isLoggedIn && (
            <>
              <Link
                to={"/LogIn"}
                onClick={() => setMobileNav("hidden")}
                className='px-8 py-2 mb-8 text-3xl font-semibold border border-blue-500 rounded text-white hover:bg-white hover:text-zinc-800 transition-all duration-300'>
                LogIn
              </Link>
              <Link
                to={"/SignUp"}
                onClick={() => setMobileNav("hidden")}
                className='px-8 py-2 mb-8 text-3xl font-semibold border border-blue-500 rounded hover:bg-blue-500 hover:text-white transition-all duration-300'>
                SignUp
              </Link>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default Navbar;
