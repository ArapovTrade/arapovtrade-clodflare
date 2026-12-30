import { FaqExplorerComponent } from '../../../../faq-explorer/faq-explorer.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogSixtyOneComponent } from './home-en-blog-sixty-one/home-en-blog-sixty-one.component';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogSixtyOneComponent }];

@NgModule({
  declarations: [HomeEnBlogSixtyOneComponent],
   imports: [FaqExplorerComponent, CommonModule, RouterModule.forChild(routes)],
})
export class SixtyOneEnBlogModule {}
