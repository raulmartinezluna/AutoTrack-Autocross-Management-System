/*
Signup.jsx Signs user up

Can also lead to login page
*/

import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import InputGroup from 'react-bootstrap/InputGroup';
import { Link, useNavigate } from 'react-router';
import { useState } from 'react'
import axios from 'axios'

//Main Function
function Signup() {

    const navigate = useNavigate()

    //Signup Button Pressed
    async function signup(event) {
        //Retrieving Details
        event.preventDefault()
        const form = new FormData(event.currentTarget)

        const username = form.get('username')
        const firstName = form.get('firstName')
        const lastName = form.get('lastName')
        const birthday = form.get('birthday')
        const isDriver = form.has('isDriver')
        const isManager = form.has('isManager')
        const password = form.get('password')
        
        //Adding User to db
        try {
            await axios.post('/api/signup',{
                username: username,
                firstName: firstName,
                lastName: lastName,
                birthday: birthday,
                isDriver: isDriver,
                isManager: isManager,
                password: password
            })
            navigate('/events', {replace: true})
        } catch (e) {
            window.alert(e.response?.data?.error ?? 'Could not signup. Try Again')
        }

    }

    return(
        <main className='bg-danger min-vh-100 d-flex align-items-center justify-content-center px-3'>
            <div className=' bg-white border border-secondary rounded-4 col-12 col-md-3 p-4'>
                <h1>Signup</h1>
                <Form onSubmit={signup}>
                    <Form.Group className='mb-3'>
                        <Form.Control name='username' type="text" placeholder="Username" required />
                    </Form.Group>
                    <InputGroup className='mb-3'>
                        <Form.Control name='firstName' type="text" placeholder="First Name" required/>
                        <Form.Control name='lastName' type="text" placeholder="Last Name" required/>
                    </InputGroup>
                    <Form.Group className='mb-3'>
                        <Form.Control name='birthday' type="date" placeholder="Birthday" required/>
                    </Form.Group>
                    <Form.Group className='bg-white p-3 border rounded-3  mb-3'>
                        <Form.Check name='isDriver' type="switch" id="custom-switch" label="Be a Driver"/>
                        <Form.Check name='isManager' type="switch" id="custom-switch" label="Be a manager"/>
                    </Form.Group>
                    <Form.Group className='mb-1'>
                        <Form.Control name='password' type="password" placeholder="Password" required/>
                    </Form.Group>
                    <Form.Group className='mb-3 d-flex justify-content-between align-items-center gap-2 mt-3'>
                        <Form.Text id="backLogin" muted>
                            <Link to='/login' className='link-danger'>
                            Back to Login
                            </Link>
                        </Form.Text>
                        <Button className='bg-danger' type="submit">Signup</Button>
                    </Form.Group>
                </Form>
            </div>
        </main>
    );
}

export default Signup