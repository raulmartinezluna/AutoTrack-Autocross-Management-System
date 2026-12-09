/*
DriverView.jsx Showcases the driver view.

There are multiple tabs for better readability some contain info tables.

Here a driver can Create & Delete cars.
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

//Adds Car Modal
function AddCar({ onCarCreated }) {
    const [show, setShow] = useState(false)

    const handleClose = () => setShow(false)
    const handleShow = () => setShow(true)

    //Adds Car
    async function createCar(event) {
        event.preventDefault()

        const form = new FormData(event.currentTarget)
        const car = {
            licenseNumber: form.get('licenseNumber'),
            model: form.get('model'),
            year: Number(form.get('year')),
            isModified: form.has('isModified'),
        }

        try {
            const {data} = await axios.post('/api/createCar', car)
            onCarCreated({...car, carID: data.carID})
            handleClose()
        } catch (error) {
            alert(error.response?.data?.error ?? 'Could not create the car.')
        }
    }

    return (
        <>
        <Button variant="danger" onClick={handleShow}>
            Add
        </Button>
        <Modal show={show} onHide={handleClose}>
            <Modal.Header closeButton>
            <Modal.Title>Car Creation</Modal.Title>
            </Modal.Header>
            <Form onSubmit={createCar}>
                <Modal.Body>
                    <Form.Group className="mb-3" controlId="carLicenseNumber">
                        <Form.Label>License plate number</Form.Label>
                        <Form.Control name="licenseNumber" maxLength={30} required />
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="carModel">
                        <Form.Label>Model</Form.Label>
                        <Form.Control name="model" maxLength={100} required/>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="carYear">
                        <Form.Label>Year</Form.Label>
                        <Form.Control name="year" type="number" required />
                    </Form.Group>

                    <Form.Check id="carModified" name="isModified" type="switch" label="Modified car"/>
                </Modal.Body>

                <Modal.Footer>
                    <Button type="button" variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button type="submit" variant="primary">
                        Save Car
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
        </>
    )
}

//Showcases driver registrations
function DriverRegistrations({registrationCount, registrationHistory}) {
    return (
        <>
            <div className="d-flex justify-content-between align-items-center px-5 mb-3">
                <h2>Registration History</h2>
                <h5>Total Registrations: {registrationCount}</h5>
            </div>

            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Event</th>
                        <th scope="col">Date</th>
                        <th scope="col">Location</th>
                        <th scope="col">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {registrationHistory.map((event, index) => (
                        <tr key={index}>
                            <td>{event.eventTitle}</td>
                            <td>{event.date}</td>
                            <td>{event.location}</td>
                            <td>{event.registrationStatus}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </>
    )
}

//Showcases driver stats
function DriverStats({penaltyFreeRuns, attemptStats}) {
    return (
        <>
            <h2 className="mt-3">Run Attempt Statistics</h2>

            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Event</th>
                        <th scope="col">Runs Used</th>
                        <th scope="col">Max Attempts</th>
                        <th scope="col">Attempt Status</th>
                    </tr>
                </thead>
                <tbody>
                    {attemptStats.map((event, index) => (
                        <tr key={index}>
                            <td>{event.eventTitle}</td>
                            <td>{event.runsUsed}</td>
                            <td>{event.maxAttempts}</td>
                            <td>{event.attemptStatus}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <h2 className="mt-3">Penalty-Free Driver Statistics</h2>

            <Table responsive>
                <thead>
                    <tr>
                        <th scope="col">Event</th>
                        <th scope="col">Total Runs Completed</th>
                    </tr>
                </thead>
                <tbody>
                    {penaltyFreeRuns.map((event, index) => (
                        <tr key={index}>
                            <td>{event.eventTitle}</td>
                            <td>{event.totalRunsCompleted}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            {penaltyFreeRuns.length === 0 && (
                <p>No qualifying penalty-free driver records.</p>
            )}
        </>
    )
}

//Main View
function DriverView() {

    //Check if user is logged in
    const navigate = useNavigate()
    const [user, setUser] = useState(null)

    //Driver statistics
    const [registrationCount, setRegistrationCount] = useState(0)
    const [registrationHistory, setRegistrationHistory] = useState([])
    const [penaltyFreeRuns, setPenaltyFreeRuns] = useState([])
    const [attemptStats, setAttemptStats] = useState([])

    //Gets statistics for the current driver
    async function getDriverStats() {
        try {
            const {data} = await axios.get('/api/getDriverStats')
            setRegistrationCount(data.registrationCount)
            setRegistrationHistory(data.registrationHistory)
            setPenaltyFreeRuns(data.penaltyFreeRuns)
            setAttemptStats(data.attemptStats)
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        getDriverStats()
    }, [])

    useEffect(() => {
        axios.get('/api/checkUser')
            .then(({data}) => setUser(data))
            .catch((error) => {
            navigate('/login', {replace: true})
            console.error(error)
            setMessage('Message not loaded')
            })
    }, [navigate])

    //View Cars
    const [cars, setCars] = useState([])

    useEffect(() => {
        async function loadCars() {
            try {
                const { data } = await axios.get('/api/myCars')
                setCars(data.cars)
            } catch (error) {
                console.error('Could not load your cars:', error)
            }
        }

        loadCars()
    }, [])


    //Delete Cars
    async function deleteCar(carID) {
    try {
        await axios.delete(`/api/myCars/${carID}`)
        setCars(previous => previous.filter(car => car.carID !== carID))
    } catch (error) {
        alert('Could not delete the car.')
    }}

    return (
        <main>
            
            <CustomNavbar user={user}></CustomNavbar>
            <h1>Driver View</h1>
            
            <Tabs defaultActiveKey="cars" className="mb-3" fill>

                <Tab eventKey="cars" title="My Cars">

                    <div className="d-flex justify-content-between align-items-center px-5 mb-3">
                        <h2>Your Cars</h2>
                        <AddCar onCarCreated={newCar => setCars(previous => [...previous, newCar])} />
                    </div>
            <Table responsive>
                        <thead>
                            <tr>
                                <th scope="col">Year</th>
                                <th scope="col">Model</th>
                                <th scope="col">License Plate</th>
                                <th scope="col">Modified</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cars.map(car => (
                                <tr key={car.carID}>
                                    <td>{car.year}</td>
                                    <td>{car.model}</td>
                                    <td>{car.licenseNumber}</td>
                                    <td>{car.isModified ? 'Yes' : 'No'}</td>
                                    <td>
                                        <Button type="button" variant="outline-danger" size="sm" onClick={() => deleteCar(car.carID)}>
                                            Delete
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>

                </Tab>

                <Tab eventKey="registrations" title="Registrations">
                    <DriverRegistrations
                        registrationCount={registrationCount}
                        registrationHistory={registrationHistory}
                    />
                </Tab>

                <Tab eventKey="statistics" title="Statistics">
                    <DriverStats
                        penaltyFreeRuns={penaltyFreeRuns}
                        attemptStats={attemptStats}
                    />
                </Tab>

            </Tabs>
            
        </main>
    )
}
export default DriverView