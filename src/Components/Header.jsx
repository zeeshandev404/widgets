import React from 'react'
export default function Header(){
  return (
    <header className="bg-white shadow-sm">
      <div className="app-container py-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Caption This — Demo</h1>
        <nav className="text-sm text-green-600">
          <span className="mr-4">Demo</span>
        </nav>
      </div>
    </header>
  )
}
