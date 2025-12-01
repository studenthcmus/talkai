import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async createUser(email: string, password: string, name: string): Promise<UserDocument> {
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new this.userModel({
      email,
      password: hashedPassword,
      name,
      threads: [],
    });

    return user.save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email });
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id);
  }

  async validatePassword(user: UserDocument, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async linkThreadToUser(userId: string, threadId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(
      userId,
      {
        $push: {
          threads: {
            threadId,
            createdAt: new Date(),
          },
        },
      },
    );
  }

  async getUserThreads(userId: string): Promise<any[]> {
    const user = await this.userModel.findById(userId);
    return user?.threads || [];
  }

  async getAllUsers(): Promise<any[]> {
    const users = await this.userModel.find().select('-password');
    return users.map(user => ({
      id: user._id,
      email: user.email,
      name: user.name,
      createdAt: (user as any).createdAt,
      threadsCount: user.threads?.length || 0,
    }));
  }
}
