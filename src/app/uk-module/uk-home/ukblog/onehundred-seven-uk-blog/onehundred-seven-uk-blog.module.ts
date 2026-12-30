import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogOnehundredSevenComponent } from './home-uk-blog-onehundred-seven/home-uk-blog-onehundred-seven.component';




import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogOnehundredSevenComponent }];

@NgModule({
  declarations: [HomeUkBlogOnehundredSevenComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class OnehundredSevenUkBlogModule { }
