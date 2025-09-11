import { CanActivate, ExecutionContext, Injectable,HttpStatus } from '@nestjs/common';
import { Observable } from 'rxjs';
import type { Response } from 'express'
import * as jwt from 'jsonwebtoken'
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const ctx=context.switchToHttp()
    const request=ctx.getRequest<Request>()
    const response=ctx.getResponse<Response>()

    const authHeader=request.headers['authorization']
    if(!authHeader || !authHeader.startsWith('Bearer ')){
      response.status(HttpStatus.UNAUTHORIZED).json({
         statusCode:HttpStatus.UNAUTHORIZED,
         message:"No Token Provided"
      })
      return false
    }
    const token=authHeader.split(' ')[1]
    try{
      const decoded=jwt.verify(token,process.env.JWT_SECRET_KEY || 'default secret')
      request['user']=decoded
      return true
    }catch(error){
      response.status(HttpStatus.UNAUTHORIZED).json({
        statusCode:HttpStatus.UNAUTHORIZED,
        message:"Invalid or Expired Token"
      })
    return false;
    }
  }
}
