import { Injectable, NestMiddleware } from '@nestjs/common';
import * as jwt from 'jsonwebtoken'

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {

  console.log('AuthMiddleware running for:', req.method, req.originalUrl)
if (req.originalUrl.includes('/user/uploads')) {
  console.log('Skipping token check for upload route');
  return next();
}

  
    const authHeader=req.headers['authorization']
    if(!authHeader){
      return res.status(401).json({
        statusCode:401,
        message:'Authorization header missing',
        data:null
      })
    }
    const token=authHeader.split(' ')[1]
    if(!token){
      return res.status(401).json({
        statusCode:401,
        message:'Token missing',
        data:null
      })
    }
    try{
      const decoded =jwt.verify(
        token,
        process.env.JWT_SECRET_KEY||'default secret',
      )
      req.user=decoded
      next()
    }catch(err:any){
      if(err.name==='TokenExpiredError'){
        return res.status(401).json({
          statusCode:401,
          message:'Token expired',
          data:null,
        })
      }
      return res.status(401).json({
        statusCode:401,
        message:'Invalid token',
        data:null,
      })
    }
  }
}
