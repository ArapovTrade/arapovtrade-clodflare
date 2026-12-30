import { EntryPracticeComponent } from '../../../../course-entry-practice/entry-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogSeventyTwoComponent } from './home-en-blog-seventy-two/home-en-blog-seventy-two.component';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEnBlogSeventyTwoComponent }];

@NgModule({
  declarations: [HomeEnBlogSeventyTwoComponent],
  imports: [EntryPracticeComponent, CommonModule, RouterModule.forChild(routes)],
})
export class SeventyTwoEnBlogModule {}
