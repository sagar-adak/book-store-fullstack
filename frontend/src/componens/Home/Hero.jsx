import React from 'react'

const Hero = () => {
    return (
        <div className='h-auto lg:h-[75vh] flex flex-col lg:flex-row'>
            {/* Left side */}
            <div className='w-full lg:w-3/6 flex flex-col items-center lg:items-start justify-center px-6 lg:px-12 py-10'>
                <h1 className='text-4xl lg:text-6xl font-semibold text-yellow-100 text-center lg:text-left'>
                    Discover Your Next Great Read
                </h1>
                <p className='text-lg lg:text-xl mt-4 text-zinc-300 text-center lg:text-left'>
                    Uncover captivating stories, enriching knowledge, and endless inspiration in our curated collection of books
                </p>
                <div className='mt-8'>
                    <button className='text-yellow-100 text-lg lg:text-2xl font-semibold border border-yellow-100 px-8 lg:px-10 py-3 hover:bg-zinc-800 rounded-full transition'>
                        Discover Books
                    </button>
                </div>
            </div>

            {/* Right side */}
            <div className='w-full lg:w-3/6 flex items-center justify-center px-6 lg:px-12 pb-10 lg:pb-0'>
                <img src="./Hero.png" alt="hero" className='w-full max-w-sm lg:max-w-full h-auto object-contain'/>
            </div>
        </div>
    )
}

export default Hero
