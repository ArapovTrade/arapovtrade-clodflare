import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogOnehundredSevenComponent } from './home-en-blog-onehundred-seven/home-en-blog-onehundred-seven.component';




import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogOnehundredSevenComponent }];

@NgModule({
  declarations: [HomeEnBlogOnehundredSevenComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class OnehundredSevenEnBlogModule { }
