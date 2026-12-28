export const researchBacktests={
 ru:[{mode:'bot',title:'Бэктест торговых ботов и сделок ИИ',description:'От сигналов индикаторов и решений ИИ до закрытия сделок на BTC.',count:'24 правила · 47 решений ИИ',icon:'arrows'},{mode:'averaging',title:'Бэктест усреднения и мартингейла',description:'Проверьте усреднение фиксированной суммой и увеличение позиции после убытка.',count:'2 модели · 365 свечей',icon:'sliders'}],
 uk:[{mode:'bot',title:'Бектест торгових ботів і угод ШІ',description:'Від сигналів індикаторів і рішень ШІ до закриття угод на BTC.',count:'24 правила · 47 рішень ШІ',icon:'arrows'},{mode:'averaging',title:'Бектест усереднення та мартингейлу',description:'Перевірте усереднення фіксованою сумою й збільшення позиції після збитку.',count:'2 моделі · 365 свічок',icon:'sliders'}],
 en:[{mode:'bot',title:'Backtest of trading bots and AI trades',description:'From indicator signals and AI decisions to closing trades on BTC.',count:'24 rules · 47 AI decisions',icon:'arrows'},{mode:'averaging',title:'Averaging and Martingale backtest',description:'Test fixed-amount averaging and increasing the next position after a loss.',count:'2 models · 365 candles',icon:'sliders'}]
} as const;
export const researchAi={
 ru:{title:'Трейдинг с ИИ',description:'Проверьте точность направления, выбранного ИИ, на исторических графиках BTC/USD.',count:'47 реальных решений ИИ' },
 uk:{title:'Трейдинг зі ШІ',description:'Перевірте точність напрямку, обраного ШІ, на історичних графіках BTC/USD.',count:'47 реальних рішень ШІ' },
 en:{title:'AI Trading',description:'Check the accuracy of AI-selected directions on historical BTC/USD charts.',count:'47 actual AI decisions' },
} as const;

export const researchLab={
 ru:{title:'Лаборатория сигналов индикаторов',description:'Историческая проверка отдельных и комбинированных сигналов на BTC/USD.',count:'15 индикаторов · 9 комбинаций'},
 uk:{title:'Лабораторія сигналів індикаторів',description:'Історична перевірка окремих і комбінованих сигналів на BTC/USD.',count:'15 індикаторів · 9 комбінацій'},
 en:{title:'Indicator signal lab',description:'Historical evaluation of individual and combined signals on BTC/USD.',count:'15 indicators · 9 combinations'},
} as const;
