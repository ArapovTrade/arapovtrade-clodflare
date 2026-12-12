import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

// SVG y coordinates increase downwards. Each candle opens at the previous close.
const history = [
  // Close, upper wick, lower wick.
  [117, 8, 6], [104, 9, 8], [110, 6, 8], [95, 8, 12], [83, 10, 6],
  [91, 10, 9], [110, 8, 4], [122, 5, 9], [117, 7, 6], [108, 6, 11],
  [95, 10, 5], [84, 8, 6], [80, 9, 7], [93, 7, 8], [106, 6, 6],
  [101, 8, 5], [92, 6, 9], [86, 7, 6], [74, 6, 9],
] as const;

@Component({
  selector: 'app-candle-chart',
  standalone: true,
  templateUrl: './candle-chart.component.html',
  styleUrl: './candle-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandleChartComponent {
  @Input() level = '';
  @Input() revealed = false;

  readonly candles = history.map(([close, upper, lower], index) => {
    const open = index === 0 ? 128 : history[index - 1][0];
    const x = 18 + index * 20;
    const top = Math.min(open, close);
    const bottom = Math.max(open, close);
    return {
      x,
      top,
      height: bottom - top,
      wick: `M${x} ${top - upper}V${bottom + lower}`,
      rising: close < open,
    };
  });
}
