import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MESSAGES } from 'src/config/message';
import {
  createPaginatedResponse,
  createSuccessResponse,
} from 'src/utils/response';
import { UserService } from './user.service';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  async create(req: Request, res: Response): Promise<Response> {
    const user = await this.userService.createUser(req.body);
    return res
      .status(StatusCodes.CREATED)
      .json(createSuccessResponse(user, MESSAGES.USER_CREATED_SUCCESS));
  }

  async getAll(req: Request, res: Response): Promise<Response> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const status = req.query.status
      ? parseInt(req.query.status as string)
      : undefined;

    const result = await this.userService.getAllUsers({
      page,
      limit,
      search,
      status,
    });

    return res
      .status(StatusCodes.OK)
      .json(createPaginatedResponse(result.data, page, limit, result.total));
  }

  async getById(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;
    const user = await this.userService.getUserById(id);

    return res
      .status(StatusCodes.OK)
      .json(createSuccessResponse(user, MESSAGES.USER_FETCHED_SUCCESS));
  }

  async update(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;
    const user = await this.userService.updateUser(id, req.body);

    return res
      .status(StatusCodes.OK)
      .json(createSuccessResponse(user, MESSAGES.USER_UPDATED_SUCCESS));
  }

  async delete(req: Request, res: Response): Promise<Response> {
    const { id } = req.params;
    await this.userService.deleteUser(id);

    return res
      .status(StatusCodes.OK)
      .json(createSuccessResponse(null, MESSAGES.USER_DELETED_SUCCESS));
  }
}
