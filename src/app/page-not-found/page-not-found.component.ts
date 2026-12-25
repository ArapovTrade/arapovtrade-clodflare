import { Router } from '@angular/router';
import { Component } from '@angular/core';

@Component({
    selector: 'app-page-not-found',
    templateUrl: './page-not-found.component.html',
    styleUrl: './page-not-found.component.scss',
    standalone: false
})
export class PageNotFoundComponent {
  constructor(private readonly router: Router) {}

  get homePath(): string {
    const language = this.router.url.split(/[?#]/, 1)[0].split('/')[1];
    return language === 'ru' || language === 'en' ? '/' + language + '/main' : '/';
  }
}
