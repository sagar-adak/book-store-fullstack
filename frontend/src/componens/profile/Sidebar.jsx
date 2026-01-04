import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { authActions } from '../../Store/auth'
import MobileNav from '../../pages/profile/MobileNav'

const Sidebar = ({ userInfo }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Prefer backend values from userInfo (username/email/avatar). Do not rely on localStorage for user identity.
  const name = userInfo?.username || userInfo?.name || 'User Name'
  const email = userInfo?.email || 'user@example.com'
  const avatar = userInfo?.avatar || 'https://cdn-icons-png.flaticon.com/128/3177/3177440.png'
  const role = userInfo?.role || localStorage.getItem('role')

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('username')
    localStorage.removeItem('email')
    localStorage.removeItem('role')

    // Dispatch logout action to Redux
    dispatch(authActions.LogOut())

    // Navigate to home
    navigate('/')
  }

  return (
    <aside className='bg-zinc-800 text-white rounded-lg p-4'>
      <div className='mb-6'>
        {/* Profile Avatar */}
        <div className='h-16 w-16 bg-zinc-700 rounded-full flex items-center justify-center overflow-hidden'>
          {avatar ? (
            <img src={avatar} alt='avatar' className='h-full w-full object-cover' />
          ) : (
            <span className='text-2xl font-semibold'>{(name || 'U').toString().charAt(0).toUpperCase()}</span>
          )}
        </div>

        {/* User Name & Email */}
        <div className='mt-3'>
          <p className='text-lg font-medium text-white'>{name}</p>
          <p className='text-sm text-zinc-400'>{email}</p>
        </div>

        {/* Line separator */}
        <hr className='my-3 border-zinc-600' />
      </div>

      {/* Sidebar Links */}
      <nav className='flex flex-col gap-2'>
        {role === 'admin' ? (
          <>
            <Link to='/admin/orders' className='px-3 py-2 rounded hover:bg-zinc-700 transition'>All Orders</Link>
            <Link to='/admin/add-book' className='px-3 py-2 rounded hover:bg-zinc-700 transition'>Add Book</Link>
          </>
        ) : (
          <>
            <Link to='/Profile/favourites' className='px-3 py-2 rounded hover:bg-zinc-700 transition'>Favourites</Link>
            <Link to='/Profile/orders' className='px-3 py-2 rounded hover:bg-zinc-700 transition'>Orders History</Link>
            <Link to='/Profile/settings' className='px-3 py-2 rounded hover:bg-zinc-700 transition'>Settings</Link>
          </>
        )}

        <button
          onClick={handleLogout}
          className='px-3 py-2 rounded hover:bg-red-600 transition text-left text-white font-medium'
        >
          Log Out
        </button>
        <MobileNav />
      </nav>
    </aside>
  )
}

export default Sidebar
