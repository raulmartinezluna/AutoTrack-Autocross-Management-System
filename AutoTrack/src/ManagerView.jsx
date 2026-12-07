import axios from 'axios'
import { useState, useEffect } from 'react'
import CustomNavbar from './CustomNavbar.jsx'
import { data, Link, useNavigate } from 'react-router'
import Button from 'react-bootstrap/Button'
import Modal from 'react-bootstrap/Modal'
import Form from 'react-bootstrap/Form'
import Table from 'react-bootstrap/Table'

function PenaltyView() {
    const [show, setShow] = useState(false)

    const handleClose = () => setShow(false)
    const handleShow = () => setShow(true)

    async function createPenalty(event) {
        event.preventDefault()

        const form = new FormData(event.currentTarget)
        const penalty = {
            time: Number(form.get('time')),
            description: form.get('description'),
        }

        try {
            await axios.post('/api/createPenalty', penalty)
            //onCarCreated({...car, carID: data.carID})
            handleClose()
        } catch (error) {
            alert(error.response?.data?.error ?? 'Could not create the penalty.')
        }
    }

    return(
        <>
        <Button variant="danger" onClick={handleShow}>
            Add
        </Button>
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

function EventView() {
    return (
        <>
        </>
    )
}

function ManagerView() {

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

    return (
        <main>
            <CustomNavbar user={user}></CustomNavbar>
            <h1>Manager View (Try to folow color scheme of login/signup)</h1>
            <PenaltyView></PenaltyView>
            <EventView></EventView>
            
            <h1>Events Creation Button</h1>
            <h1>My Events Managing List (Option to remove yourself from list and option to delete event and if time edit them)</h1>
            <h1>Penalty Creation Button</h1>
            <h1>Penalty List (with option to delete them and if time edit them</h1>
            <h1>Registration Signup list (Pending to be confirmed here via button that accepts them</h1>
            
        </main>
    )

}
export default ManagerView