import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { User } from '../auth/entities/user.entity';
import { Message } from '../messages/entities/message.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

interface ConnectedClient {
  userid: string;
  socketId: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MessageGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
  ) {}

  @WebSocketServer() server: Server;
  private readonly connectedUsers: Map<string, string> = new Map();
  client: Socket;
  otp: string | null | undefined;

  handleConnection(client: Socket) {
    console.log('new user connected', client.id);
  }

  handleDisconnect(client: Socket) {
    const socketId = client.id;
    const userDisconnected = this.connectedUsers.get(socketId);
    console.log('user disconnected', userDisconnected);

    this.connectedUsers.delete(socketId);
    console.log('user disconnected', socketId);
  }

  @SubscribeMessage('onConnection')
  async handleonConnection(
    @MessageBody() userid: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (userid) {
      const user = await this.userRepository.findOne({
        where: { userid },
      });
      if (user) {
        user.isOnline = true;
        await this.userRepository.save(user);
      }
      this.connectedUsers.set(userid, client.id);
      console.log('Current connected users:', this.connectedUsers);
    } else {
      client.emit('connectionFailure', { message: 'Missing userId' });
    }
  }

  @SubscribeMessage('onDisconnection')
  async handleonDisconnection(
    @MessageBody() userid: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (userid) {
      const user = await this.userRepository.findOne({
        where: { userid },
      });
      if (user) {
        user.isOnline = false;
        await this.userRepository.save(user);
      }
      this.connectedUsers.delete(userid);
    } else {
      client.emit('disconnectionFailure', { message: 'Missing userId' });
    }
  }

  @SubscribeMessage('typing')
  async handleTyping(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const userTyping = await this.userRepository.findOne({
      where: { userid: data.userid },
    });
    const usename = userTyping?.username || 'Unknown User';
    const receiverClientId = this.connectedUsers.get(data.receiverId);
    if (receiverClientId) {
      this.server.to(receiverClientId).emit('usertyping', {
        username: usename,
      });
    }
    console.log('typing event received', data, client.id);
  }

  @SubscribeMessage('fetchMessages')
  async handleFetchMessages(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const fetchedMessages = await this.messageRepository.find({
      where: { roomId: data },
      order: { createdAt: 'ASC' },
    });
    client.emit('getMessages', fetchedMessages);
  }

  @SubscribeMessage('sendMessage')
  async handleAddNewMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    console.log('addNewMessage event received', data, client.id);
    const { chatId, text, senderId, recipientId } = data;

    const newMessage = await this.messageRepository.save({
      roomId: chatId,
      senderId,
      receiverId: recipientId,
      message: text,
    });
    await this.messageRepository.save(newMessage);
    this.server.emit('newMessage', newMessage);
  }
}
