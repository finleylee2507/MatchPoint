import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProvider } from "./contexts";
import { AuthenticatedLayout } from "./components/layout";
import { Landing, EventList, MessageList, Profile } from "./pages";

import "./App.css";

const App = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route element={<AuthenticatedLayout />}>
            <Route path="/allEvents" element={<EventList />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/inbox" element={<MessageList />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
