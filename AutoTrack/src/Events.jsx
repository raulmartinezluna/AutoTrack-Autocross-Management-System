import { useState, useEffect } from 'react'
import { createPath, data, Link, useNavigate } from 'react-router'
import axios from 'axios'
import CustomNavbar from './CustomNavbar.jsx'
import Accordion from 'react-bootstrap/Accordion'
import Nav from 'react-bootstrap/Nav';
import AccordionBody from 'react-bootstrap/esm/AccordionBody.js'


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

  //Loader


  //API Calls for Queries
  
  const [activeTab, setActiveTab] = useState('link-2')
  const [pastEvents, setPastEvents] = useState([])
  useEffect(() => {
      axios.get('/api/getPastEvents')
      .then(({data}) => setPastEvents(data.events))
      .catch((error) => {
        console.error(error)
        setMessage('Events not loaded')
      })
    }, [])

  const [statsByEvent, setStatsByEvent] = useState({});
  
  async function loadEventStats(eventID) {
    if (eventID == null) {
      return
    };
    try {
      const { data } = await axios.get(`/api/generalEventStats/${eventID}`);
      setStatsByEvent(previous => ({ ...previous, [eventID]: data }));
    } catch (error) {
      console.error("Could not load event statistics:", error);
    }
  }

  //Reads unified json query for gen stats and converts it to a table.
  function StatsTable({ title, rows }) {
    if (!Array.isArray(rows)) {
    return <p>{title}: Data unavailable</p>
  }

  if (rows.length === 0) {
    return <p>{title}: No results</p>
  }

  const columns = Object.keys(rows[0])
  

  return (
    <div className="table-responsive">
      <table className="table table-striped">
        <caption className="caption-top fw-semibold">{title}</caption>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map(column => (
                <td key={column}>{row[column] ?? '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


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
          <div>
            <Accordion className='mt-3' onSelect={loadEventStats}>
              {pastEvents.map(event => (
                <Accordion.Item key={event.eventID} eventKey={String(event.eventID)}>
                  <Accordion.Header>
                    <span className='w-100 text-center'>{event.title} {event.date}</span>
                    </Accordion.Header>
                  <Accordion.Body>
                    <div>
                      <h1>General Event Info</h1>
                      <p>Event ID: {event.eventID}</p>
                      <p>Title: {event.title}</p>
                      <p>Date: {event.date}</p>
                      <p>Location: {event.location}</p>
                      <p>Course: {event.course}</p>
                      <p>Difficulty: {event.difficulty}</p>
                      <p>Cost: ${event.cost}</p>
                      <p>Start Time: {event.startTime}</p>
                      <p>End Time: {event.endTime}</p>
                      <p>Max Attempts: {event.numAttempts}</p>
                    </div>
                    <div>
                      <h1>General Statistics</h1>
                      {statsByEvent[event.eventID] && (
                        <>
                          <StatsTable title='Penalty Adjusted Leaderboard' rows={statsByEvent[event.eventID].penaltyAdjustLeaderboard} />
                          <StatsTable title='Fastest Raw Time' rows={statsByEvent[event.eventID].fastestRawTime} />
                          <StatsTable title='Event Managers' rows={statsByEvent[event.eventID].managers} />
                          <StatsTable title='Pending Applications' rows={statsByEvent[event.eventID].pendingApplicants} />
                          <StatsTable title='Checked In Drivers' rows={statsByEvent[event.eventID].checkedInDrivers} />
                          <StatsTable title='Drivers With a Slower-Than-Average Run' rows={statsByEvent[event.eventID].slowDrivers} />
                          <StatsTable title='Drivers Who Improved on Every Run' rows={statsByEvent[event.eventID].improvedDrivers} />
                          <StatsTable title='Best-to-Worst Run Time Spread' rows={statsByEvent[event.eventID].bestWorst} />
                          <StatsTable title='First-to-Last Run Time Change' rows={statsByEvent[event.eventID].firstLast} />
                        </>
                      )}
                      
                    </div>
                    <h1>Personal Statistics</h1>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        )}
        {activeTab === 'link-2' && (
          <div>
            <Accordion className='mt-3' onSelect={loadEventStats}>
              {pastEvents.map(event => (
                <Accordion.Item key={event.eventID} eventKey={String(event.eventID)}>
                  <Accordion.Header>
                    <span className='w-100 text-center'>{event.title} {event.date}</span>
                    </Accordion.Header>
                  <Accordion.Body>
                    <div>
                      <h1>General Event Info</h1>
                      <p>Event ID: {event.eventID}</p>
                      <p>Title: {event.title}</p>
                      <p>Date: {event.date}</p>
                      <p>Location: {event.location}</p>
                      <p>Course: {event.course}</p>
                      <p>Difficulty: {event.difficulty}</p>
                      <p>Cost: ${event.cost}</p>
                      <p>Start Time: {event.startTime}</p>
                      <p>End Time: {event.endTime}</p>
                      <p>Max Attempts: {event.numAttempts}</p>
                    </div>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        )}
        {activeTab === 'link-3' && (
          <div>
            <Accordion className='mt-3' onSelect={loadEventStats}>
              {pastEvents.map(event => (
                <Accordion.Item key={event.eventID} eventKey={String(event.eventID)}>
                  <Accordion.Header>
                    <span className='w-100 text-center'>{event.title} {event.date}</span>
                    </Accordion.Header>
                  <Accordion.Body>
                    <div>
                      <h1>General Event Info</h1>
                      <p>Event ID: {event.eventID}</p>
                      <p>Title: {event.title}</p>
                      <p>Date: {event.date}</p>
                      <p>Location: {event.location}</p>
                      <p>Course: {event.course}</p>
                      <p>Difficulty: {event.difficulty}</p>
                      <p>Cost: ${event.cost}</p>
                      <p>Start Time: {event.startTime}</p>
                      <p>End Time: {event.endTime}</p>
                      <p>Max Attempts: {event.numAttempts}</p>
                    </div>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        )}
      </div>
    </main>
  );
  
}

export default Events