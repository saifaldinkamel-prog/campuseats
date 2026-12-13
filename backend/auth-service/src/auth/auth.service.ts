import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { DatabaseService } from '../database.js';
import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { MongoServerError } from 'mongodb';

type User = { id: number; name: string; email: string; passwordHash: string; createdAt: Date };

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService, private readonly jwt: JwtService) {}

  private result({ id, name, email }: User) {
    return { token: this.jwt.sign({ sub: id, name }), user: { id, name, email } };
  }

  async register(body: RegisterDto) {
    const user = {
      id: await this.db.nextId('users'), name: body.name, email: body.email,
      passwordHash: await hash(body.password, 10), createdAt: new Date(),
    };
    try {
      await this.db.collection<User>('users').insertOne(user);
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
    return this.result(user);
  }

  async login(body: LoginDto) {
    const user = await this.db.collection<User>('users').findOne({ email: body.email });
    if (!user || !await compare(body.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.result(user);
  }

  async me(id: number) {
    const user = await this.db.collection<User>('users').findOne({ id });
    if (!user) throw new UnauthorizedException();
    return { id: user.id, name: user.name, email: user.email };
  }
}
