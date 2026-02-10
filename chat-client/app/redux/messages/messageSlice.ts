import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";

export type Message = {
  id: number;
  roomId: string;
  senderId: string;
  receiverId: string;
  message: string;
  createdAt?: string;
};

export type MessageState = {
  messages: Message[];
  total: number;
  page: number;
  limit: number;
  //   currentUser: User | null;
  loading: boolean;
  error: string | null;
};

const initialState: MessageState = {
  messages: [],
  total: 0,
  page: 1,
  limit: 5,
  //   currentUser: null,
  loading: false,
  error: null,
};

const messageSlice = createSlice({
  name: "message",
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.messages = [];
    },

    setMessages: (state, action: PayloadAction<Message[]>) => {
      state.messages = action.payload;
    },

    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder;

    //   .addCase(registerUser.pending, (state) => {
    //     console.log("register pending");
    //     state.loading = true;
    //     state.error = null;
    //   })
    //   .addCase(registerUser.fulfilled, (state, action) => {
    //     console.log("register fulfilled", action.payload);
    //     state.loading = false;
    //     state.currentUser = action.payload;
    //     console.log("currentUser after creatinguser", state.currentUser);
    //   })
    //   .addCase(registerUser.rejected, (state, action) => {
    //     console.log("register rejected");
    //     console.log("register error", state.error);
    //     state.loading = false;
    //     state.error = action.payload as string;
    //     state.currentUser = null;
    //   });
  },
});

export const { clearMessages, setMessages, addMessage } = messageSlice.actions;
export default messageSlice.reducer;
