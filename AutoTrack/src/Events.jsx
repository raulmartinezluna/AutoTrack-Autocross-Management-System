import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import axios from 'axios'
import CustomNavbar from './CustomNavbar.jsx'
import Nav from 'react-bootstrap/Nav';


function Events() {

  //Check if user is logged in
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    axios.get('/api/checkUser')
        .then(({data}) => setUser(data))
        .catch((error) => {
          navigate('/login', {replace: true})
          console.error(error)
          setMessage('Message not loaded')
        })
  }, [navigate])

  //API Calls for Queries
  const [message, setMessage] = useState('Loading')
  useEffect(() => {
      axios.get('/api/message')
      .then(({data}) => setMessage(data.message))
      .catch((error) => {
        console.error(error)
        setMessage('Message not loaded')
      })
    }, [])

  const [activeTab, setActiveTab] = useState('link-2')
  const [pastEvents, setPastEvents] = useState([])
  useEffect(() => {
      axios.get('/api/getPastEvents')
      .then(({data}) => setPastEvents(data.events))
      .catch((error) => {
        console.error(error)
        setMessage('Message not loaded')
      })
    }, [])

  return (
    <main>
      <CustomNavbar user={user}></CustomNavbar>
      <h1 className='mb-3'>Autocross Events</h1>
      <div className='mb-3'>
        <Nav fill variant="tabs" activeKey={activeTab} onSelect={setActiveTab}>
          <Nav.Item>
            <Nav.Link eventKey="link-1">Past Events</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="link-2">Current Events</Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="link-3">Upcoming Events</Nav.Link>
          </Nav.Item>
        </Nav>
        {activeTab === 'link-1' && (
          <table className="table table-striped mt-3">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {pastEvents.map(event => (
                <tr key={event.eventID}>
                  <td>{event.title}</td>
                  <td>{event.date}</td>
                  <td> <button className='btn btn-danger'>Statistics</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {activeTab === 'link-2' && (
          <table className="table table-striped mt-3">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {pastEvents.map(event => (
                <tr key={event.eventID}>
                  <td>{event.title}</td>
                  <td>{event.date}</td>
                  {user.isManager && (
                    <td> <button className='btn btn-danger'>Record</button></td>
                  )}
                </tr>
              ))}
              
            </tbody>
          </table>
        )}
        {activeTab === 'link-3' && (
          <table className="table table-striped mt-3">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Date</th>
              </tr>
            </thead>
            <tbody>
              {pastEvents.map(event => (
                <tr key={event.eventID}>
                  <td>{event.title}</td>
                  <td>{event.date}</td>
                  {user.isDriver && (
                    <td> <button className='btn btn-danger'>Register</button></td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
  
}

export default Events