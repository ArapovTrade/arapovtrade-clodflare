import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { resolveArticleMetadata, articleMetadataChanged } from '../servises/article-route-metadata';
import { resolveBookPageMetadata, resolveLegalPageMetadata, pageMetadataChanged } from '../servises/page-route-metadata';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadChildren: () =>
      import('./ru-home/ru-home.module').then(
        (m) => m.RuHomeModule,
      ),
  },
  {
    path: 'disclaimer',
    resolve: { pageMetadata: resolveLegalPageMetadata },
    pathMatch: 'full',
    loadChildren: () =>
      import('./ru-home/doc/disclaimer/disclaimer.module').then(
        (m) => m.RuDisclaimerModule,
      ),
  },
  {
    path: 'privacy-policy',
    resolve: { pageMetadata: resolveLegalPageMetadata },
    pathMatch: 'full',
    loadChildren: () =>
      import('./ru-home/doc/privacy-policy-ru/privacy-policy-ru.module').then(
        (m) => m.RuPrivacyPolicyModule,
      ),
  },
  {
    path: 'studying',
    loadChildren: () =>
      import('./ru-home/ru-studying/ru-studying.module').then(
        (m) => m.RuStudyingModule,
      ),
  },
  {
    path: 'freestudying',
    resolve: { articleMetadata: resolveArticleMetadata },
    runGuardsAndResolvers: articleMetadataChanged,
    loadChildren: () =>
      import('./ru-home/ru-blog/ru-blog.module').then((m) => m.RuBlogModule),
  },
  {
    path: 'main',
    loadChildren: () =>
      import('./ru-home/ru-crypto/ru-crypto.module').then(
        (m) => m.RuCryptoModule,
      ),
  },
  {
    path: 'books',
    resolve: { pageMetadata: resolveBookPageMetadata },
    runGuardsAndResolvers: pageMetadataChanged,
    loadChildren: () =>
      import('./ru-home/ru-book/ru-book.module').then((m) => m.RuBookModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class RuModuleModule {}
