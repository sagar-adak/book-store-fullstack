import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Loader from '../../componens/Loader/Loader';
import { FaCheck } from 'react-icons/fa';

const statusOptions = [
  'Order Placed',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const getStatusColor = (status) => {
  if (status === 'Order Placed' || status === 'Delivered') return 'text-green-500';
  if (status === 'Out for Delivery') return 'text-yellow-400';
  if (status === 'Cancelled') return 'text-red-500';
  return 'text-zinc-300';
};

const truncate = (str, n) => (str?.length > n ? str.slice(0, n) + '...' : str);

const AllOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdates, setStatusUpdates] = useState({});
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    const fetchAllOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        if (!token || !userId) {
          setError('Authentication required');
          setLoading(false);
          return;
        }
        const headers = {
          id: userId,
          authorization: `Bearer ${token}`,
        };
        const resp = await axios.get('https://book-store-fullstack-1-0vro.onrender.com/api/v1/get-all-orders', { headers });
        setOrders(resp.data.message || resp.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAllOrders();
  }, []);

  const handleStatusChange = (orderId, value) => {
    setStatusUpdates({ ...statusUpdates, [orderId]: value });
  };

  const handleStatusUpdate = async (orderId) => {
    setUpdating({ ...updating, [orderId]: true });
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const headers = {
        id: userId,
        authorization: `Bearer ${token}`,
        orderid: orderId,
      };
      const status = statusUpdates[orderId];
      await axios.put(`https://book-store-fullstack-1-0vro.onrender.com/api/v1/update-order-status/${orderId}`, { status }, { headers });
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status } : order
        )
      );
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setUpdating({ ...updating, [orderId]: false });
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-screen'>
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className='p-6 bg-zinc-800 rounded-lg text-white'>
        <p className='text-red-500'>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className='p-6 bg-zinc-900 min-h-screen'>
      <h2 className='text-2xl font-semibold mb-6 text-white'>All Orders</h2>
      {orders.length === 0 ? (
        <p className='text-zinc-400'>No orders found.</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full border-collapse bg-zinc-800 rounded-lg shadow-lg'>
            <thead>
              <tr className='border-b border-zinc-700 text-zinc-300'>
                <th className='py-3 px-4 text-left'>Sr.</th>
                <th className='py-3 px-4 text-left'>Books</th>
                <th className='py-3 px-4 text-left'>Description</th>
                <th className='py-3 px-4 text-left'>Price</th>
                <th className='py-3 px-4 text-left'>Status</th>
                <th className='py-3 px-4 text-left'>User</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, idx) => (
                <tr key={order._id} className='border-b border-zinc-700 hover:bg-zinc-700 transition'>
                  <td className='py-3 px-4 text-sm text-zinc-400'>{idx + 1}</td>
                  <td className='py-3 px-4 text-sm text-zinc-100'>{order.book?.title || order.bookId || 'N/A'}</td>
                  <td className='py-3 px-4 text-sm text-zinc-400 max-w-[250px] truncate'>{truncate(order.book?.desc, 60) || 'N/A'}</td>
                  <td className='py-3 px-4 text-sm text-zinc-100'>₹{order.book.price || 'N/A'}</td>
                  <td className='py-3 px-4 text-sm'>
                    <div className='flex items-center gap-2'>
                      <select
                        className='bg-zinc-700 text-white px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-500'
                        value={statusUpdates[order._id] ?? order.status ?? statusOptions[0]}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        disabled={updating[order._id]}
                      >
                        {statusOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                      {order.status !== (statusUpdates[order._id] ?? order.status ?? statusOptions[0]) && (
                        <button
                          className='bg-green-600 hover:bg-green-700 text-white rounded p-2 flex items-center justify-center transition disabled:opacity-50'
                          onClick={() => handleStatusUpdate(order._id)}
                          disabled={updating[order._id]}
                          title='Confirm update'
                        >
                          <FaCheck />
                        </button>
                      )}
                      <span className={`ml-2 font-semibold ${getStatusColor(statusUpdates[order._id] ?? order.status ?? statusOptions[0])}`}>
                        {statusUpdates[order._id] ?? order.status ?? statusOptions[0]}
                        {((statusUpdates[order._id] ?? order.status ?? statusOptions[0]) === 'Order Placed') && (
                          <FaCheck className='inline ml-1 text-green-500' />
                        )}
                      </span>
                    </div>
                  </td>
                  <td className='py-3 px-4 text-sm text-white'>
                    {order.user?.username || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AllOrders;