import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogOnehundredSevenComponent } from './home-ru-blog-onehundred-seven/home-ru-blog-onehundred-seven.component';




import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogOnehundredSevenComponent }];

@NgModule({
  declarations: [HomeRuBlogOnehundredSevenComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class OnehundredSevenRuBlogModule { }
