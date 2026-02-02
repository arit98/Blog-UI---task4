import React from 'react'
import { FaPlus } from 'react-icons/fa'
import { Link } from 'react-router-dom'

const FloatingButton = () => {
  return (
    <Link to="/create" className='w-16 h-16 bg-white/20 backdrop-blur-[12px] rounded-full flex items-center justify-center fixed bottom-12 right-12 z-50 cursor-pointer hover:bg-white/30 transition-all active:scale-[0.98] opacity-20 hover:opacity-100'>
        <FaPlus className='text-2xl' />
    </Link>
  )
}

export default FloatingButton