import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterModule } from '@angular/router';
import { HowToMakeMoneyTradingRuComponent } from './how-to-make-money-trading.component';

@NgModule({
  declarations: [HowToMakeMoneyTradingRuComponent],
  imports: [
    CommonModule,
    MatExpansionModule,
    RouterModule.forChild([{ path: '', component: HowToMakeMoneyTradingRuComponent }]),
  ],
})
export class HowToMakeMoneyTradingRuModule {}
