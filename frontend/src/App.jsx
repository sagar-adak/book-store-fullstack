import React, { useEffect } from 'react';
import Home from './pages/Home';
import Navbar from './componens/Navbar/Navbar';
import Footer from './componens/Footer/Footer';
import SignUp from './pages/SignUp'; 
import LogIn from './pages/LogIn'; 
import Profile from './pages/Profile';
import ProfileOverview from './pages/profile/Overview';
import ProfileFavourites from './pages/profile/Favourites';
import ProfileOrders from './pages/profile/Orders';
import ProfileSettings from './pages/profile/Settings';
import Caret from './pages/Caret';
import AllBook from './pages/AllBook';
import {Route, Routes } from 'react-router-dom';
import ViewBookDetalis from './componens/ViewBookDetalis/ViewBookDetalis';
import FavouritesPage from './pages/Favourites';
import CartPage from './pages/Cart';
import { useDispatch, useSelector } from 'react-redux';
import { authActions } from './Store/auth';
import AllOrders from './pages/profile/AllOrders';
import AddBook from './pages/profile/AddBook';
import Update from './pages/Update';


const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    // Check if user is logged in by looking for token in localStorage
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    const role = localStorage.getItem('role');
    if (token && userId) {
      dispatch(authActions.LogIn({
        token,
        userId,
        role
      }));
    }
  }, [dispatch]);
  return (
    <div>
      <Navbar />
      <Routes>
        <Route exact path="/" element={<Home />} />
         <Route path="/all-books" element={<AllBook />} />
         <Route path="/Caret" element={<Caret />} />
         <Route path="/Profile" element={<Profile />}>
           <Route index element={<ProfileOverview />} />
           <Route path="favourites" element={<ProfileFavourites />} />
           <Route path="orders" element={<ProfileOrders />} />
           <Route path="settings" element={<ProfileSettings />} />
         </Route>
         <Route path="/admin/orders" element={<AllOrders />} />
         <Route path="/admin/add-book" element={<AddBook />} />
         <Route path="/admin/edit-book/:id" element={<Update />} />
         <Route path="/SignUp" element={<SignUp />} />
          <Route path="/LogIn" element={<LogIn />} />
          <Route path="/view-book-details/:id" element={<ViewBookDetalis />} />
          {/* Keep the original misspelled URL working for existing links/bookmarks. */}
          <Route path="/view-book-detalis/:id" element={<ViewBookDetalis />} />
          <Route path="/favourites" element={<FavouritesPage />} />
          <Route path="/cart" element={<CartPage />} />
      </Routes>
      <Footer />
     </div>
  );
};

export default App;
