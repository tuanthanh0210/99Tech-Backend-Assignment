import { UserController } from '../modules/user/user.controller';
import { validationMiddleware } from '../utils/validation';
import { CreateUserDto, UpdateUserDto } from '../modules/user/dto/uset.dto';
import { asyncHandler } from '../utils/asyncHandler';
import { configureRoutes, RouteConfig } from '../utils/routeConfig';

const userController = new UserController();

const userRoutes: RouteConfig[] = [
  {
    method: 'post',
    path: '/',
    middlewares: [validationMiddleware(CreateUserDto)],
    handler: asyncHandler(userController.create.bind(userController)),
  },
  {
    method: 'get',
    path: '/',
    handler: asyncHandler(userController.getAll.bind(userController)),
  },
  {
    method: 'get',
    path: '/:id',
    handler: asyncHandler(userController.getById.bind(userController)),
  },
  {
    method: 'put',
    path: '/:id',
    middlewares: [validationMiddleware(UpdateUserDto)],
    handler: asyncHandler(userController.update.bind(userController)),
  },
  {
    method: 'delete',
    path: '/:id',
    handler: asyncHandler(userController.delete.bind(userController)),
  },
];

export default configureRoutes(userRoutes);
