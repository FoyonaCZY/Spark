import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export type CurrentUserPayload = {
  id: string;
  phone: string;
};

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext): CurrentUserPayload => {
    const req = context.switchToHttp().getRequest();
    return req.user as CurrentUserPayload;
  },
);
