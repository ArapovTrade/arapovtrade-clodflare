import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PageNotFoundComponent } from './page-not-found/page-not-found.component';

const routes: Routes = [
 
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./mainpage/mainpage.component').then(m => m.MainpageComponent),
  },
  {
    path: 'uk',
    loadChildren: () =>
      import('./uk-module/uk-module.module').then((m) => m.UkModuleModule),
  },
  {
    path: 'ru',
    loadChildren: () =>
      import('./ru-module/ru-module.module').then((m) => m.RuModuleModule),
  },
  {
    path: 'en',
    loadChildren: () =>
      import('./en-module/en-module.module').then((m) => m.EnModuleModule),
  },

  { path: '**', component: PageNotFoundComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
