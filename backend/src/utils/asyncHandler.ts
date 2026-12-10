import type { NextFunction, Request, Response, RequestHandler } from 'express';

/** Lets route handlers be async without try/catch: rejections go to the error handler. */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
