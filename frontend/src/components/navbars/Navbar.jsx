import React from 'react';
import { NavLink } from 'react-router-dom';

const Navbar = () => {
    const pages = ['Dashboard', 'Holdings', 'Orderbook', 'Positions', 'Tradebook'];

    return (
        <nav style={styles.navbar}>
            {pages.map((page) => (
                <NavLink
                    key={page}
                    to={`/${page}`}
                    style={({ isActive }) =>
                        isActive ? styles.activeNavItem : styles.navItem
                    }
                >
                    {page}
                </NavLink>
            ))}
        </nav>
    );
};

const styles = {
    navbar: {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: '#333',
        padding: '10px',
        width: '100%',
    },
    navItem: {
        color: 'white',
        margin: '0 15px',
        padding: '10px',
        textDecoration: 'none',
        cursor: 'pointer',
    },
    activeNavItem: {
        color: 'yellow',
        margin: '0 15px',
        padding: '10px',
        textDecoration: 'underline',
        fontWeight: 'bold',
    },
};

export default Navbar;
