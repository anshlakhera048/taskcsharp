import { HttpInterceptorFn } from '@angular/common/http';
import { retry } from 'rxjs';

const IDEMPOTENT_METHODS = ['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE'];

export const retryInterceptor: HttpInterceptorFn = (req, next) => {
  if (!IDEMPOTENT_METHODS.includes(req.method)) {
    return next(req);
  }

  return next(req).pipe(
    retry({ count: 2, delay: 1000 })
  );
};
