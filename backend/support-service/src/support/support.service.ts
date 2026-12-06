import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';

type Ticket = { id: number; userId: number; orderId?: number; subject: string; status: string; createdAt: string };
type Message = { id: number; ticketId: number; from: string; text: string; time: string };
type Faq = { id: number; question: string; answer: string };

const WAIT_LIMIT_MS = 25000;
const CHECK_EVERY_MS = 1000;

@Injectable()
export class SupportService {
  constructor(private readonly db: DatabaseService) {}

  async getFaq() {
    return this.db.collection<Faq>('faq').find({}, { projection: { _id: 0 } }).sort({ id: 1 }).toArray();
  }

  async getTickets(userId: number) {
    return this.db.collection<Ticket>('tickets').find({ userId }, { projection: { _id: 0 } })
      .sort({ id: -1 }).toArray();
  }

  async getTicket(id: number) {
    const ticket = await this.db.collection<Ticket>('tickets').findOne({ id }, { projection: { _id: 0 } });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return { ...ticket, messages: await this.findMessages(id, 0) };
  }

  async createTicket(userId: number, dto: CreateTicketDto) {
    if (!Number.isInteger(userId) || userId < 1) throw new BadRequestException('Missing x-user-id header');
    const ticket: Ticket = {
      id: await this.db.nextId('tickets'),
      userId, subject: dto.subject, status: 'open', createdAt: new Date().toISOString(),
    };
    if (dto.orderId) ticket.orderId = dto.orderId;
    await this.db.collection<Ticket>('tickets').insertOne(ticket);
    return this.getTicket(ticket.id);
  }

  async addMessage(ticketId: number, dto: CreateMessageDto) {
    await this.getTicket(ticketId);
    const message: Message = {
      id: await this.db.nextId('messages'),
      ticketId, from: dto.from, text: dto.text, time: new Date().toISOString(),
    };
    await this.db.collection<Message>('messages').insertOne(message);
    return this.db.collection<Message>('messages').findOne({ id: message.id }, { projection: { _id: 0 } });
  }

  async waitForMessages(ticketId: number, after: number) {
    await this.getTicket(ticketId);
    const end = Date.now() + WAIT_LIMIT_MS;
    while (Date.now() < end) {
      const messages = await this.findMessages(ticketId, after);
      if (messages.length > 0) return messages;
      await new Promise(resolve => setTimeout(resolve, CHECK_EVERY_MS));
    }
    return [];
  }

  private async findMessages(ticketId: number, after: number) {
    return this.db.collection<Message>('messages')
      .find({ ticketId, id: { $gt: after } }, { projection: { _id: 0 } })
      .sort({ id: 1 }).toArray();
  }
}
