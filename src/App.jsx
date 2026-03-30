import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import { AppProvider } from "./contexts";
import { useChinaAccessibilityWarning } from "./hooks";
import { AuthenticatedLayout } from "./components/layout";
import { Landing, EventList, MessageList, Profile } from "./pages";

import "./App.css";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  useChinaAccessibilityWarning();

  return (
    <AppProvider>
      <BrowserRouter>
        <ToastContainer autoClose={2000} newestOnTop />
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
