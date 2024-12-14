import React from 'react';
// import HomeNav from '../components/navbars/HomeNav';
import { useNavigate } from 'react-router-dom';  // Import useNavigate hook

function HomePage() {
    const navigate = useNavigate();  // Use the useNavigate hook

    const handleSignupClick = () => {
        navigate('/SignUp');  // Programmatically navigate to /SignUp
    };

    const handleSigninClick = () => {
        navigate('/SignIn');  // Programmatically navigate to /SignIn
    };
    return (
        <div>
            {/* <HomeNav /> */}
            <h1 className='text-red-500	'>Temp</h1>

            <button className='bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded' onClick={handleSignupClick} >Signup</button>
            <button className='bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded' onClick={handleSigninClick}>Signin</button>
        </div>
    )
}

export default HomePage;