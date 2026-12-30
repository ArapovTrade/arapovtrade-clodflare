import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { HowToMakeMoneyTradingRuComponent } from './how-to-make-money-trading.component';

@NgModule({
  declarations: [HowToMakeMoneyTradingRuComponent],
  imports: [
    CommonModule,

    RouterModule.forChild([{ path: '', component: HowToMakeMoneyTradingRuComponent }]),
  ],
})
export class HowToMakeMoneyTradingRuModule {}
