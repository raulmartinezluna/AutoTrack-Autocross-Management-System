/*
DriverView.jsx Showcases the manager view.

There are multiple tabs for better readability some contain info tables.

Here a manager can Create & Delete events as well as penalties. Also approve registrations.
*/

import axios from 'axios'
import { useState, useEffect } from 'react'
import CustomNavbar from './CustomNavbar.jsx'
import { data, Link, useNavigate } from 'react-router'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Form from 'react-bootstrap/Form'
import Table from 'react-bootstrap/Table'
import Tabs from 'react-bootstrap/Tabs'
import Tab from 'react-bootstrap/Tab'

//Handles Penalty Modal
function PenaltyView() {
    const [show, setShow] = useState(false)

    const handleClose = () => setShow(false)
    const handleShow = () => setShow(true)

    //Handles create penalty
    async function createPenalty(event) {
        event.preventDefault()

        const form = new FormData(event.currentTarget)
        const penalty = {
            time: Number(form.get('time')),
            description: form.get('description'),
        }

        try {
            const {data} = await axios.post('/api/createPenalty', penalty)
            setPenalties(previous => [ ...previous, {...penalty, penaltyID: data.penaltyID}])
            handleClose()
        } catch (error) {
            alert(error.response?.data?.error ?? 'Could not create the penalty.')
        }
    }

    //View Penalties
    const [penalties, setPenalties] = useState([])

    useEffect(() => {
        async function loadPenalties() {
            try {
                const { data } = await axios.get('/api/penalties')
                setPenalties(data.penalties)
            } catch (error) {
                console.error('Could not load your cars:', error)
            }
        }

        loadPenalties()
    }, [])

    //Delete Penalties
    async function deletePenalty(penaltyID) {
    try {
        await axios.delete(`/api/penalties/${penaltyID}`)
        setPenalties(previous => previous.filter(penalty => penalty.penaltyID !== penaltyID))
    } catch (error) {
        alert('Could not delete the penalty.')
    }}

    return(
        <>
        <div className="d-flex justify-content-between align-items-center px-5 mb-3">
            <h2>Penalties</h2>
            <Button variant="danger" onClick={handleShow}>
                Add Penalty
            </Button>
        </div>
            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Time</th>
                        <th scope="col">Description</th>
                    </tr>
                </thead>
                <tbody>
                    {penalties.map(penalty => (
                        <tr key={penalty.penaltyID}>
                            <td>{penalty.time}</td>
                            <td>{penalty.description}</td>
                            <td>
                                <Button type="button" variant="outline-danger" size="sm" onClick={() => deletePenalty(penalty.penaltyID)}>
                                    Delete
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        <Modal show={show} onHide={handleClose}>
            <Modal.Header closeButton>
            <Modal.Title>Penalty Creation</Modal.Title>
            </Modal.Header>
            <Form onSubmit={createPenalty}>
                <Modal.Body>
                    <Form.Group className="mb-3" controlId="time">
                        <Form.Label>Time (Seconds):</Form.Label>
                        <Form.Control name="time" type="number" required />
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="description">
                        <Form.Label>Description:</Form.Label>
                        <Form.Control name="description" required />
                    </Form.Group>
                </Modal.Body>

                <Modal.Footer>
                    <Button type="button" variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button type="submit" variant="primary">
                        Save Penalty
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
        </>
    )
}

//EventView Tab
function EventView({updateStats}) {
    const [show, setShow] = useState(false)
    const [events, setEvents] = useState([])

    const handleClose = () => setShow(false)
    const handleShow = () => setShow(true)

    //Creates Events
    async function createEvent(event) {
        event.preventDefault()

        const form = new FormData(event.currentTarget)
        const newEvent = {
            cost: Number(form.get('cost')),
            title: form.get('title'),
            course: form.get('course'),
            location: form.get('location'),
            difficulty: form.get('difficulty'),
            date: form.get('date'),
            startTime: form.get('startTime'),
            endTime: form.get('endTime'),
            numAttempts: Number(form.get('numAttempts'))
        }

        try {
            await axios.post('/api/createEvent', newEvent)
            handleClose()
            getManagedEvents()
            updateStats()
        } catch (error) {
            alert(error.response?.data?.error ?? 'Could not create the event.')
        }
    }

    //Gets events managed by the current user
    async function getManagedEvents() {
        try {
            const {data} = await axios.get('/api/getManagedEvents')
            setEvents(data.events)
        } catch (error) {
            console.error(error)
        }
    }

    //Deletes an event managed by the current user
    async function deleteEvent(eventID) {
        try {
            await axios.delete(`/api/deleteEvent/${eventID}`)
            getManagedEvents()
            updateStats()
        } catch (error) {
            alert(error.response?.data?.error ?? 'Could not delete the event.')
        }
    }

    useEffect(() => {
        getManagedEvents()
    }, [])

    return (
        <>
            <div className="d-flex justify-content-between align-items-center px-5 mb-3">
                <h2>My Managed Events</h2>
                <Button variant="danger" onClick={handleShow}>
                    Create Event
                </Button>
            </div>

            <Modal show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Event Creation</Modal.Title>
                </Modal.Header>

                <Form onSubmit={createEvent}>
                    <Modal.Body>

                        <Form.Group className="mb-3" controlId="cost">
                            <Form.Label>Cost:</Form.Label>
                            <Form.Control name="cost" type="number" step="0.01" min="0" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="title">
                            <Form.Label>Title:</Form.Label>
                            <Form.Control name="title" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="course">
                            <Form.Label>Course:</Form.Label>
                            <Form.Control name="course" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="location">
                            <Form.Label>Location:</Form.Label>
                            <Form.Control name="location" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="difficulty">
                            <Form.Label>Difficulty:</Form.Label>
                            <Form.Control name="difficulty" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="date">
                            <Form.Label>Date:</Form.Label>
                            <Form.Control name="date" type="date" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="startTime">
                            <Form.Label>Start Time:</Form.Label>
                            <Form.Control name="startTime" type="time" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="endTime">
                            <Form.Label>End Time:</Form.Label>
                            <Form.Control name="endTime" type="time" required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="numAttempts">
                            <Form.Label>Number of Attempts:</Form.Label>
                            <Form.Control name="numAttempts" type="number" min="1" required />
                        </Form.Group>

                    </Modal.Body>

                    <Modal.Footer>
                        <Button type="button" variant="secondary" onClick={handleClose}>
                            Close
                        </Button>

                        <Button type="submit" variant="primary">
                            Save Event
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Cost</th>
                        <th scope="col">Title</th>
                        <th scope="col">Course</th>
                        <th scope="col">Location</th>
                        <th scope="col">Difficulty</th>
                        <th scope="col">Date</th>
                        <th scope="col">Start Time</th>
                        <th scope="col">End Time</th>
                        <th scope="col">Number of Attempts</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {events.map(event => (
                        <tr key={event.eventID}>
                            <td>{event.cost}</td>
                            <td>{event.title}</td>
                            <td>{event.course}</td>
                            <td>{event.location}</td>
                            <td>{event.difficulty}</td>
                            <td>{event.date}</td>
                            <td>{event.startTime}</td>
                            <td>{event.endTime}</td>
                            <td>{event.numAttempts}</td>
                            {/* <td><Button type="button" variant="outline-danger" size="sm" onClick={() => removeManagedEvent(event.eventID)}>Remove Yourself</Button></td> */}
                            <td><Button type="button" variant="outline-danger" size="sm" onClick={() => deleteEvent(event.eventID)}> 
                                Delete Event
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </>
    )
}
//Registrations View Tab
function RegistrationView({updateStats, refreshStats}) {
    const [registrations, setRegistrations] = useState([])
    const [uncheckedDrivers, setUncheckedDrivers] = useState([])

    //Gets pending registrations for managed events
    async function getPendingRegistrations() {
        try {
            const {data} = await axios.get('/api/getPendingRegistrations')
            setRegistrations(data.registrations)
        } catch (error) {
            console.error(error)
        }
    }

    //Gets confirmed drivers who have not checked in
    async function getUncheckedDrivers() {
        try {
            const {data} = await axios.get('/api/getManagerStats')
            setUncheckedDrivers(data.uncheckedDrivers)
        } catch (error) {
            console.error(error)
        }
    }

    //Approves a pending registration
    async function approveRegistration(registrationID) {
        try {
            await axios.patch(`/api/approveRegistration/${registrationID}`)
            updateStats()
        } catch (error) {
            alert(error.response?.data?.error ?? 'Could not approve the registration.')
        }
    }

    useEffect(() => {
        getPendingRegistrations()
        getUncheckedDrivers()
    }, [refreshStats])

    return (
        <>
            <h2 className="text-start px-5">Pending Registrations</h2>

            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Person</th>
                        <th scope="col">Car</th>
                        <th scope="col">Event Name</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {registrations.map(registration => (
                        <tr key={registration.registrationID}>
                            <td>{registration.person}</td>
                            <td>{registration.car}</td>
                            <td>{registration.eventName}</td>
                            <td>
                                <Button type="button" variant="outline-danger" size="sm" onClick={() => approveRegistration(registration.registrationID)}>
                                    Approve
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <h2 className="text-start px-5">Drivers Awaiting Check-In</h2>

            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Driver Name</th>
                        <th scope="col">Event Name</th>
                        <th scope="col">Date</th>
                    </tr>
                </thead>
                <tbody>
                    {uncheckedDrivers.map(driver => (
                        <tr key={driver.registrationID}>
                            <td>{driver.driverName}</td>
                            <td>{driver.eventTitle}</td>
                            <td>{driver.date}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>   
        </>
    )
}
//Manager Stats Tab
function ManagerStats({refreshStats}) {
    const [managedEventCount, setManagedEventCount] = useState(0)
    const [registrationCounts, setRegistrationCounts] = useState([])
    const [eventStats, setEventStats] = useState([])

    //Gets statistics for the current manager
    async function getManagerStats() {
        try {
            const {data} = await axios.get('/api/getManagerStats')
            setManagedEventCount(data.managedEventCount)
            setRegistrationCounts(data.registrationCounts)
            setEventStats(data.eventStats)
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        getManagerStats()
    }, [refreshStats])

    return (
        <>
            <div className="d-flex justify-content-between align-items-center px-5 mb-3">
                <h2>Managed Event Statistics</h2>
                <h5>Total Events: {managedEventCount}</h5>
            </div>

            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Event</th>
                        <th scope="col">Registrations</th>
                        <th scope="col">Drivers</th>
                        <th scope="col">Total Runs</th>
                        <th scope="col">Fastest Time</th>
                        <th scope="col">Average Time</th>
                        <th scope="col">Slowest Time</th>
                    </tr>
                </thead>
                <tbody>
                    {eventStats.map(event => (
                        <tr key={event.eventID}>
                            <td>{event.eventTitle}</td>
                            <td>{registrationCounts.find(registration => registration.eventID === event.eventID)?.registrationCount ?? 0}</td>
                            <td>{event.driverCount}</td>
                            <td>{event.totalRuns}</td>
                            <td>{event.fastestTime?.toFixed(2) ?? 'N/A'}</td>
                            <td>{event.averageTime?.toFixed(2) ?? 'N/A'}</td>
                            <td>{event.slowestTime?.toFixed(2) ?? 'N/A'}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>

        </>
    )
}

//Main Manager View
function ManagerView() {

    //Check if user is logged in
    const navigate = useNavigate()
    const [user, setUser] = useState(null)

    const [refreshStats, setRefreshStats] = useState(0)

    function updateStats() {
        setRefreshStats(previous => previous + 1)
    }

    useEffect(() => {
        axios.get('/api/checkUser')
            .then(({data}) => setUser(data))
            .catch((error) => {
            navigate('/login', {replace: true})
            console.error(error)
            setMessage('Message not loaded')
            })
    }, [navigate])

    return (
        <main>
            <CustomNavbar user={user}></CustomNavbar>
            <h1>Manager View</h1>

            <Tabs
                defaultActiveKey="events"
                className="mb-3"
                fill
            >
                <Tab eventKey="events" title="Managed Events">
                    <EventView updateStats={updateStats}></EventView>
                </Tab>

                <Tab eventKey="penalties" title="Penalties">
                    <PenaltyView></PenaltyView>
                </Tab>

                <Tab eventKey="registrations" title="Registrations">
                    <RegistrationView updateStats={updateStats} refreshStats={refreshStats}></RegistrationView>
                </Tab>

                <Tab eventKey="statistics" title="Statistics">
                    <ManagerStats refreshStats={refreshStats}></ManagerStats>
                </Tab>
            </Tabs>
            
            {/* <h1>Events Creation Button</h1>
            <h1>My Events Managing List (Option to remove yourself from list and option to delete event and if time edit them)</h1>
            <h1>Penalty Creation Button</h1>
            <h1>Penalty List (with option to delete them and if time edit them</h1>
            <h1>Registration Signup list (Pending to be confirmed here via button that accepts them</h1> */}
            
        </main>
    )

}
export default ManagerView