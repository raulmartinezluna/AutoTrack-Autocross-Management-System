import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import { Link } from 'react-router'

function Login() {
  return(
    <main className='bg-danger min-vh-100 d-flex align-items-center justify-content-center px-3'>
        <div className=' bg-white border border-secondary rounded-4 col-12 col-md-3 p-4'>
            <h1>Login</h1>
            <Form>
                <Form.Group className='mb-3'>
                    <Form.Control type="text" placeholder="Username" />
                </Form.Group>
                <Form.Group className='mb-1'>
                    <Form.Control type="password" placeholder="Password" />
                </Form.Group>
                <Form.Group className='mb-3 d-flex justify-content-between align-items-center gap-2 mt-3'>
                    <Form.Text id="backHome" muted>
                        <Link to='/' className='link-danger'>
                        Go Back Home
                        </Link>
                    </Form.Text>
                    <Button className='bg-danger' type="submit">Submit form</Button>
                </Form.Group>
            </Form>
        </div>
    </main>
  );
}

export default Login