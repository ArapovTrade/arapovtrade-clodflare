import { MicroPracticeComponent } from '../../../../course-micro-practice/micro-practice.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeEuBlogFourtyComponent } from './home-eu-blog-fourty/home-eu-blog-fourty.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { Routes, RouterModule } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeEuBlogFourtyComponent }];

@NgModule({
  declarations: [HomeEuBlogFourtyComponent],
   imports: [MicroPracticeComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FourtyEuBlogModule {}
