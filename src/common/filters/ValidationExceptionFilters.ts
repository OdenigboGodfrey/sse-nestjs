import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse: any = exception.getResponse();

    // Extract validation errors
    const errors = exceptionResponse.message;

    let message = '';

    if (Array.isArray(errors)) {
      for (const error in errors) {
        const errSplitted = errors[error].toString().split('.');
        const err = errSplitted[errSplitted.length - 1];
        message += err + ', ';
      }
      message = message.slice(0, -2);
    } else {
      message = errors;
    }

    response.status(status).json({
      status: false,
      message, // e.g "name is required, phone is required"
      code: 400,
      data: null,
    });
  }
}
