/*
Events.jsx Showcases Events to users

Contains many past event Tab, current tab, future event tab

In past events users can see the list of events and the respective stats

In the current tab users can can see ongoing events and managers can enter driver runs and penalties

In the future tab users can see upcoming events, register for them and manage them if they are managers.
*/

import { useState, useEffect } from 'react'
import { createPath, data, Link, useNavigate } from 'react-router'
import axios from 'axios'
import CustomNavbar from './CustomNavbar.jsx'
import Accordion from 'react-bootstrap/Accordion'
import Nav from 'react-bootstrap/Nav';
import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table'
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal'

//Run Modal
function RunModal({registrationID, penalties = [], disabled, onRunSaved}) {
  const [show, setShow] = useState(false)

  //Hooks for modal
  const handleClose = () => setShow(false)
  const handleShow = () => setShow(true)

  //Calls to insert runs and penalties
  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    //Maps Penalties and then gets rid of penalties with a count of 0 or less.
    const selectedPenalties = penalties.map(({ penaltyID }) => ({penaltyID, count: Number(form.get(`penalty-${penaltyID}`)), })).filter(({ count }) => count > 0)

    try {
      await axios.post('api/insertRun', {
        registrationID,
        runTime: Number(form.get('runTime')),
        notes: form.get('notes'),
        penalties: selectedPenalties
      })
    } catch(error) {
      alert('Could not Save Runs.')
    }
    onRunSaved()
  }

  return (
    <>
      <Button disabled={disabled} variant="danger" onClick={handleShow}>
        Add Run
      </Button>
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Add Run</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
            <Modal.Body>
              <Form.Group className="mb-3" controlId="runTime">
                <Form.Label>Run time (seconds)</Form.Label>
                <Form.Control name="runTime" type="number" required/>
              </Form.Group>

              <Form.Group className="mb-3" controlId="runNotes">
                <Form.Label>Notes</Form.Label>
                <Form.Control name="notes" as="textarea" rows={2} required/>
              </Form.Group>
              {penalties.map(penalty => (
                <Form.Group key={penalty.penaltyID} controlId={penalty.penaltyID} >
                  <Form.Label>{penalty.description} (+{penalty.time}s each)</Form.Label>
                  <Form.Control name={`penalty-${penalty.penaltyID}`} type="number" min="0" step="1" defaultValue={0} required/>
                </Form.Group>
              ))}
            </Modal.Body>

          <Modal.Footer>
              <Button type="button" variant="secondary" onClick={handleClose}>
                  Close
              </Button>
              <Button type="submit" variant="primary">
                  Save Run
              </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  )
}

//Main Events function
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

  //ManagesEvent Functions
  const [managedEventIDs, setManagedEventIDs] = useState(null)

  //Initial Data
  useEffect(() => {
    if (!user?.isManager) {
      return
    }
    axios.get('/api/managedEvents')
      .then(({ data }) => setManagedEventIDs(data.eventIDs))
      .catch(() => alert('Could not load managed events.'))
  }, [user?.isManager])

  //Active Manage Toggle
  async function toggleManage(eventID) {
    try{
      if (managedEventIDs.includes(eventID)) {
        await axios.delete(`/api/managedEvents/${eventID}`)
        setManagedEventIDs(previous => previous.filter(id => id != eventID))
      } else {
        await axios.post(`/api/managedEvents/${eventID}`)
        setManagedEventIDs(previous => [...previous, eventID])
      }
    } catch{
      alert('Could not update manage events.')
    }
  }

  //Registration Functions

  const [selectedCars, setSelectedCars] = useState({})
  const [carClasses, setCarClasses] = useState({})

  const [managedRegistrationIDs, setManagedRegistrationIDs] = useState(null)

  //Initial Data
  useEffect(() => {
    if (!user?.isDriver) {
      return
    }
    axios.get('/api/registerEvents')
      .then(({ data }) => setManagedRegistrationIDs(data.eventIDs))
      .catch(() => alert('Could not load registrations.'))
  }, [user?.isDriver])

  //Active Registration Toggle
  async function toggleRegister(eventID, carID, carClass) {
    if (managedRegistrationIDs === null) {
      return
    }

    try {
      if (managedRegistrationIDs.includes(eventID)) {
        await axios.delete(`/api/registerEvents/${eventID}`)
        setManagedRegistrationIDs(previous =>
          previous.filter(id => id !== eventID)
        )
      } else {
        if (carID == null || carID === '') {
          alert('Select a car first.')
          return
        }

        await axios.post(`/api/registerEvents/${eventID}`, {
          carID: Number(carID), carClass: carClass
        })

        setManagedRegistrationIDs(previous => [...previous, eventID])
      }
    } catch (error) {
      console.error(error)
      alert('Could not update registration.')
    }
  }


  //Load Cars for user
  const [cars, setCars] = useState([])

  useEffect(() => {
      if (!user?.isDriver) return

      axios.get('/api/myCars')
          .then(({ data }) => setCars(data.cars))
          .catch(() => alert('Could not load your cars.'))
  }, [user?.isDriver])

  //Load Penalties

  const [penalties, setPenalties] = useState([])

  useEffect(() => {
    axios.get('/api/penalties')
      .then(({ data }) => setPenalties(data.penalties))
      .catch(error => console.error('Could not load penalties', error))
  }, [])


  //API Calls for Queries
  
  //Gets basic info related to events when opened also default state of tab is below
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

  const [futureEvents, setFutureEvents] = useState([])
  useEffect(() => {
      axios.get('/api/getFutureEvents')
      .then(({data}) => setFutureEvents(data.events))
      .catch((error) => {
        console.error(error)
        setMessage('Events not loaded')
      })
    }, [])

  //Event In Progress Checker
  function isEventInProgress(event) {
    const now = new Date()
    const start = new Date(`${event.date}T${event.startTime}`)
    const end = new Date(`${event.date}T${event.endTime}`)

    return now >= start && now <= end
  }

  //Future Event but without in progress.
  function isEventLater(event) {
    const now = new Date()
    const start = new Date(`${event.date}T${event.startTime}`)
    const end = new Date(`${event.date}T${event.endTime}`)

    return now < start
  }

  //Past Event but without in progress.
  function isEventEarlier(event) {
    const now = new Date()
    const start = new Date(`${event.date}T${event.startTime}`)
    const end = new Date(`${event.date}T${event.endTime}`)

    return now > end
  }

  //Event loader given eventID gets all stats of past Event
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
        <Table className="table table-striped">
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
        </Table>
      </div>
    )
  }

  //For Checking in Driver based of registrationID
  async function checkInDriver(registrationID, eventID) {
  try {
    await axios.patch(`/api/checkIn/${registrationID}`)
    loadEventStats(eventID)
  } catch (error) {
    alert('Could not Check In.')
  }
}

  //For the checkinTable parses through and shows button to checkin users.
  function CheckInTable({ title, rows, eventID, registrationID }) {
    if (!Array.isArray(rows)) {
    return <p>{title}: Data unavailable</p>
    }

    if (rows.length === 0) {
      return
    }

    const columns = Object.keys(rows[0])

    return (
      <div className="table-responsive">
        <Table className="table table-striped">
          <caption className="caption-top fw-semibold">{title}</caption>
          <thead>
            <tr>
              {columns.map(column => (
                <th key={column} scope="col">{column}</th>
              ))}
              <th>Check In</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {columns.map(column => (
                  <td key={column}>{row[column] ?? '—'}</td>
                ))}
                <td>
                  <Button onClick={() => checkInDriver(row.registrationID, row.eventID)}>
                    Check In
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    )
  }

  //Runs Table
  function RunsTable({ title, rows, event}) {
    const maxTries = event.numAttempts

    if (!Array.isArray(rows)) {
    return <p>{title}: Data unavailable</p>
    }

    if (rows.length === 0) {
      return
    }

    const column = rows['checkedIn']

    if (column) {
      return
    }

    const columns = Object.keys(rows[0]).filter(column => column !== 'Run Count')

    return (
      <div className="table-responsive">
        <Table className="table table-striped">
          <caption className="caption-top fw-semibold">{title}</caption>
          <thead>
            <tr>
              {columns.map(column => (
                <th key={column} scope="col">{column}</th>
              ))}
              <th>Run Count</th>
              <th>Add</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {columns.map(column => (
                  <td key={column}>{row[column] ?? '—'}</td>
                ))}
                <td>
                  <p> {row['Run Count']}/{maxTries}</p>
                </td>
                <td>
                  <RunModal onRunSaved={() => loadEventStats(event.eventID)} registrationID={row.registrationID} penalties={penalties} disabled={row['Run Count']  >= event.numAttempts}/>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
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
              {pastEvents.filter(isEventEarlier).map(event => (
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
                      {statsByEvent[event.eventID] && (
                        <>
                          <h1>Personal Statistics</h1>
                          <StatsTable title='Your Run' rows={statsByEvent[event.eventID].personalRun}/>
                          <h1>General Statistics</h1>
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
                    
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        )}
        {activeTab === 'link-2' && (
          <div>
            <Accordion className='mt-3' onSelect={loadEventStats}>
              {futureEvents.filter(isEventInProgress).map(event => (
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
                    {user?.isManager && managedEventIDs?.includes(event.eventID) && (
                      <div>
                        <CheckInTable title="Not Checked In Drivers" rows={(statsByEvent[event.eventID]?.notCheckedIn ?? []).map(row => ({'Driver Name': row['Driver Name'], registrationID: row['Registration ID'], eventID: event.eventID }))} />
                        <RunsTable title="Insert Runs" event={event} rows={(statsByEvent[event.eventID]?.checkedInDrivers ?? []).map(row => ({'Driver Name': row['Driver Name'], registrationID: row.registrationID, 'Run Count': row['Run Count'],}))}/>
                      </div>
                    )}
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        )}
        {activeTab === 'link-3' && (
          <div>
            <Accordion className='mt-3' onSelect={loadEventStats}>
               {futureEvents.filter(isEventLater).map(event => (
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
                    {user.isDriver && (
                      <div>
                        <Form.Select name="carID" aria-label="Choose a car" value={selectedCars[event.eventID] ?? ''} onChange={e => setSelectedCars(previous => ({ ...previous, [event.eventID]: e.target.value }))}>
                          <option value="" disabled>
                              {cars.length > 0 ? 'Choose a car' : 'No cars available'}
                          </option>
                          {cars.map(car => (
                              <option key={car.carID} value={car.carID}>
                                  {car.year} {car.model} ({car.licenseNumber})
                              </option>
                          ))}
                      </Form.Select>
                      <Form.Control required type="text" placeholder="Class Type" aria-label="Car class" value={carClasses[event.eventID] ?? ''} onChange={({ target: { value } }) => setCarClasses(previous => ({ ...previous, [event.eventID]: value }))} />
                        <Button type="button" variant="danger" onClick={() => toggleRegister(event.eventID, selectedCars[event.eventID], carClasses[event.eventID])}>
                            {managedRegistrationIDs?.includes(event.eventID) ? 'Unregister' : 'Register'}
                        </Button>
                      </div>
                    )}
                    {user.isManager && (
                      <Button type="button" variant="danger" onClick={() => toggleManage(event.eventID)} >
                          {managedEventIDs.includes(event.eventID) ? 'Unmanage' : 'Manage'}
                      </Button>
                    )}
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