import { ChartReadingTrainerComponent } from '../../../../chart-reading-trainer/chart-reading-trainer.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeRuBlogFiftySixComponent } from './home-ru-blog-fifty-six/home-ru-blog-fifty-six.component';
import { RouterModule, Routes } from '@angular/router';
const routes: Routes = [{ path: '', component: HomeRuBlogFiftySixComponent }];

@NgModule({
  declarations: [HomeRuBlogFiftySixComponent],
 imports: [ChartReadingTrainerComponent, CommonModule, RouterModule.forChild(routes)],
})
export class FiftySixRuBlogModule {}
