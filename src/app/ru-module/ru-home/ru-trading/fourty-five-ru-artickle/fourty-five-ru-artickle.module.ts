import { NgModule } from '@angular/core';
import { HomeRuFourtyFiveComponent } from './home-ru-fourty-five/home-ru-fourty-five.component';

import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [{ path: '', component: HomeRuFourtyFiveComponent }];

@NgModule({
  imports: [HomeRuFourtyFiveComponent, RouterModule.forChild(routes)],
})
export class FourtyFiveRuArtickleModule {}
