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
        <h2 className="text-start px-5">Penalties</h2>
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
        <div className='w-100 d-flex justify-content-end px-5'>
            <Button variant="danger" onClick={handleShow}>
                Add
            </Button>
        </div>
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
            <h1>Manager View</h1>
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