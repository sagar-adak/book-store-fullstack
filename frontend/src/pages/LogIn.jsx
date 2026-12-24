import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { authActions } from '../Store/auth'

const LogIn = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const dispatch = useDispatch()

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.username || !form.password) {
      return setError('Please fill in all fields')
    }

    try {
      setLoading(true)
      const resp = await axios.post('https://book-store-fullstack-1-0vro.onrender.com/api/v1/Sing-in', form)
      if (resp.status === 200) {
        // Store token, userId, and role from backend response
        localStorage.setItem('token', resp.data.token)
        localStorage.setItem('userId', resp.data.id)
        localStorage.setItem('role', resp.data.role)
        
        // Log authentication data to console
        console.log('Authentication Data:', {
          token: resp.data.token,
          userId: resp.data.id,
          role: resp.data.role
        })
        
        // update redux state with role, token, and userId
        dispatch(authActions.LogIn({
          role: resp.data.role,
          token: resp.data.token,
          userId: resp.data.id
        }))
        navigate('/')
      }
    } catch (err) {
      console.error('Login error:', err)
      const msg = err?.response?.data?.message || 'Login failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-zinc-800 rounded-lg p-6">
        <h2 className="text-2xl text-yellow-100 font-semibold mb-4 text-center">Login</h2>

        {error && <div className="mb-4 text-red-400 text-sm">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label className="block text-zinc-300 text-sm mb-1">Username</label>
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            className="w-full mb-3 px-3 py-2 rounded bg-zinc-700 text-white outline-none focus:ring-2 focus:ring-yellow-400"
          />

          <label className="block text-zinc-300 text-sm mb-1">Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="w-full mb-4 px-3 py-2 rounded bg-zinc-700 text-white outline-none focus:ring-2 focus:ring-yellow-400"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black py-2 rounded font-medium"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-zinc-400 text-sm">Or</p>
          <p className="mt-2 text-zinc-400 text-sm">
            Don't have an account? <Link to="/SignUp" className="text-yellow-300">SignUp</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LogIn