import { ChartReadingTrainerComponent } from '../../../../chart-reading-trainer/chart-reading-trainer.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeUkBlogFiftySixComponent } from './home-uk-blog-fifty-six/home-uk-blog-fifty-six.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeUkBlogFiftySixComponent }];

@NgModule({
  declarations: [HomeUkBlogFiftySixComponent],
   imports: [ChartReadingTrainerComponent, CommonModule, RouterModule.forChild(routes)],
})
export class FiftySixUkBlogModule {}
