import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import InputGroup from 'react-bootstrap/InputGroup';
import { Link } from 'react-router';

function Signup() {
    return(
        <main className='bg-danger min-vh-100 d-flex align-items-center justify-content-center px-3'>
            <div className=' bg-white border border-secondary rounded-4 col-12 col-md-3 p-4'>
                <h1>Signup</h1>
                <Form>
                    <Form.Group className='mb-3'>
                        <Form.Control type="text" placeholder="Username" />
                    </Form.Group>
                    <InputGroup className='mb-3'>
                        <Form.Control type="text" placeholder="First Name" />
                        <Form.Control type="text" placeholder="Last Name" />
                    </InputGroup>
                    <Form.Group className='mb-3'>
                        <Form.Control type="text" placeholder="Last Name" />
                    </Form.Group>
                    <Form.Group className='mb-3'>
                        <Form.Control type="date" placeholder="Birthday" />
                    </Form.Group>
                    <Form.Group className='bg-white p-3 border rounded-3  mb-3'>
                        <Form.Check type="switch" id="custom-switch" label="Be a Driver"/>
                        <Form.Check type="switch" id="custom-switch" label="Be a manager"/>
                    </Form.Group>
                    <Form.Group className='mb-1'>
                        <Form.Control type="password" placeholder="Password" />
                    </Form.Group>
                    <Form.Group className='mb-3 d-flex justify-content-between align-items-center gap-2 mt-3'>
                        <Form.Text id="backLogin" muted>
                            <Link to='/login' className='link-danger'>
                            Back to Login
                            </Link>
                        </Form.Text>
                        <Button className='bg-danger' type="submit">Submit form</Button>
                    </Form.Group>
                </Form>
            </div>
        </main>
    );
}

export default Signup