import React from 'react'
import Hero from '../componens/Home/Hero'
import RecentlyAdded from '../componens/Home/RecentlyAdded'

const Home = () => {
  return (
    <div className='bg-zinc-900 text-white px-10 py-8' >
        <Hero />
        <RecentlyAdded />
    </div>
  )
}

export default Home