"use client";

import { useAppDispatch } from "@/app/hooks/hooks";
import { logout } from "@/app/redux/auth/authenticateSlice";

import { Button } from "@mui/material";

function Dashboard() {
  const dispatch = useAppDispatch();
  function handleLogout() {
    dispatch(logout());
  }
  return (
    <>
      <div>welcome to stackoverflow</div>
      <Button variant="contained" color="primary" onClick={handleLogout}>
        Sign Out
      </Button>
    </>
  );
}

export default Dashboard;
