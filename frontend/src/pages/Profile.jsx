import React, { useEffect, useState } from 'react'
import Sidebar from '../componens/profile/Sidebar'
import { Outlet } from 'react-router-dom'
import axios from 'axios'
import Loader from '../componens/Loader/Loader'

const Profile = () => {
  const [userInfo, setUserInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId'); // correct key

        if (!userId) {
          throw new Error('User ID not found in localStorage');
        }

        if (!token) {
          throw new Error('Authentication token not found in localStorage');
        }

        const headers = {
          id: userId,
          authorization: `Bearer ${token}` // backend expects lowercase 'authorization'
        };

        const response = await axios.get('http://localhost:1000/api/v1/get-user-information', { headers });
        console.log('✅ User info:', response.data);
        setUserInfo(response.data)
      } catch (err) {
        console.error('❌ Error fetching user info:', err.response?.data || err.message);
        setError(err.response?.data || err.message)
      } finally {
        setLoading(false)
      }
    };

    fetchUserInfo();
  }, []);

  return (
    <div className='bg-zinc-900 px-2 md:px-12 flex flex-col md:flex-row h-screen py-8 gap-4'>
      {loading && (
        <div className='w-full flex items-center justify-center'>
          <Loader />
        </div>
      )}

      {!loading && error && (
        <div className='w-full text-center text-red-500'>Error: {String(error)}</div>
      )}

      {!loading && !error && (
        <>
          <div className='w-full md:w-1/4 mb-6 md:mb-0'>
            <Sidebar userInfo={userInfo} />
          </div>
          <div className='w-full md:w-3/4'>
            <Outlet context={userInfo} />
          </div>
        </>
      )}
    </div>
  )
}

export default Profile;
