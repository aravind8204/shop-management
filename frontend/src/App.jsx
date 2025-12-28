import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";




function App() {


  return (
    <>
      <ToastContainer position="top-right" autoClose={2000} />
      <Routes>
        <Route path ="/" element={<HomePage />} />
      </Routes>
      
    </>
  )
}

export default App
