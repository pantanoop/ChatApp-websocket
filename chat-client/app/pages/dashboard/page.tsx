"use client";
import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import Sidebar from "../../components/Sidebar/Sidebar";
import ChatPanel from "../../components/chatPanel/ChatPanel";
import UserList from "../../components/UserList/UserList";
import "./Dashboard.css";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";
import { fetchUsers } from "@/app/redux/auth/authenticateSlice";
import { socket } from "@/app/libraries/socket.library";

function Dashboard() {
  const dispatch = useAppDispatch();

  const { currentUser } = useAppSelector(
    (state: RootState) => state.authenticator,
  );
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  useEffect(() => {
    socket.connect();
    socket.emit("onConnection", currentUser?.userid);
  }, []);

  return (
    <div className="dashboard-container">
      <Sidebar />

      <UserList selectedUser={selectedUser} setSelectedUser={setSelectedUser} />

      <ChatPanel selectedUser={selectedUser} />
    </div>
  );
}

export default Dashboard;
