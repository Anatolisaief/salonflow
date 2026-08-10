import {HttpInterceptorFn} from '@angular/common/http';

export const credentialsInterceptor:HttpInterceptorFn=(req,next)=>{
  const peticion=req.clone({
    withCredentials:true
  });

  return next(peticion);
};