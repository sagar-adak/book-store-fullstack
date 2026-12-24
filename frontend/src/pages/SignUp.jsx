import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { authActions } from '../Store/auth'

function SignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', address: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const dispatch = useDispatch()

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    // basic client-side validation
    if (form.username.length < 4) return setError('Username must be at least 4 characters')
    if (!form.email.includes('@')) return setError('Please enter a valid email')
    if (form.password.length <= 5) return setError("Password must be longer than 5 characters")

    try {
      setLoading(true)
      const resp = await axios.post("https://book-store-fullstack-1-0vro.onrender.com/api/v1/Sing-up", form)
      if (resp.status === 200) {
        // on success, attempt to sign in automatically
        try {
          const loginResp = await axios.post("https://book-store-fullstack-1-0vro.onrender.com/api/v1/Sing-in", {
            username: form.username,
            password: form.password,
          })
          if (loginResp.status === 200) {
            const { token, id, role } = loginResp.data
            if (!token || !id) {
              throw new Error('Login succeeded but the server did not return authentication data. Please log in manually.')
            }
            localStorage.setItem('token', loginResp.data.token)
            localStorage.setItem('userId', id)
            localStorage.setItem('role', role || 'user')
            dispatch(authActions.LogIn({ token, userId: id, role: role || 'user' }))
            navigate('/')
            return
          }
        } catch (loginErr) {
          console.warn('Auto login failed:', loginErr)
          const msg = loginErr?.response?.data?.message || loginErr.message || 'Automatic login failed. Please try logging in manually.'
          setError(`Your account was created, but automatic login failed: ${msg}`)
          return
        }
      }
    } catch (err) {
      console.error('Signup error', err)
      const msg = err?.response?.data?.message || 'Signup failed'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-zinc-800 rounded-lg p-6">
        <h2 className="text-2xl text-yellow-100 font-semibold mb-4 text-center">SignUp</h2>

        {error && <div className="mb-4 text-red-400 text-sm">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label className="block text-zinc-300 text-sm mb-1">Username</label>
          <input name="username" value={form.username} onChange={handleChange} className="w-full mb-3 px-3 py-2 rounded bg-zinc-700 text-white outline-none focus:ring-2 focus:ring-yellow-400" />

          <label className="block text-zinc-300 text-sm mb-1">Email</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} className="w-full mb-3 px-3 py-2 rounded bg-zinc-700 text-white outline-none focus:ring-2 focus:ring-yellow-400" />

          <label className="block text-zinc-300 text-sm mb-1">Password</label>
          <input name="password" type="password" value={form.password} onChange={handleChange} className="w-full mb-3 px-3 py-2 rounded bg-zinc-700 text-white outline-none focus:ring-2 focus:ring-yellow-400" />

          <label className="block text-zinc-300 text-sm mb-1">Address</label>
          <input name="address" value={form.address} onChange={handleChange} className="w-full mb-4 px-3 py-2 rounded bg-zinc-700 text-white outline-none focus:ring-2 focus:ring-yellow-400" />

          <button type="submit" disabled={loading} className="w-full bg-yellow-500 hover:bg-yellow-600 text-black py-2 rounded font-medium">
            {loading ? 'Signing up...' : 'SignUp'}
          </button>
        </form>

        <p className="mt-4 text-center text-zinc-400 text-sm">Already have an account? <Link to="/LogIn" className="text-yellow-300">Login</Link></p>
      </div>
    </div>
  )
}

export default SignUp
