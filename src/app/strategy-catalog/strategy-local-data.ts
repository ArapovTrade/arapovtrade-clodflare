/** Route-scoped generated data is projected to a single locale. Every
 * localizable field retains that locale's key so the template stays intact. */
export interface StrategyLocalData {
 language:'ru'|'uk'|'en';
 COPY:typeof import('./strategy-catalog.copy').COPY;
 EXIT_COPY:typeof import('./strategy-catalog.copy').EXIT_COPY;
 DESCRIPTIONS:typeof import('./strategy-catalog.copy').DESCRIPTIONS;
 FULL_SELL:typeof import('./strategy-catalog.copy').FULL_SELL;
 SECTION_ICONS:typeof import('./strategy-catalog.copy').SECTION_ICONS;
 STRATEGIES:typeof import('./strategy-catalog-runtime.data').STRATEGIES;
 THEORY:typeof import('./strategy-theory.data').THEORY;
 THEORY_LABELS:typeof import('./strategy-theory.data').THEORY_LABELS;
 OTHER_THEORY:typeof import('./strategy-theory.data').OTHER_THEORY;
 PRACTICE:typeof import('./strategy-theory.data').PRACTICE;
 QUIZ_LABELS:typeof import('./strategy-theory.data').QUIZ_LABELS;
 PATTERNS:typeof import('./strategy-patterns.data').PATTERNS;
 PATTERN_LABELS:typeof import('./strategy-patterns.data').PATTERN_LABELS;
 CANDLESTICKS:typeof import('./strategy-candlestick.data').CANDLESTICKS;
 CANDLE_LABELS:typeof import('./strategy-candlestick.data').CANDLE_LABELS;
 FIBONACCI:typeof import('./strategy-fibonacci.data').FIBONACCI;
 FIB_LABELS:typeof import('./strategy-fibonacci.data').FIB_LABELS;
}
