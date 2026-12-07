import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import axios from 'axios'
import Nav from './Nav.jsx'

function Events() {

  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  //const [authError, setAuthError] = useState('')

  useEffect(() => {
    axios.get('/api/checkUser')
        .then(({data}) => setUser(data))
        .catch((error) => {
          navigate('/login', {replace: true})
          console.error(error)
          setMessage('Message not loaded')
        })
  }, [navigate])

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
      <Nav></Nav>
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

export default Events