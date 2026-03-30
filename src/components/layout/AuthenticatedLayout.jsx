import React from "react";
import { Outlet } from "react-router-dom";
import NavBar from "./Navbar";

const AuthenticatedLayout = () => (
  <>
    <NavBar />
    <Outlet />
  </>
);

export default AuthenticatedLayout;
