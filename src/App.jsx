import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProvider } from "./contexts/AppContext";

import "./App.css";

import { EventList } from "./components/events";
import { NavBar, Landing } from "./components/layout";
import { MessageList } from "./components/messages";
import { Profile } from "./components/user";

const App = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route
            path="/allEvents"
            element={
              <>
                <NavBar />
                <EventList />
              </>
            }
          />
          <Route
            path="/profile"
            element={
              <>
                <NavBar />
                <Profile />
              </>
            }
          />
          <Route
            path="/inbox"
            element={
              <>
                <NavBar />
                <MessageList />
              </>
            }
          />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
