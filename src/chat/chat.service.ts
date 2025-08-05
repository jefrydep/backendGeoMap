import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    private usersService: UsersService,
  ) {}

  async createMessage(senderId: string, createMessageDto: CreateMessageDto): Promise<Message> {
    const message = this.messageRepository.create({
      senderId,
      receiverId: createMessageDto.receiverId,
      content: createMessageDto.content,
    });
    return this.messageRepository.save(message);
  }

  async getConversation(userId1: string, userId2: string): Promise<Message[]> {
    return this.messageRepository.find({
      where: [
        { senderId: userId1, receiverId: userId2 },
        { senderId: userId2, receiverId: userId1 },
      ],
      order: { createdAt: 'ASC' },
      relations: ['sender', 'receiver'],
    });
  }

  async markMessagesAsRead(senderId: string, receiverId: string): Promise<void> {
    await this.messageRepository.update(
      { senderId, receiverId, isRead: false },
      { isRead: true },
    );
  }

  async getUnreadMessagesCount(userId: string): Promise<number> {
    return this.messageRepository.count({
      where: { receiverId: userId, isRead: false },
    });
  }
} 