import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  constructor() {
    this.applyLanguage(this.currentLanguage());
   }
  currentLanguage = signal<'ar' | 'en'>(
    (localStorage.getItem('language') as 'ar' | 'en') || 'en'
  );
  setLanguage(lang: 'ar' | 'en'): void {
    this.currentLanguage.set(lang);
    localStorage.setItem('language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }
  getlanguage(): string {
    return this.currentLanguage();
  }

  private applyLanguage(lang: 'ar' | 'en') {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }
}
