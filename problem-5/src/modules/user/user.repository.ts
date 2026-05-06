import { AppDataSource } from 'src/data-source';
import { User } from 'src/entities';
import { FindManyOptions, Like, Repository } from 'typeorm';
import { PaginatedResult, UserSearchOptions } from './user.interface';

export class UserRepository {
  private repository: Repository<User>;

  constructor() {
    this.repository = AppDataSource.getRepository(User);
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.repository.create(userData);
    return await this.repository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findOne({ where: { email } });
  }

  async findAll(options: UserSearchOptions): Promise<PaginatedResult<User>> {
    const { page, limit, search, status } = options;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (search) {
      where.firstName = Like(`%${search}%`);
    }

    if (status !== undefined) {
      where.status = status;
    }

    const findOptions: FindManyOptions<User> = {
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    };

    const [data, total] = await this.repository.findAndCount(findOptions);

    return { data, total };
  }

  async update(user: User): Promise<User> {
    return await this.repository.save(user);
  }

  async delete(user: User): Promise<void> {
    await this.repository.remove(user);
  }

  createEntity(userData: Partial<User>): User {
    return this.repository.create(userData);
  }
}
