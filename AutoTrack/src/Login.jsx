import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { Link, useNavigate } from 'react-router'
import {useState} from 'react'
import axios from 'axios'

function Login() {

    const navigate = useNavigate()
    const [error, setError] = useState('')

    //Login Button Pressed
    async function login(event) {
        //Retrieving Details
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const username = form.get('username')
        const password = form.get('password')
        
        //Validating Credentials
        try {
            await axios.post('/api/login',{
                username: username,
                password: password
            })
            navigate('/events', {replace: true})
        } catch (e) {
            setError(e.response?.data?.error ?? 'Could not login. Try Again')
        }

    }


  return(
    <main className='bg-danger min-vh-100 d-flex align-items-center justify-content-center px-3'>
        {error && <Alert role='alert' className text-danger>{error}</Alert>}
        <div className=' bg-white border border-secondary rounded-4 col-12 col-md-3 p-4'>
            <h1>Autotrack</h1>
            <h6 className='text-secondary'>Login</h6>
            <Form onSubmit={login}>
                <Form.Group className='mb-3'>
                    <Form.Control name='username' type="text" placeholder="Username" />
                </Form.Group>
                <Form.Group className='mb-1'>
                    <Form.Control name='password' type="password" placeholder="Password" />
                </Form.Group>
                <Form.Group className='mb-3 d-flex justify-content-between align-items-center gap-2 mt-3'>
                    <Form.Text id="backHome" muted>
                        <Link to='/' className='link-danger'>
                        Go Back Home
                        </Link>
                        <br></br> 
                    </Form.Text>
                    
                    <Button className='bg-danger' type="submit">Submit form</Button>
                </Form.Group>
                Don't have an account? {' '}
                <Link to='/signup' className='link-danger'>
                    Signup
                </Link>
            </Form>
        </div>
    </main>
  );
}

export default Login