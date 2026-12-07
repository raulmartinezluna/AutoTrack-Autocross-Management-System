import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Link, useNavigate } from 'react-router'
import axios from 'axios'

function CustomNavbar({user}) {

const navigate = useNavigate()

async function logout() {
  try {
    await axios.post('/api/logout')
    navigate('/login', { replace: true })
  } catch (error) {
  }
}

  return (
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container>
        <Navbar.Brand href="#home">AutoTrack</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to='/events'>Events</Nav.Link>
            {user?.isDriver && (
            <Nav.Link as={Link} to='/driver'>Driver View</Nav.Link>
            )}
            {user?.isManager && (
            <Nav.Link as={Link} to='/manager'>Management View</Nav.Link>
            )}
            
          </Nav>
          <Navbar.Text>
            Signed in as:{' '}
            <button type="button" className="btn btn-link p-0" onClick={logout}>
              {user?.firstName} {user?.lastName}
            </button>
          </Navbar.Text>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default CustomNavbar;