import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import axios from 'axios'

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

export default Events