import { MESSAGES } from 'src/config/message';
import { User } from 'src/entities';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from 'src/utils/errors';
import { hashPassword, SafeUser, sanitizeUser } from 'src/utils/hash';
import { validateEntity } from 'src/utils/validation';
import { CreateUserDto, UpdateUserDto } from './dto/uset.dto';
import { PaginatedResult, UserSearchOptions } from './user.interface';
import { UserRepository } from './user.repository';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async createUser(userData: CreateUserDto): Promise<SafeUser> {
    const hashed = await hashPassword(userData.password);
    const draft = this.userRepository.createEntity({ ...userData, password: hashed });

    const validationResult = await validateEntity(draft);
    if (!validationResult.isValid) {
      throw new ValidationError(validationResult.errors);
    }

    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictError(MESSAGES.USER_ALREADY_EXISTS);
    }

    const saved = await this.userRepository.create({ ...userData, password: hashed });
    return sanitizeUser(saved);
  }

  async getAllUsers(options: UserSearchOptions): Promise<PaginatedResult<User>> {
    return await this.userRepository.findAll(options);
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundError(MESSAGES.USER_NOT_FOUND);
    }

    return user;
  }

  async updateUser(id: string, updateData: UpdateUserDto): Promise<SafeUser> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundError(MESSAGES.USER_NOT_FOUND);
    }

    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.userRepository.findByEmail(updateData.email);
      if (existingUser && existingUser.id !== id) {
        throw new ConflictError(MESSAGES.USER_ALREADY_EXISTS);
      }
    }

    if (updateData.password) {
      updateData = { ...updateData, password: await hashPassword(updateData.password) };
    }

    Object.assign(user, updateData);

    const validationResult = await validateEntity(user);
    if (!validationResult.isValid) {
      throw new ValidationError(validationResult.errors);
    }

    const saved = await this.userRepository.update(user);
    return sanitizeUser(saved);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundError(MESSAGES.USER_NOT_FOUND);
    }

    await this.userRepository.delete(user);
  }
}
