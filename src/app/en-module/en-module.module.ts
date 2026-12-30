import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { resolveArticleMetadata, articleMetadataChanged } from '../servises/article-route-metadata';
import { resolveBookPageMetadata, resolveLegalPageMetadata, pageMetadataChanged } from '../servises/page-route-metadata';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadChildren: () =>
      import('./en-home/en-home.module').then(
        (m) => m.EnHomeModule,
      ),
  },
  {
    path: 'disclaimer',
    resolve: { pageMetadata: resolveLegalPageMetadata },
    pathMatch: 'full',
    loadChildren: () =>
      import('./en-home/doc/disclaimeren/disclaimeren.module').then(
        (m) => m.EnDisclaimerModule,
      ),
  },
  {
    path: 'privacy-policy',
    resolve: { pageMetadata: resolveLegalPageMetadata },
    pathMatch: 'full',
    loadChildren: () =>
      import('./en-home/doc/privacy-policy-uk/privacy-policy-uk.module').then(
        (m) => m.EnPrivacyPolicyModule,
      ),
  },
  {
    path: 'studying',
    loadChildren: () =>
      import('./en-home/en-studying/en-studying.module').then(
        (m) => m.EnStudyingModule
      ),
  },
  {
    path: 'books',
    resolve: { pageMetadata: resolveBookPageMetadata },
    runGuardsAndResolvers: pageMetadataChanged,
    loadChildren: () =>
      import('./en-home/en-book/en-book.module').then((m) => m.EnBookModule),
  },
  {
    path: 'freestudying',
    resolve: { articleMetadata: resolveArticleMetadata },
    runGuardsAndResolvers: articleMetadataChanged,
    loadChildren: () =>
      import('./en-home/eu-blog/eu-blog.module').then((m) => m.EuBlogModule),
  },
  {
    path: 'main',
    loadChildren: () =>
      import('./en-home/en-crypto/en-crypto.module').then((m) => m.EnCryptoModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class EnModuleModule {}
