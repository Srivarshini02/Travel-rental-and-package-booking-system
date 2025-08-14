import React from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminNavbar from './components/AdminNavbar';
import UserNavbar from './components/UserNavbar';
import Home from './components/Home';
import BusRental from './components/BusRental';
import TourPackages from './components/TourPackages';
import Accommodation from './components/Accommodation';
import LoginRegister from './components/LoginRegister';
import UserHome from './components/Userhome';
import MyBookings from './components/User/MyBookings';
import PaymentHistory from './components/User/PaymentHistory';
import ProfileManagement from './components/User/ProfileManagement';
import BusManager from './components/Admin/ManageBuses';
import Packages  from './components/Admin/ManagePackages';
import AccommodationManager from './components/Admin/ManageAccommodations';
import BookingList from './components/Admin/ManageNotifications';
import UserCount from './components/Admin/AdminDashboard';
import BusList from './components/User/userBusRental';
import UserTourPackages from './components/User/userTourPackages'
import CartPage from './components/User/useraddtocart';
import UserAccommodationList from './components/User/userAccommodation';


const AppContent = () => {
  const location = useLocation();
  const username = localStorage.getItem('username');
  const isAdmin = localStorage.getItem('role') === 'admin';

  // Show Navbar based on login status
  let NavbarComponent;
  if (username) {
    NavbarComponent = isAdmin ? <AdminNavbar /> : <UserNavbar />;
  } else {
    NavbarComponent = <Navbar />;
  }

  return (
    <>
      {NavbarComponent}

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/bus-rental" element={<BusRental />} />
        <Route path="/tour-packages" element={<TourPackages />} />
        <Route path="/accommodation" element={<Accommodation />} />
        <Route path="/login" element={<LoginRegister />} />

        {/* User Routes (Only accessible after login) */}
        {username && !isAdmin && (
          <>
            <Route path="/Userhomelogin" element={<UserHome />} />
            <Route path="/userbus-rental" element={<BusList />} />
            <Route path="/usertour-packages" element={<UserTourPackages />} />
            <Route path="/useraccommodation" element={<UserAccommodationList />} />
            <Route path="/usercart" element={<CartPage />} />
            <Route path="/MyBookings" element={<MyBookings />} />
            <Route path="/payment-history" element={<PaymentHistory />} />
            <Route path="/profile" element={<ProfileManagement />} />
          </>
        )}

        {/* Admin Routes (Only accessible after admin login) */}
        {isAdmin && (
          <>
            <Route path="/AdminDashboard" element={<UserCount />} />
            <Route path="/admin-buses" element={<BusManager />} />
            <Route path="/admin-packages" element={<Packages  />} />
            <Route path="/admin-accommodations" element={<AccommodationManager />} />
            <Route path="/admin-notifications" element={<BookingList />} />
          </>
        )}
      </Routes>
    </>
  );
};

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
