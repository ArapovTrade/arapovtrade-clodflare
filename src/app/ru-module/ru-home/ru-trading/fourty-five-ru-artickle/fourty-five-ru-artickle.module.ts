import { MarketPracticeComponent } from '../../../../course-market-practice/market-practice.component';
import { MicroPracticeComponent } from '../../../../course-micro-practice/micro-practice.component';
import { ChartReadingTrainerComponent } from '../../../../chart-reading-trainer/chart-reading-trainer.component';
import { NgModule } from '@angular/core';
import { ChartExerciseComponent } from '../../../../course/chart-exercise.component';
import { CommonModule } from '@angular/common';
import { HomeRuFourtyFiveComponent } from './home-ru-fourty-five/home-ru-fourty-five.component';

import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [{ path: '', component: HomeRuFourtyFiveComponent }];

@NgModule({
  declarations: [HomeRuFourtyFiveComponent],
  imports: [MarketPracticeComponent, MicroPracticeComponent, ChartReadingTrainerComponent, ChartExerciseComponent, CommonModule,MatExpansionModule, RouterModule.forChild(routes)],
})
export class FourtyFiveRuArtickleModule {}
