import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { resolveArticleMetadata, articleMetadataChanged } from '../servises/article-route-metadata';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadChildren: () =>
      import('./uk-home/uk-home.module').then(
        (m) => m.UkHomeModule,
      ),
  },
  {
    path: 'disclaimer',
    pathMatch: 'full',
    loadChildren: () =>
      import('./uk-home/doc/disclaimerua/disclaimerua.module').then(
        (m) => m.UkDisclaimerModule,
      ),
  },
  {
    path: 'privacy-policy',
    pathMatch: 'full',
    loadChildren: () =>
      import('./uk-home/doc/privacy-policy-ua/privacy-policy-ua.module').then(
        (m) => m.UkPrivacyPolicyModule,
      ),
  },
  {
    path: 'studying',
    loadChildren: () =>
      import('./uk-home/uk-studying/uk-studying.module').then(
        (m) => m.UkStudyingModule
      ),
  },
  {
    path: 'freestudying',
    resolve: { articleMetadata: resolveArticleMetadata },
    runGuardsAndResolvers: articleMetadataChanged,
    loadChildren: () =>
      import('./uk-home/ukblog/ukblog.module').then((m) => m.UkblogModule),
  },
  {
    path: 'books',
    loadChildren: () =>
      import('./uk-home/uk-book/uk-book.module').then((m) => m.UkBookModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class UkModuleModule {}
