"use client";
import React, { useEffect, useState, useRef } from "react";
import SendIcon from "@mui/icons-material/Send";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";
import { formatInTimeZone } from "date-fns-tz";
import EmojiPicker from "emoji-picker-react";
import EmojiEmotionsOutlinedIcon from "@mui/icons-material/EmojiEmotionsOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import CallIcon from "@mui/icons-material/Call";
import DuoIcon from "@mui/icons-material/Duo";
import PriorityHighOutlinedIcon from "@mui/icons-material/PriorityHighOutlined";
import { Avatar } from "@mui/material";
import { clearMessages, setMessages } from "../../redux/messages/messageSlice";
import { addMessage } from "../../redux/messages/messageSlice";
import { Message } from "../../redux/messages/messageSlice";

import "./ChatPanel.css";
import { socket } from "@/app/libraries/socket.library";
import { useAppDispatch, useAppSelector } from "@/app/hooks/hooks";

interface UserData {
  email: string;
  username?: string;
  photoURL?: string;
  userid: string;
  createdAt: string;
}

interface ChatPanelProps {
  selectedUser: UserData | null;
}

const PAGE_SIZE = 10;

const ChatPanel = ({ selectedUser }: ChatPanelProps) => {
  const [messageText, setMessageText] = useState("");
  const { messages } = useAppSelector((state) => state.messenger);
  const dispatch = useAppDispatch();
  // const [messages, setMessages] = useState<any[]>([]);
  const [openEmoji, setOpenEmoji] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [userTyping, setUserTyping] = useState<string | null>(null);

  // const [lastVisible, setLastVisible] = useState<any>(null);
  // const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

  const currentUser = useSelector(
    (state: RootState) => state.authenticator.currentUser,
  );

  const me = currentUser?.userid;
  const targetUser = selectedUser?.userid;
  const uniqueChatID =
    me && targetUser ? [me, targetUser].sort().join("") : null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    console.log("hitted");
    if (!uniqueChatID) return;

    dispatch(clearMessages());

    socket.connect();
    socket.emit("fetchMessages", uniqueChatID);

    const handleGetMessages = (fetchedMessages: Message[]) => {
      dispatch(setMessages(fetchedMessages));
    };

    const handleNewMessage = (newMessage: Message) => {
      dispatch(addMessage(newMessage));
    };

    socket.on("getMessages", handleGetMessages);
    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("getMessages", handleGetMessages);
      socket.off("newMessage", handleNewMessage);
    };
  }, [uniqueChatID, dispatch]);

  const handleSendMessage = () => {
    console.log("hitted send message");
    socket.connect();
    if (messageText.trim() === "") return;
    socket.emit("sendMessage", {
      chatId: uniqueChatID,
      text: messageText,
      senderId: me,
      recipientId: targetUser,
    });
    setMessageText("");
  };

  const handleTyping = () => {
    socket.emit("typing", {
      userid: currentUser?.userid,
      receiverId: selectedUser?.userid,
    });
  };

  useEffect(() => {
    const handleUserTyping = () => {
      setOtherUserTyping(true);
      if (typingTimeout.current) {
        clearTimeout(typingTimeout.current);
      }
      typingTimeout.current = setTimeout(() => {
        setOtherUserTyping(false);
      }, 2000);
    };

    socket.on("usertyping", (data: any) => {
      console.log("usertyping event received", data.username);
      setUserTyping(data.username);
      handleUserTyping();
    });

    return () => {
      socket.off("usertyping", handleUserTyping);
    };
  }, [handleTyping]);

  return (
    <div className="chat-panel">
      {selectedUser ? (
        <>
          <div className="chat-header">
            <div className="chat-header-left">
              <Avatar src={selectedUser?.photoURL} />
              <div>
                <h4>{selectedUser.username}</h4>
                <span className="chat-status">Active</span>
              </div>
            </div>

            <div className="chat-header-right">
              <CallIcon />
              <DuoIcon />
              <PriorityHighOutlinedIcon />
            </div>
          </div>

          <div
            className="chat-messages"
            ref={chatContainerRef}
            // onScroll={() => {
            //   if (chatContainerRef.current?.scrollTop === 0) {
            //     loadMoreMessages();
            //   }
            // }}
          >
            {loadingMore && <div className="loading-msg">Loading...</div>}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`message-row ${m.senderId === me ? "own" : ""}`}
              >
                <div key={m.createdAt} className="chat-message">
                  <span className="message-text">{m.message}</span>
                  <span className="message-time">{m.createdAt}</span>
                </div>
              </div>
            ))}

            <div key={messages.length} ref={messagesEndRef} />
          </div>

          {openEmoji && (
            <div className="emoji-wrapper">
              <EmojiPicker
                onEmojiClick={(e) => setMessageText((prev) => prev + e.emoji)}
              />
            </div>
          )}

          {otherUserTyping && (
            <div className="typing-indicator">{userTyping} is typing...</div>
          )}

          <div className="chat-input-container">
            <ImageOutlinedIcon />
            <PhotoCameraOutlinedIcon />

            <button onClick={() => setOpenEmoji(!openEmoji)}>
              <EmojiEmotionsOutlinedIcon />
            </button>

            <input
              className="chat-input"
              placeholder="Type a message..."
              value={messageText}
              onChange={(e) => {
                setMessageText(e.target.value);
                handleTyping();
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            />

            <button className="send-btn" onClick={handleSendMessage}>
              <SendIcon />
            </button>
          </div>
        </>
      ) : (
        <p className="no-chat">Select a user to start chat</p>
      )}
    </div>
  );
};

export default ChatPanel;
