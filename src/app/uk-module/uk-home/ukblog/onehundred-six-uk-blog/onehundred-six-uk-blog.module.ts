import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogOnehundredSixComponent } from './home-uk-blog-onehundred-six/home-uk-blog-onehundred-six.component';




import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogOnehundredSixComponent }];

@NgModule({
  declarations: [HomeUkBlogOnehundredSixComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class OnehundredSixUkBlogModule { }
