import { Link } from 'react-router'
function Home() {
  return (
    <main>
      <h1>AutoTrack Home Page</h1>
      <Link to='/events' className='btn btn-primary'>
      View events
      </Link>
      <br></br>
      <Link to='/login' className='btn btn-primary'>
      Login
      </Link>
    </main>
  );
}

export default Home