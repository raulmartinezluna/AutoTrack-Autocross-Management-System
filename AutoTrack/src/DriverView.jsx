import axios from 'axios'
import { useState, useEffect } from 'react'
import CustomNavbar from './CustomNavbar.jsx'
import { data, Link, useNavigate } from 'react-router'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Form from 'react-bootstrap/Form'
import Table from 'react-bootstrap/Table'

function AddCar({ onCarCreated }) {
  const [show, setShow] = useState(false)

  const handleClose = () => setShow(false)
  const handleShow = () => setShow(true)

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
        await axios.post('/api/createCar', car)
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


function DriverView() {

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
    }
}

    return (
        <main>
            
            <CustomNavbar user={user}></CustomNavbar>
            <h1>Driver View</h1>
            
            <h2 className="mt-3">Your Cars</h2>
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
            <div className='w-100 d-flex justify-content-end px-5'>
                <AddCar onCarCreated={newCar => setCars(previous => [...previous, newCar])} />
            </div>
            
        </main>
    )
}
export default DriverView