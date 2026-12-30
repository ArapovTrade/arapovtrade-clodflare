import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { HowToMakeMoneyTradingEnComponent } from './how-to-make-money-trading.component';

@NgModule({
  declarations: [HowToMakeMoneyTradingEnComponent],
  imports: [
    CommonModule,

    RouterModule.forChild([{ path: '', component: HowToMakeMoneyTradingEnComponent }]),
  ],
})
export class HowToMakeMoneyTradingEnModule {}
