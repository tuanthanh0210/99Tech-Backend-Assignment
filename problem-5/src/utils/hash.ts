import bcrypt from 'bcrypt';
import { env } from 'src/config/env';
import { User } from 'src/entities';

export type SafeUser = Omit<User, 'password'>;

export const hashPassword = (plain: string): Promise<string> =>
  bcrypt.hash(plain, env.BCRYPT_SALT_ROUNDS);

export const verifyPassword = (plain: string, hash: string): Promise<boolean> =>
  bcrypt.compare(plain, hash);

export const sanitizeUser = ({ password: _pw, ...safe }: User): SafeUser =>
  safe as SafeUser;
