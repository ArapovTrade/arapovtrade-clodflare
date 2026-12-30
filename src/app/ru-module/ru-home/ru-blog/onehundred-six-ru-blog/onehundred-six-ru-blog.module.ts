import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogOnehundredSixComponent } from './home-ru-blog-onehundred-six/home-ru-blog-onehundred-six.component';

import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogOnehundredSixComponent }];

@NgModule({
  declarations: [HomeRuBlogOnehundredSixComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class OnehundredSixRuBlogModule { }
