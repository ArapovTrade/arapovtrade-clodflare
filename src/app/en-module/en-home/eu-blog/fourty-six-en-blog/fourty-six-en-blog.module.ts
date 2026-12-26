import { SmaPracticeComponent } from '../../../../course-sma-practice/sma-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogFourtySixComponent } from './home-en-blog-fourty-six/home-en-blog-fourty-six.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogFourtySixComponent }];

@NgModule({
  declarations: [HomeEnBlogFourtySixComponent],
   imports: [SmaPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FourtySixEnBlogModule {}
