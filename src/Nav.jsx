import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import Header from "./Header";
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className="navbar">
      <div className="nav-container">
    
        <Link to="/" className="nav-logo">
          <span>AI</span>Prep.
        </Link>

       
        <div className={`hamburger ${isOpen ? "active" : ""}`} onClick={toggleMenu}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>

        <ul className={`nav-menu ${isOpen ? "open" : ""}`}>
          <li className="nav-item">
            <NavLink to="/" className={({ isActive }) => isActive ? "nav-links active" : "nav-links"}>
              Home
            </NavLink>
          </li>
            <li className="nav-item">
            <NavLink to="/working" className="nav-links">
              How AI Works
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/interview" className="nav-links">
              Interview Practice
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/upload" className="nav-links">
              Resume Analyzer
            </NavLink>
          </li>
           <li className="nav-item">
            <NavLink to="/upload2" className="nav-links">
              Create Resume
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/QuickPrep" className="nav-links">
             Quick Prep
            </NavLink>
          </li>
        
         
           <li className="nav-item">
         <Header/>
          </li>
        </ul>
      </div>
    </nav>
  );
}