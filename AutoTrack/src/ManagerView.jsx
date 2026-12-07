import axios from 'axios'
import { useState, useEffect } from 'react'
import CustomNavbar from './CustomNavbar.jsx'
import { Link, useNavigate } from 'react-router'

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
            
            <h1>Events Creation Button</h1>
            <h1>My Events Managing List (Option to remove yourself from list and option to delete event and if time edit them)</h1>
            <h1>Penalty Creation Button</h1>
            <h1>Penalty List (with option to delete them and if time edit them</h1>
            <h1>Registration Signup list (Pending to be confirmed here via button that accepts them</h1>
            
        </main>
    )

}
export default ManagerView