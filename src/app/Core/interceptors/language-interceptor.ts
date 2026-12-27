import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LanguageService } from '../services/language.service';

export const languageInterceptor: HttpInterceptorFn = (req, next) => {
  const languageService = inject(LanguageService);
    const language = languageService.getlanguage();
    const modifiedRequest = req.clone({
      setHeaders:{
        'Accept-Language':language      
      }
    });
  return next(modifiedRequest);
};
