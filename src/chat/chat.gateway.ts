import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers: Map<string, Socket> = new Map();

  constructor(private readonly chatService: ChatService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        client.disconnect();
        return;
      }

      // Aquí deberías validar el token y obtener el usuario
      const userId = client.handshake.auth.userId;
      this.connectedUsers.set(userId, client);
      
      // Unirse a una sala personal
      client.join(`user_${userId}`);
      
      console.log(`User connected to chat: ${userId}`);
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    this.connectedUsers.delete(userId);
    console.log(`User disconnected from chat: ${userId}`);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() createMessageDto: CreateMessageDto,
  ) {
    try {
      const senderId = client.handshake.auth.userId;
      const message = await this.chatService.createMessage(senderId, createMessageDto);

      // Enviar mensaje al destinatario si está conectado
      const receiverSocket = this.connectedUsers.get(createMessageDto.receiverId);
      if (receiverSocket) {
        receiverSocket.emit('newMessage', message);
      }

      // Enviar confirmación al remitente
      client.emit('messageSent', message);
    } catch (error) {
      console.error('Error sending message:', error);
      client.emit('error', { message: 'Error sending message' });
    }
  }

  @SubscribeMessage('getConversation')
  async handleGetConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string },
  ) {
    try {
      const currentUserId = client.handshake.auth.userId;
      const messages = await this.chatService.getConversation(currentUserId, data.userId);
      client.emit('conversation', messages);
    } catch (error) {
      console.error('Error getting conversation:', error);
      client.emit('error', { message: 'Error getting conversation' });
    }
  }

  @SubscribeMessage('markAsRead')
  async handleMarkAsRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { senderId: string },
  ) {
    try {
      const receiverId = client.handshake.auth.userId;
      await this.chatService.markMessagesAsRead(data.senderId, receiverId);
      
      // Notificar al remitente que sus mensajes fueron leídos
      const senderSocket = this.connectedUsers.get(data.senderId);
      if (senderSocket) {
        senderSocket.emit('messagesRead', { receiverId });
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
      client.emit('error', { message: 'Error marking messages as read' });
    }
  }
} 