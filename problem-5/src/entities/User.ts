import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IsEmail, IsNotEmpty, Length, IsOptional } from 'class-validator';
import { UserStatus } from '../constants/user';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  @IsNotEmpty()
  @Length(2, 100)
  firstName!: string;

  @Column({ type: 'varchar', length: 100 })
  @IsNotEmpty()
  @Length(2, 100)
  lastName!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @Column({ type: 'varchar', length: 255, select: false })
  @IsNotEmpty()
  password!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  @IsOptional()
  @Length(10, 20)
  phone!: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  address!: string;

  @Column({ type: 'int', default: UserStatus.ACTIVE, enum: UserStatus })
  status!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
