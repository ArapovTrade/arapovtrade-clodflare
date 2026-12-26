import { MarketPracticeComponent } from '../../../../course-market-practice/market-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEnBlogTwentySevenComponent } from './home-en-blog-twenty-seven/home-en-blog-twenty-seven.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [
  { path: '', component: HomeEnBlogTwentySevenComponent },
];

@NgModule({
  declarations: [HomeEnBlogTwentySevenComponent],
    imports: [MarketPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class TwentySevenEnBlogModule {}
