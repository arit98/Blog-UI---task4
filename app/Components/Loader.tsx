import React from 'react'

interface LoaderProps {
    className?: string;
}

const Loader = ({ className }: LoaderProps) => {
    return (
        <div className={className || 'w-full min-h-screen flex items-center justify-center'}>
            <div className='w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin' />
        </div>
    )
}

export default Loader