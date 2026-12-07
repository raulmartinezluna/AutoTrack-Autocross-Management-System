import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router'
import './App.css'
import Login from './Login.jsx'
import Signup from './Signup.jsx'
import Home from './Home.jsx'
import Events from './Events.jsx'
import DriverView from './DriverView.jsx'
import ManagerView from './ManagerView.jsx'

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/login' element={<Login/>}/>
      <Route path='/signup' element={<Signup/>}/>
      <Route path='/home' element={<Home/>}></Route>
      <Route path='/events' element={<Events/>}/>
      <Route path='/driver' element={<DriverView/>}/>
      <Route path='/manager' element={<ManagerView/>}/>

    </Routes>
    </BrowserRouter>
  );
}

export default App
