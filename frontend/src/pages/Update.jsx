
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Update = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    imageUrl: '',
    title: '',
    author: '',
    language: '',
    price: '',
    description: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        const resp = await axios.get(`https://book-store-fullstack-1-0vro.onrender.com/api/v1/get-book-by-id/${id}`);
        const book = resp.data.data;
        setForm({
          imageUrl: book.url || '',
          title: book.title || '',
          author: book.author || '',
          language: book.language || '',
          price: book.price || '',
          description: book.desc || '',
        });
      } catch (err) {
        alert('Error loading book data');
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      if (!token || !userId) {
        alert('Authentication required');
        return;
      }
      const headers = {
        'Content-Type': 'application/json',
        id: userId,
        authorization: `Bearer ${token}`,
        bookid: id,
      };
      const body = {
        url: form.imageUrl,
        title: form.title,
        author: form.author,
        language: form.language,
        price: form.price,
        desc: form.description,
      };
      const resp = await fetch('https://book-store-fullstack-1-0vro.onrender.com/api/v1/update-book', {
        method: 'PUT',
        headers,
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (resp.ok) {
        alert('Book updated successfully!');
        window.dispatchEvent(new Event('booksChanged'));
        navigate('/all-books');
      } else {
        alert(data.message || 'Failed to update book');
      }
    } catch (err) {
      alert('Error updating book');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-900 py-8">
      <form
        className="w-full max-w-xl bg-zinc-800 rounded-lg shadow-lg p-8 flex flex-col gap-6"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold text-white mb-2">Update Book</h2>
        <input
          type="text"
          name="imageUrl"
          value={form.imageUrl}
          onChange={handleChange}
          placeholder="URL of image"
          className="w-full px-4 py-3 rounded bg-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Title of book"
          className="w-full px-4 py-3 rounded bg-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <input
          type="text"
          name="author"
          value={form.author}
          onChange={handleChange}
          placeholder="Author of book"
          className="w-full px-4 py-3 rounded bg-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <div className="flex flex-col md:flex-row gap-6">
          <input
            type="text"
            name="language"
            value={form.language}
            onChange={handleChange}
            placeholder="Language"
            className="w-full px-4 py-3 rounded bg-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            placeholder="Price"
            className="w-full px-4 py-3 rounded bg-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            min="0"
          />
        </div>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description of book"
          className="w-full px-4 py-3 rounded bg-zinc-700 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none min-h-[100px]"
          required
        />
        <button
          type="submit"
          className="w-full py-3 rounded bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition"
        >
          Update Book
        </button>
      </form>
    </div>
  );
};

export default Update;