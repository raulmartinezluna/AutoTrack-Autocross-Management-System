import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import axios from 'axios'
import './App.css'

function Home() {
  return (
    <main>
      <h1>AutoTrack Home Page</h1>
      <Link to='/events' className='btn btn-primary'>
      View events
      </Link>
    </main>
  );
}

function Events() {
  const [message, setMessage] = useState('Loading')

  useEffect(() => {
          axios.get('/api/message')
          .then(({data}) => setMessage(data.message))
          .catch((error) => {
            console.error(error)
            setMessage('Message not loaded')
          })
        }, [])

  return (
    <main>
      <h1>Autocross Events</h1>
      <Link to='/' className='btn btn-primary'>
      Back to Home
      </Link>
      <h1>
        {message}
      </h1>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/events' element={<Events/>}/>

    </Routes>
    </BrowserRouter>
  );
}

export default App
