import { tradingViewRecordSlug, tradingViewRecordImage, tradingViewRecordMetadata as record } from './tradingview-record-metadata';
import { Injectable } from '@angular/core';
import { libraryGroups } from './library-groups';

export interface artickle {
  titleUkr: string;
  titleRus: string;
  titleEn: string;
  descrUkr: string;
  descrRus: string;
  descrEn: string;
  realTitleRus: string;
  realTitleUkr: string;
  realTitleEn: string;
  linkUkr: string;
  imgUkr: string;
  imgUk?: string;
  imgEn?: string;
  cardImage?: string;
  groupsUkr: string[];
  groupsRus: string[];
  groupsEng: string[];
  id: number;
}

@Injectable({
  providedIn: 'root',
})
export class ArticlesService {
  groups = libraryGroups.map(group => group.uk);
  groupsRus = libraryGroups.map(group => group.ru);
  groupsEng = libraryGroups.map(group => group.en);
  selectedGroups: string[] = [];

  getArticleByLink(link: string) {
    return (
      this.ukrArtickles.find((article) => article.linkUkr === link) || null
    );
  }
  ukrainiansArticles() {
    if (this.selectedGroups.length === 0) {
      return this.ukrArtickles;
    }
    return this.ukrArtickles.filter((article) =>
      article.groupsUkr.some((group) => this.selectedGroups.includes(group)),
    );
  }
  russianssArticles() {
    if (this.selectedGroups.length === 0) {
      return this.ukrArtickles;
    }
    return this.ukrArtickles.filter((article) =>
      article.groupsRus.some((group) => this.selectedGroups.includes(group)),
    );
  }

  englishArticles() {
    if (this.selectedGroups.length === 0) {
      return this.ukrArtickles;
    }
    return this.ukrArtickles.filter((article) =>
      article.groupsEng.some((group) => this.selectedGroups.includes(group)),
    );
  }
  getUkrainianGroups() {
    return this.groups;
  }
  getRussianGroups() {
    return this.groupsRus;
  }
  getEnglishGroups() {
    return this.groupsEng;
  }
  libraryCovers(language: 'ru' | 'uk' | 'en') {
    // Resolve each localized cover once, independently of the sidebar thumbnails.
    return Object.fromEntries(this.ukrArtickles.map(article => {
      let src = article.imgUkr;
      if (language === 'uk') src = article.imgUk ?? src;
      if (language === 'en') src = article.imgEn ?? src;
      if (language === 'ru' && article.linkUkr === 'imbalance-fvg') {
        src = '/assets/img/content/imbalanceandfvg-ru.png';
      }

      const filename = src.slice('/assets/img/content/'.length);
      const thumbnail = `/assets/img/covers/544/${filename}.webp 544w`;
      // A card may have its own photo while search and the article keep the original.
      const cardFile = article.cardImage ?? `${filename}.webp`;
      const large = `/assets/img/covers/896/${cardFile}`;
      const srcset = `/assets/img/covers/544/${cardFile} 544w, ${large} 896w`;
      if (article.cardImage) src = large;
      return [article.linkUkr, { src, thumbnail, srcset }];
    }));
  }

  getRandomUkArticles() {
    const thumbnails: Record<string, string> = {
      'trading-faq': 'trading-faq.webp',
      'library-knowledge-map': 'library-learning-routes-v1.webp',
      'trading-strategies': 'trading-strategies.webp',
      'trading-practice': 'trading-practice.webp',
    };
    // Only sidebar cards use these copies.
    return this.ukrArtickles
      .filter(article => Object.hasOwn(thumbnails, article.linkUkr))
      .sort((a,b)=>['trading-practice','trading-strategies','trading-faq','library-knowledge-map'].indexOf(a.linkUkr)-['trading-practice','trading-strategies','trading-faq','library-knowledge-map'].indexOf(b.linkUkr))
      .map(article => {
        const file = thumbnails[article.linkUkr];
        // Reuse the workshop's existing cover variants rather than introducing
        // three more static assets for a sidebar-only link.
        if(article.linkUkr==='trading-practice'){
          const src='/assets/img/covers/544/trading-practice.webp.webp';
          const sidebarSrcset=src+' 1x, /assets/img/covers/896/trading-practice.webp.webp 2x, /assets/img/content/trading-practice.webp 3x';
          return {...article,imgUkr:src,imgUk:src,imgEn:src,sidebarSrcset};
        }
        const thumbnail = '/assets/img/sidebar/' + file;
        // At 3x the visible square already uses all 210 original rows.
        const sidebarSrcset = [
          `/assets/img/sidebar/70/${file} 1x`,
          `/assets/img/sidebar/140/${file} 2x`,
          `${thumbnail} 3x`,
        ].join(', ');
        return { ...article, imgUkr: thumbnail, imgUk: thumbnail, imgEn: thumbnail, sidebarSrcset };
      });
  }

  getRandomUkArticlesFive() {
    return this.getRandomUkArticles();
  }

  ukrArtickles: artickle[] = [
    {
      titleUkr: 'Трейдинг для початківців: з чого почати',
      linkUkr: 'trading-for-beginners',
      imgUkr: '/assets/img/content/tradingbasics.webp',
      titleRus: 'Трейдинг для начинающих: с чего начать',
      titleEn: 'Trading for Beginners: Where to Start',
      descrUkr:
        'Трейдинг для початківців з нуля: як влаштовані ринки, які потрібні навички, перші кроки та типові помилки новачків. Гайд від ArapovTrade.',
      descrEn:
        'Trading for beginners from scratch: how markets work, what skills you need, first steps and typical beginner mistakes. A guide from ArapovTrade.',
      descrRus:
        'Трейдинг для начинающих с нуля: как устроены рынки, какие нужны навыки, первые шаги и типичные ошибки новичков. Гайд от ArapovTrade.',
      realTitleRus: 'Трейдинг для начинающих: с чего начать | ArapovTrade',
      realTitleUkr: 'Трейдинг для початківців: з чого почати | ArapovTrade',
      realTitleEn: 'Trading for Beginners: Where to Start | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 1,
    },
    {
      titleUkr: 'Скільки часу потрібно, щоб навчитися трейдингу з нуля?',
      linkUkr: 'how-long-does-it-take-to-learn-trading',
      imgUkr: '/assets/img/content/learning-trading-time.webp',
      titleRus: 'Сколько времени нужно, чтобы научиться трейдингу с нуля?',
      titleEn: 'How long does it take to learn to trade from scratch?',
      descrUkr:
        'Чого можна навчитися за перший місяць і скільки часу займуть 100 угод на деморахунку? Розберемо на прикладі, як оцінити результати торгівлі.',
      descrEn:
        'What can you learn in your first month of trading? See how long 100 demo trades can take and how to use a trading journal to measure your progress.',
      descrRus:
        'Что можно освоить за первый месяц и сколько времени займут 100 сделок на демосчёте? Разберём на примере, как оценить результаты торговли по дневнику.',
      realTitleRus: 'Сколько времени нужно, чтобы научиться трейдингу с нуля?',
      realTitleUkr: 'Скільки часу потрібно, щоб навчитися трейдингу з нуля?',
      realTitleEn: 'How Long Does It Take to Learn to Trade from Scratch?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 101,
    },
    {
      titleUkr: 'Як заробити на трейдингу і як стати трейдером з нуля',
      linkUkr: 'how-to-make-money-trading',
      imgUkr: '/assets/img/content/trading-income.webp',
      cardImage: 'trading-income-card.webp',
      titleRus: 'Как заработать на трейдинге и как стать трейдером с нуля',
      titleEn: 'How to Make Money Trading and Become a Trader',
      descrUkr:
        'Як заробити на трейдингу та з чого почати навчання? На графіку розберемо купівлю й продаж акцій, порахуємо прибуток і запропонуємо перше завдання.',
      descrEn:
        'How do traders make money? Follow a stock trade on a chart, calculate your profit after fees and try a trading exercise with free lessons for beginners.',
      descrRus:
        'Как заработать на трейдинге и с чего начать обучение? На графике разберём покупку и продажу акций, посчитаем прибыль и предложим первое задание.',
      realTitleRus: 'Как заработать на трейдинге и как стать трейдером с нуля',
      realTitleUkr: 'Як заробити на трейдингу і як стати трейдером з нуля',
      realTitleEn: 'How to Make Money Trading and Become a Trader',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 78,
    },
    {
      titleUkr: 'Чи можна жити з трейдингу і скільки для цього потрібно грошей',
      linkUkr: 'can-you-make-a-living-from-trading',
      imgUkr: '/assets/img/content/living-from-trading.webp',
      cardImage: 'living-from-trading-card.webp',
      titleRus: 'Можно ли жить за счёт трейдинга и сколько для этого нужно денег',
      titleEn: 'Can You Trade for a Living? How Much Money Do You Need?',
      descrUkr:
        'Чи може дохід від трейдингу замінити зарплату? Порівняємо два рахунки за пів року й порахуємо, чи вистачить прибутку, якщо щомісяця знімати по 500 доларів.',
      descrEn:
        'Could trading replace your paycheck? Follow two accounts for six months and see how taking out $500 a month affects your balance when losses come first.',
      descrRus:
        'Можно ли заменить зарплату доходом от трейдинга? Сравним два счёта за полгода и посчитаем, хватит ли прибыли, если каждый месяц снимать по 500 долларов.',
      realTitleRus: 'Можно ли жить за счёт трейдинга и сколько денег нужно',
      realTitleUkr: 'Чи можна жити з трейдингу і скільки грошей потрібно',
      realTitleEn: 'Can You Trade for a Living? How Much Money Do You Need?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 80,
    },
    {
      titleUkr: 'Найкращі індикатори для трейдингу. З чого почати новачкові?',
      linkUkr: 'best-trading-indicators-for-beginners',
      imgUkr: '/assets/img/content/best-indicators-guide.webp',
      titleRus: 'Лучшие индикаторы для трейдинга. С чего начать новичку?',
      titleEn: 'The Best Trading Indicators for Beginners',
      descrUkr:
        'З чого почати на першому графіку? Порівняйте середню ціну й обсяг торгів. Дізнайтеся, на які запитання відповідають RSI, MACD і ще шість індикаторів.',
      descrEn:
        'Start with a moving average and trading volume on one stock chart. Explore eight more questions you can answer with RSI, MACD and other indicators.',
      descrRus:
        'С чего начать на первом графике? Сравните среднюю цену и объём торгов. Узнайте, на какие вопросы отвечают RSI, MACD и ещё шесть индикаторов.',
      realTitleRus: 'Лучшие индикаторы для трейдинга. С чего начать новичку?',
      realTitleUkr: 'Найкращі індикатори для трейдингу. З чого почати?',
      realTitleEn: 'Best Trading Indicators for Beginners',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 81,
    },
    {
      titleUkr: '3 прості стратегії трейдингу для початківців',
      linkUkr: 'simple-trading-strategies-for-beginners',
      imgUkr: '/assets/img/content/simple-strategies-guide.webp',
      titleRus: '3 простые стратегии трейдинга для начинающих',
      titleEn: '3 Simple Trading Strategies for Beginners',
      descrUkr:
        'Як відрізнити відкат від пробою та відскоку від підтримки? Розгляньте три графіки й перевірте, коли варто переглянути план угоди.',
      descrEn:
        'Compare a pullback, a breakout and a bounce off support on three stock charts. See when each setup applies and what would invalidate the trade.',
      descrRus:
        'Как отличить откат от пробоя и отскока от поддержки? Разберите три графика и проверьте, когда стоит пересмотреть план сделки.',
      realTitleRus: '3 простые стратегии трейдинга для начинающих',
      realTitleUkr: '3 прості стратегії трейдингу для початківців',
      realTitleEn: '3 Simple Trading Strategies for Beginners',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 82,
    },
    {
      titleUkr: 'Чи можна заробити на торгових сигналах із Telegram?',
      linkUkr: 'telegram-trading-signals',
      imgUkr: '/assets/img/content/telegram-signals-guide.webp',
      titleRus: 'Можно ли заработать на сигналах для трейдинга из Telegram?',
      titleEn: 'Can You Make Money From Trading Signals on Telegram?',
      descrUkr:
        'Чотири сигнали з п’яти досягли цілі. Чому підписник втратив гроші? Розберемо угоди за тиждень і перевіримо, чи варто платити за доступ до каналу.',
      descrEn:
        'Four out of five signals hit their targets. Why did a subscriber lose money? Check entry prices, fees and timing before paying for a Telegram channel.',
      descrRus:
        'Четыре сигнала из пяти достигли цели. Почему подписчик потерял деньги? Разберём сделки за неделю и проверим, стоит ли платить за доступ к каналу.',
      realTitleRus: 'Можно ли заработать на торговых сигналах из Telegram?',
      realTitleUkr: 'Чи можна заробити на торгових сигналах із Telegram?',
      realTitleEn: 'Can You Make Money From Telegram Trading Signals?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 83,
    },
    {
      titleUkr: 'Чи можна заробити на торговому боті?',
      linkUkr: 'can-you-make-money-with-a-trading-bot',
      imgUkr: '/assets/img/content/trading-bot-guide.webp',
      titleRus: 'Можно ли заработать на торговом боте?',
      titleEn: 'Can You Make Money With a Trading Bot?',
      descrUkr:
        'Бот закрив десять угод із прибутком. Чому з 1 000 доларів залишилося 965? Порівняємо результат бота зі звичайним зберіганням монет і врахуємо комісії.',
      descrEn:
        'A crypto bot closed ten winning trades but the account fell from $1,000 to $965. Compare trading with holding the same coins and account for fees.',
      descrRus:
        'Бот закрыл десять сделок с прибылью. Почему из 1 000 долларов осталось 965? Сравним результат бота с обычным хранением монет и учтём комиссии.',
      realTitleRus: 'Можно ли заработать на торговом боте?',
      realTitleUkr: 'Чи можна заробити на торговому боті?',
      realTitleEn: 'Can You Make Money With a Trading Bot?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 84,
    },
    {
      titleUkr: 'Чому трейдери-початківці втрачають гроші',
      linkUkr: 'why-beginner-traders-lose-money',
      imgUkr: '/assets/img/content/beginner-losses-guide.webp',
      titleRus: 'Почему начинающие трейдеры теряют деньги',
      titleEn: 'Why Beginner Traders Lose Money',
      descrUkr:
        'Як одна збиткова угода перекреслила п’ять прибуткових? Змініть кількість акцій у прикладі й перевірте, скільки грошей залишиться на рахунку.',
      descrEn:
        'How can one losing trade wipe out five wins? Change the number of shares in the example to see how buying more as the price falls affects your balance.',
      descrRus:
        'Как одна убыточная сделка перечеркнула пять прибыльных? Измените число акций в примере и посмотрите, сколько денег останется на счёте.',
      realTitleRus: 'Почему начинающие трейдеры теряют деньги',
      realTitleUkr: 'Чому трейдери-початківці втрачають гроші',
      realTitleEn: 'Why Do Beginner Traders Lose Money?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 85,
    },
    {
      titleUkr: 'Чи можна заробити на трейдингу з телефона?',
      linkUkr: 'can-you-make-money-trading-on-your-phone',
      imgUkr: '/assets/img/content/phone-trading-guide.webp',
      titleRus: 'Можно ли заработать на трейдинге с телефона?',
      titleEn: 'Can You Make Money Trading on Your Phone?',
      descrUkr:
        'Ви подали заявку на десять акцій, а в портфелі лише чотири. Як перевірити стан заявки з телефона, уникнути повторної купівлі й порахувати прибуток?',
      descrEn:
        'You ordered ten shares but see only four after losing your connection. Learn to check the order on your phone, avoid buying twice and calculate your profit.',
      descrRus:
        'Вы подали заявку на десять акций, но после обрыва связи видите только четыре. Как проверить заявку в приложении, избежать повторной покупки и посчитать прибыль?',
      realTitleRus: 'Можно ли заработать на трейдинге с телефона?',
      realTitleUkr: 'Чи можна заробити на трейдингу з телефона?',
      realTitleEn: 'Can You Make Money Trading on Your Phone?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 86,
    },
    {
      titleUkr: 'Чи існують безпрограшні стратегії трейдингу?',
      linkUkr: 'is-there-a-trading-strategy-that-never-loses',
      imgUkr: '/assets/img/content/trading-win-rate-guide.webp',
      titleRus: 'Существуют ли беспроигрышные стратегии трейдинга?',
      titleEn: 'Is There a Trading Strategy That Never Loses?',
      descrUkr:
        'Чому трейдер із дев’ятьма прибутковими угодами з десяти втратив гроші? Як перевірити звіт і з’ясувати, чи спрацював стоп до того, як ціна досягла цілі?',
      descrEn:
        'How can a trader win nine trades out of ten and still lose money? Check a trading record and see why the order in which prices hit a stop or target matters.',
      descrRus:
        'Почему трейдер с девятью прибыльными сделками из десяти потерял деньги? Как проверить отчёт и узнать, успел ли сработать стоп до того, как цена достигла цели?',
      realTitleRus: 'Существуют ли беспроигрышные стратегии трейдинга?',
      realTitleUkr: 'Чи існують безпрограшні стратегії трейдингу?',
      realTitleEn: 'Is There a Trading Strategy That Never Loses?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 87,
    },
    {
      titleUkr: 'Чи можна втратити на трейдингу більше, ніж вклав?',
      linkUkr: 'can-you-lose-more-than-you-invest-in-trading',
      imgUkr: '/assets/img/content/margin-debt-guide.webp',
      titleRus: 'Можно ли потерять в трейдинге больше, чем вложил?',
      titleEn: 'Can You Lose More Than You Invest in Trading?',
      descrUkr:
        'Як втратити 2 400 доларів, маючи на рахунку 2 000? Чому стоп не вберіг від боргу та коли діє захист від від’ємного балансу?',
      descrEn:
        'How can you lose $2,400 on a $2,000 deposit? See why a stop order can leave you owing your broker money and when negative balance protection applies.',
      descrRus:
        'Как потерять 2 400 долларов при депозите в 2 000? Разберём, почему стоп не спас от долга и когда действует защита от отрицательного баланса.',
      realTitleRus: 'Можно ли потерять в трейдинге больше, чем вложил?',
      realTitleUkr: 'Чи можна втратити на трейдингу більше, ніж вклав?',
      realTitleEn: 'Can You Lose More Than You Invest in Trading?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 88,
    },
    {
      titleUkr: 'Не поставив стоп-лос, а ціна пішла проти мене. Що тепер робити?',
      linkUkr: 'trading-without-a-stop-loss',
      imgUkr: '/assets/img/content/trading-without-stop-loss.webp',
      titleRus: 'Не поставил стоп-лосс, а цена пошла против меня. Что теперь делать?',
      titleEn: 'I didn’t set a stop-loss and the price moved against me. What now?',
      descrUkr:
        'На прикладі 20 акцій розберімо, як перевірити заявки, порахувати можливі втрати й визначити, чи настав час продавати за вашим планом.',
      descrEn:
        'A stock falls from $82 to $78. See how to check your orders, calculate the loss on 20 shares and tell a sell stop from a rule based on the candle close.',
      descrRus:
        'На примере 20 акций разберём, как проверить заявки, посчитать убыток и понять, когда по плану пора закрыть сделку. Чем стоп отличается от выхода по свече?',
      realTitleRus: 'Что делать, если не поставил стоп-лосс и цена падает?',
      realTitleUkr: 'Що робити, якщо не поставив стоп-лос і ціна падає?',
      realTitleEn: 'What to do if you missed your exit without a stop-loss',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 99,
    },
    {
      titleUkr: 'Як розігнати депозит зі 100 до 1\u00a0000 доларів? Чи реально це?',
      linkUkr: 'how-to-grow-a-trading-account-from-100-to-1000',
      imgUkr: '/assets/img/content/small-account-growth.webp',
      titleRus: 'Как разогнать депозит со 100 до 1\u00a0000 долларов? Реально ли это?',
      titleEn: 'Can You Grow a Trading Account From $100 to $1,000?',
      descrUkr:
        'Розберемо угоду на рахунку зі 100 доларами. Перевірте, коли можна купити третю акцію, як урахувати комісії та що зміниться після збитку.',
      descrEn:
        'Walk through a trade with a $100 account. Find out when you can afford a third share, how commissions affect the trade and when to cut your position size.',
      descrRus:
        'Разберём сделку на счёте в 100 долларов. Проверьте, когда можно купить третью акцию, как учесть комиссии и что изменится после убытка.',
      realTitleRus: 'Как разогнать депозит со 100 до 1\u00a0000 долларов? Реально ли это?',
      realTitleUkr: 'Як розігнати депозит зі 100 до 1\u00a0000 доларів? Чи реально це?',
      realTitleEn: 'Can You Grow a Trading Account From $100 to $1,000?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 89,
    },
    {
      titleUkr: 'Як вибрати криптовалюту для трейдингу?',
      linkUkr: 'how-to-choose-a-cryptocurrency-for-trading',
      imgUkr: '/assets/img/content/crypto-pair-guide.webp',
      titleRus: 'Как выбрать криптовалюту для трейдинга?',
      titleEn: 'How Do You Choose a Cryptocurrency to Trade?',
      descrUkr:
        'Чому монета, яка зросла на 18% за добу, майже не рухається ввечері? Порівняйте три пари за обігом, зміною ціни за годину й витратами на купівлю та продаж.',
      descrEn:
        'A coin is up 18% in a day but barely moves when you trade. Compare three pairs by turnover, hourly price range and the cost of buying and selling.',
      descrRus:
        'Почему монета с ростом на 18% за сутки почти не двигается вечером? Сравните три пары по обороту, движению цены за час и расходам на покупку и продажу.',
      realTitleRus: 'Как выбрать криптовалюту для трейдинга?',
      realTitleUkr: 'Як вибрати криптовалюту для трейдингу?',
      realTitleEn: 'How Do You Choose a Cryptocurrency to Trade?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 90,
    },
    {
      titleUkr: 'Звідки беруться гроші на біржі й хто платить трейдеру?',
      linkUkr: 'where-does-trading-profit-come-from',
      imgUkr: '/assets/img/content/trading-profit-sources.webp',
      titleRus: 'Откуда берутся деньги на бирже и кто платит трейдеру?',
      titleEn: 'Where Does Money in the Stock Market Come From and Who Pays Traders?',
      descrUkr:
        'Ви продали акцію з прибутком. Чи означає це, що покупець втратив гроші? Розглянемо три угоди з однією акцією, дивіденди й розрахунки за ф’ючерсом.',
      descrEn:
        'If you sell a share at a profit, does the buyer lose money? Follow one share through three trades and compare the proceeds with dividends and futures gains.',
      descrRus:
        'Вы продали акцию с прибылью. Означает ли это, что покупатель потерял деньги? Разберём три сделки с одной акцией, дивиденды и расчёты по фьючерсу.',
      realTitleRus: 'Откуда берутся деньги на бирже и кто платит трейдеру?',
      realTitleUkr: 'Звідки беруться гроші на біржі й хто платить трейдеру?',
      realTitleEn: 'Where Do Trading Profits Come From?',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 91,
    },
    {
      titleUkr: 'Торгові платформи та брокер: як обрати',
      linkUkr: 'platforms-broker',
      imgUkr: '/assets/img/content/platforms-broker.jpeg',
      titleRus: 'Торговые платформы и брокер: как выбрать',
      titleEn: 'Trading Platforms and Brokers: How to Choose',
      descrUkr:
        'Як обрати брокера і торгову платформу: регуляція, комісії, виконання ордерів і на що дивитися новачку, щоб не натрапити на кухню.',
      descrEn:
        'How to choose a broker and trading platform: regulation, fees, order execution and what a beginner should check to avoid a dealing-desk scam.',
      descrRus:
        'Как выбрать брокера и торговую платформу: регуляция, комиссии, исполнение ордеров и на что смотреть новичку, чтобы не попасть на кухню.',
      realTitleRus: 'Торговые платформы и брокер: как выбрать | ArapovTrade',
      realTitleUkr: 'Торгові платформи та брокер: як обрати | ArapovTrade',
      realTitleEn: 'Trading Platforms and Brokers: How to Choose | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 2,
    },
    {
      titleUkr: 'Проп-трейдинг: що це і як пройти челендж',
      linkUkr: 'prop-trading',
      imgUkr: '/assets/img/content/prop-trading.jpeg',
      titleRus: 'Проп-трейдинг: что это и как пройти челлендж',
      titleEn: 'Prop Trading: What It Is and How to Pass a Challenge',
      descrUkr:
        'Що таке проп-трейдинг, як влаштований челендж проп-фірми, її правила, виплати та підводні камені торгівлі на чужому капіталі.',
      descrEn:
        'What prop trading is, how a prop firm challenge works, its rules, payouts and the hidden catches of trading on someone else’s capital.',
      descrRus:
        'Что такое проп-трейдинг, как устроен челлендж проп-фирмы, её правила, выплаты и подводные камни торговли на чужом капитале.',
      realTitleRus:
        'Проп-трейдинг: что это и как пройти челлендж | ArapovTrade',
      realTitleUkr: 'Проп-трейдинг: що це і як пройти челендж | ArapovTrade',
      realTitleEn:
        'Prop Trading: What It Is and How to Pass a Challenge | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 3,
    },
    {
      titleUkr: 'Управління ризиками в трейдингу',
      linkUkr: 'risk-management',
      imgUkr: '/assets/img/content/capitalmanagement.webp',
      titleRus: 'Управление рисками в трейдинге',
      titleEn: 'Risk Management in Trading',
      descrUkr:
        'Управління ризиками і капіталом: розмір позиції, ризик на угоду, стоп-лосс і чому саме ризик-менеджмент зберігає депозит на дистанції.',
      descrEn:
        'Risk and capital management: position size, risk per trade, stop-loss and why risk management is what keeps your deposit alive over time.',
      descrRus:
        'Управление рисками и капиталом: размер позиции, риск на сделку, стоп-лосс и почему именно риск-менеджмент сохраняет депозит на дистанции.',
      realTitleRus: 'Управление рисками в трейдинге | ArapovTrade',
      realTitleUkr: 'Управління ризиками в трейдингу | ArapovTrade',
      realTitleEn: 'Risk Management in Trading | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 4,
    },
    {
      titleUkr: 'Стилі трейдингу: скальпінг, дейтрейдинг, свінг',
      linkUkr: 'trading-styles',
      imgUkr: '/assets/img/content/trading-styles.jpeg',
      titleRus: 'Стили трейдинга: скальпинг, дейтрейдинг, свинг',
      titleEn: 'Trading Styles: Scalping, Day Trading, Swing',
      descrUkr:
        'Стилі трейдингу простими словами: скальпінг, внутрішньоденна, свінг і позиційна торгівля. Чим відрізняються і кому який стиль підходить.',
      descrEn:
        'Trading styles in simple terms: scalping, intraday, swing and position trading. How they differ and which style suits whom.',
      descrRus:
        'Стили трейдинга простыми словами: скальпинг, внутридневная, свинг и позиционная торговля. Чем отличаются и кому какой стиль подходит.',
      realTitleRus:
        'Стили трейдинга: скальпинг, дейтрейдинг, свинг | ArapovTrade',
      realTitleUkr:
        'Стилі трейдингу: скальпінг, дейтрейдинг, свінг | ArapovTrade',
      realTitleEn:
        'Trading Styles: Scalping, Day Trading, Swing | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 5,
    },
    {
      titleUkr: 'Торгова система: як побудувати та оптимізувати',
      linkUkr: 'trading-system',
      imgUkr: '/assets/img/content/tradingsystem.webp',
      titleRus: 'Торговая система: как построить и оптимизировать',
      titleEn: 'Trading System: How to Build and Optimize',
      descrUkr:
        'Що таке торгова система, з чого вона складається, як її зібрати, протестувати та оптимізувати, не підганяючи під історію.',
      descrEn:
        'What a trading system is, what it consists of, how to build, test and optimize it without curve-fitting it to past data.',
      descrRus:
        'Что такое торговая система, из чего она состоит, как её собрать, протестировать и оптимизировать, не подгоняя под историю.',
      realTitleRus:
        'Торговая система: как построить и оптимизировать | ArapovTrade',
      realTitleUkr:
        'Торгова система: як побудувати та оптимізувати | ArapovTrade',
      realTitleEn: 'Trading System: How to Build and Optimize | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 6,
    },
    {
      titleUkr: 'Управління угодою: вхід, супровід, вихід',
      linkUkr: 'trade-management',
      imgUkr: '/assets/img/content/trade-management.jpeg',
      titleRus: 'Управление сделкой: вход, сопровождение, выход',
      titleEn: 'Trade Management: Entry, Handling, Exit',
      descrUkr:
        'Як керувати угодою після входу: перенесення в беззбиток, часткова фіксація, трейлінг-стоп і дисципліна виходу за планом, а не за емоціями.',
      descrEn:
        'How to manage a trade after entry: moving to breakeven, partial closing, trailing stop and the discipline of exiting by plan, not emotion.',
      descrRus:
        'Как управлять сделкой после входа: перенос в безубыток, частичная фиксация, трейлинг-стоп и дисциплина выхода по плану, а не по эмоциям.',
      realTitleRus:
        'Управление сделкой: вход, сопровождение, выход | ArapovTrade',
      realTitleUkr: 'Управління угодою: вхід, супровід, вихід | ArapovTrade',
      realTitleEn: 'Trade Management: Entry, Handling, Exit | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 7,
    },
    {
      titleUkr: 'Копітрейдинг: що це і як працює',
      linkUkr: 'copy-trading',
      imgUkr: '/assets/img/content/copytrading_two.png',
      titleRus: 'Копитрейдинг: что это и как работает',
      titleEn: 'Copy Trading: What It Is and How It Works',
      descrUkr:
        'Що таке копітрейдинг, як копіювати угоди успішних трейдерів, у чому плюси, ризики і чому сліпе копіювання часто веде до втрат.',
      descrEn:
        'What copy trading is, how to copy the trades of successful traders, the pros, the risks and why blind copying often leads to losses.',
      descrRus:
        'Что такое копитрейдинг, как копировать сделки успешных трейдеров, в чём плюсы, риски и почему слепое копирование часто приводит к потерям.',
      realTitleRus: 'Копитрейдинг: что это и как работает | ArapovTrade',
      realTitleUkr: 'Копітрейдинг: що це і як працює | ArapovTrade',
      realTitleEn: 'Copy Trading: What It Is and How It Works | ArapovTrade',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 8,
    },
    // {
    //   titleUkr: 'Стартовий депозит трейдера: скільки потрібно',
    //   linkUkr: 'starting-deposit',
    //   imgUkr: '/assets/img/content/starterdeposit.webp',
    //   titleRus: 'Стартовый депозит трейдера: сколько нужно',
    //   titleEn: 'Trader’s Starting Deposit: How Much You Need',
    //   descrUkr:
    //     'Скільки грошей потрібно для старту в трейдингу, як розрахувати стартовий депозит і чому надто малий рахунок заважає дотримуватися ризик-менеджменту.',
    //   descrEn:
    //     'How much money you need to start trading, how to calculate a starting deposit and why too small an account makes risk management impossible.',
    //   descrRus:
    //     'Сколько денег нужно для старта в трейдинге, как рассчитать стартовый депозит и почему слишком маленький счёт мешает соблюдать риск-менеджмент.',
    //   realTitleRus: 'Стартовый депозит трейдера: сколько нужно | ArapovTrade',
    //   realTitleUkr:
    //     'Стартовий депозит трейдера: скільки потрібно | ArapovTrade',
    //   realTitleEn:
    //     'Trader’s Starting Deposit: How Much You Need | ArapovTrade',
    //   groupsRus: ['Трейдинг для начинающих'],
    //   groupsUkr: ['Трейдинг для початківців'],
    //   groupsEng: ['Trading for Beginners'],
    //   id: 9,
    // },
    {
      titleUkr: 'Як читати графік: основи технічного аналізу',
      linkUkr: 'chart-reading',
      imgUkr: '/assets/img/content/chart-reading.jpeg',
      titleRus: 'Как читать график: основы технического анализа',
      titleEn: 'How to Read a Chart: Technical Analysis Basics',
      descrUkr:
        'Як читати ціновий графік: типи графіків, таймфрейми, тренди, рівні підтримки та опору. База технічного аналізу для новачка.',
      descrEn:
        'How to read a price chart: chart types, timeframes, trends, support and resistance levels. The technical analysis basics for a beginner.',
      descrRus:
        'Как читать ценовой график: типы графиков, таймфреймы, тренды, уровни поддержки и сопротивления. База технического анализа для новичка.',
      realTitleRus:
        'Как читать график: основы технического анализа | ArapovTrade',
      realTitleUkr:
        'Як читати графік: основи технічного аналізу | ArapovTrade',
      realTitleEn:
        'How to Read a Chart: Technical Analysis Basics | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 10,
    },
    {
      titleUkr: 'Як правильно будувати рівні підтримки та опору на графіку?',
      linkUkr: 'support-and-resistance-levels',
      imgUkr: '/assets/img/content/support-resistance-zones.webp',
      titleRus: 'Как правильно строить уровни поддержки и сопротивления на графике?',
      titleEn: 'How to Draw Support and Resistance Levels on a Chart',
      descrUkr:
        'Як побудувати рівні підтримки та опору? На прикладах визначимо межі зон, порівняємо відскоки й розберемо, як підтримка може стати опором.',
      descrEn:
        'Learn to draw support and resistance zones, compare three bounces from the same price and see how support can turn into resistance after a break.',
      descrRus:
        'Как найти уровни поддержки и сопротивления? На примерах разберём, где провести границы зон, как сравнить отскоки и что происходит при ретесте.',
      realTitleRus: 'Уровни поддержки и сопротивления на графике',
      realTitleUkr: 'Як будувати рівні підтримки та опору на графіку',
      realTitleEn: 'How to Draw Support and Resistance Levels on a Chart',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 102,
    },
    {
      titleUkr: 'Графічні патерни в трейдингу',
      linkUkr: 'chart-patterns',
      imgUkr: '/assets/img/content/keypraicepattern.webp',
      titleRus: 'Графические паттерны в трейдинге',
      titleEn: 'Chart Patterns in Trading',
      descrUkr:
        'Графічні патерни технічного аналізу: трикутники, прапори, голова і плечі, подвійна вершина. Як їх знаходити і торгувати пробої.',
      descrEn:
        'Chart patterns in technical analysis: triangles, flags, head and shoulders, double top. How to spot them and trade the breakouts.',
      descrRus:
        'Графические паттерны технического анализа: треугольники, флаги, голова и плечи, двойная вершина. Как их находить и торговать пробои.',
      realTitleRus: 'Графические паттерны в трейдинге | ArapovTrade',
      realTitleUkr: 'Графічні патерни в трейдингу | ArapovTrade',
      realTitleEn: 'Chart Patterns in Trading | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 11,
    },
    {
      titleUkr: 'Нейромережі та ШІ в трейдингу: що вміють',
      linkUkr: 'ai-in-trading',
      imgUkr: '/assets/img/content/ai-trading.jpeg',
      titleRus: 'Нейросети и ИИ в трейдинге: что умеют',
      titleEn: 'Neural Networks and AI in Trading: What They Can Do',
      descrUkr:
        'Що нейромережі реально вміють на ринку, а що їм не до снаги, чому ШІ не передбачає майбутнє і як використати його як інструмент, а не оракула.',
      descrEn:
        'What neural networks really can do on the market, what is beyond them, why AI does not predict the future and how to use it as a tool, not an oracle.',
      descrRus:
        'Что нейросети реально умеют на рынке, а что им не под силу, почему ИИ не предсказывает будущее и как использовать его как инструмент, а не оракула.',
      realTitleRus: 'Нейросети и ИИ в трейдинге: что умеют | ArapovTrade',
      realTitleUkr: 'Нейромережі та ШІ в трейдингу: що вміють | ArapovTrade',
      realTitleEn:
        'Neural Networks and AI in Trading: What They Can Do | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 12,
    },
    {
      titleUkr: 'Індикатори в трейдингу: види та застосування',
      linkUkr: 'trading-indicators',
      imgUkr: '/assets/img/content/trading-indicators.jpeg',
      titleRus: 'Индикаторы в трейдинге: виды и применение',
      titleEn: 'Indicators in Trading: Types and Use',
      descrUkr:
        'Індикатори в трейдингу: трендові, осцилятори та об’ємні. Як вони працюють, що показують і чому індикатор не сигнал сам по собі.',
      descrEn:
        'Indicators in trading: trend ones, oscillators and volume-based. How they work, what they show and why an indicator alone is not a signal.',
      descrRus:
        'Индикаторы в трейдинге: трендовые, осцилляторы и объёмные. Как они работают, что показывают и почему индикатор не сигнал сам по себе.',
      realTitleRus: 'Индикаторы в трейдинге: виды и применение | ArapovTrade',
      realTitleUkr:
        'Індикатори в трейдингу: види та застосування | ArapovTrade',
      realTitleEn: 'Indicators in Trading: Types and Use | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 13,
    },
    {
      titleUkr: 'Стратегія пробою рівня',
      linkUkr: 'breakout-strategy',
      imgUkr: '/assets/img/content/breakout-strategy.jpeg',
      titleRus: 'Стратегия пробоя уровня',
      titleEn: 'Level Breakout Strategy',
      descrUkr:
        'Як торгувати пробій рівня: визначення ключових зон, підтвердження обсягом, хибні пробої і де ставити стоп. Стратегія для новачків і профі.',
      descrEn:
        'How to trade a level breakout: spotting key zones, volume confirmation, false breakouts and where to place the stop. A strategy for all levels.',
      descrRus:
        'Как торговать пробой уровня: определение ключевых зон, подтверждение объёмом, ложные пробои и где ставить стоп. Стратегия для новичков и профи.',
      realTitleRus: 'Стратегия пробоя уровня | ArapovTrade',
      realTitleUkr: 'Стратегія пробою рівня | ArapovTrade',
      realTitleEn: 'Level Breakout Strategy | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 14,
    },
    {
      titleUkr: 'Свічкові патерни: як читати японські свічки',
      linkUkr: 'candlestick-patterns',
      imgUkr: '/assets/img/content/candlestick-patterns.png',
      titleRus: 'Свечные паттерны: как читать японские свечи',
      titleEn: 'Candlestick Patterns: How to Read Japanese Candles',
      descrUkr:
        'Японські свічки та свічкові патерни: молот, доджі, поглинання, вечірня зірка. Як читати сигнали розвороту і чому важливий рівень.',
      descrEn:
        'Japanese candles and candlestick patterns: hammer, doji, engulfing, evening star. How to read reversal signals and why the level matters.',
      descrRus:
        'Японские свечи и свечные паттерны: молот, доджи, поглощение, вечерняя звезда. Как читать сигналы разворота и почему важен уровень.',
      realTitleRus:
        'Свечные паттерны: как читать японские свечи | ArapovTrade',
      realTitleUkr:
        'Свічкові патерни: як читати японські свічки | ArapovTrade',
      realTitleEn:
        'Candlestick Patterns: How to Read Japanese Candles | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 15,
    },
    {
      titleUkr: 'Індикатор ADX: сила тренду',
      linkUkr: 'adx-indicator',
      imgUkr: '/assets/img/content/adx.jpeg',
      titleRus: 'Индикатор ADX: сила тренда',
      titleEn: 'ADX Indicator: Trend Strength',
      descrUkr:
        'Що показує індикатор ADX, як відрізнити сильний тренд від млявого боковика і чому він вимірює силу руху, але не його напрям.',
      descrEn:
        'What the ADX indicator shows, how to tell a strong trend from a sluggish range and why it measures the strength of a move, not its direction.',
      descrRus:
        'Что показывает индикатор ADX, как отличить сильный тренд от вялого боковика и почему он измеряет силу движения, но не его направление.',
      realTitleRus: 'Индикатор ADX: сила тренда | ArapovTrade',
      realTitleUkr: 'Індикатор ADX: сила тренду | ArapovTrade',
      realTitleEn: 'ADX Indicator: Trend Strength | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 16,
    },
    {
      titleUkr: 'Індикатор ATR: волатильність ринку',
      linkUkr: 'atr-indicator',
      imgUkr: '/assets/img/content/atrindicator.jpg',
      titleRus: 'Индикатор ATR: волатильность рынка',
      titleEn: 'ATR Indicator: Market Volatility',
      descrUkr:
        'Що таке індикатор ATR (Average True Range), як він вимірює волатильність і як використати його для розрахунку стопів та розміру позиції.',
      descrEn:
        'What the ATR (Average True Range) indicator is, how it measures volatility and how to use it to set stops and calculate position size.',
      descrRus:
        'Что такое индикатор ATR (Average True Range), как он измеряет волатильность и как использовать его для расчёта стопов и размера позиции.',
      realTitleRus: 'Индикатор ATR: волатильность рынка | ArapovTrade',
      realTitleUkr: 'Індикатор ATR: волатильність ринку | ArapovTrade',
      realTitleEn: 'ATR Indicator: Market Volatility | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 17,
    },
    {
      titleUkr: 'Індикатор MACD: сигнали та дивергенції',
      linkUkr: 'macd-indicator',
      imgUkr: '/assets/img/content/macdindicator.png',
      titleRus: 'Индикатор MACD: сигналы и дивергенции',
      titleEn: 'MACD Indicator: Signals and Divergences',
      descrUkr:
        'Індикатор MACD: налаштування, сигнальна лінія та гістограма, перетини та дивергенції. Як читати сигнали і не потрапляти на хибні.',
      descrEn:
        'The MACD indicator: settings, signal line and histogram, crossovers and divergences. How to read its signals and avoid false ones.',
      descrRus:
        'Индикатор MACD: настройки, сигнальная линия и гистограмма, пересечения и дивергенции. Как читать сигналы и не попадать на ложные.',
      realTitleRus: 'Индикатор MACD: сигналы и дивергенции | ArapovTrade',
      realTitleUkr: 'Індикатор MACD: сигнали та дивергенції | ArapovTrade',
      realTitleEn: 'MACD Indicator: Signals and Divergences | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 18,
    },
    {
      titleUkr: 'Індикатор RSI: перекупленість і перепроданість',
      linkUkr: 'rsi-indicator',
      imgUkr: '/assets/img/content/rsiindex1.png',
      titleRus: 'Индикатор RSI: перекупленность и перепроданность',
      titleEn: 'RSI Indicator: Overbought and Oversold',
      descrUkr:
        'Індикатор RSI: як читати перекупленість і перепроданість, дивергенції і чому сигнал RSI працює лише в контексті тренду.',
      descrEn:
        'The RSI indicator: how to read overbought and oversold, divergences and why an RSI signal works only in the context of the trend.',
      descrRus:
        'Индикатор RSI: как читать перекупленность и перепроданность, дивергенции и почему сигнал RSI работает только в контексте тренда.',
      realTitleRus:
        'Индикатор RSI: перекупленность и перепроданность | ArapovTrade',
      realTitleUkr:
        'Індикатор RSI: перекупленість і перепроданість | ArapovTrade',
      realTitleEn: 'RSI Indicator: Overbought and Oversold | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 19,
    },
    {
      titleUkr: 'Індикатор VWAP: середньозважена за обсягом ціна',
      linkUkr: 'vwap-indicator',
      imgUkr: '/assets/img/content/vwap1.jpg',
      titleRus: 'Индикатор VWAP: средневзвешенная по объёму цена',
      titleEn: 'VWAP Indicator: Volume Weighted Average Price',
      descrUkr:
        'Що таке VWAP, як рахується середньозважена за обсягом ціна, навіщо її використовують інституціонали і як застосовувати у внутрішньоденній торгівлі.',
      descrEn:
        'What VWAP is, how the volume-weighted average price is calculated, why institutions use it and how to apply it in intraday trading.',
      descrRus:
        'Что такое VWAP, как считается средневзвешенная по объёму цена, зачем её используют институционалы и как применять во внутридневной торговле.',
      realTitleRus: 'Индикатор VWAP: средневзвешенная по объёму цена | ArapovTrade',
      realTitleUkr: 'Індикатор VWAP: середньозважена за обсягом ціна | ArapovTrade',
      realTitleEn:
        'VWAP Indicator: Volume Weighted Average Price | ArapovTrade',
      groupsRus: ['Объемный анализ рынка'],
      groupsUkr: ['Об’ємний аналіз ринку'],
      groupsEng: ['Market Volume Analysis'],
      id: 20,
    },
    // {
    //   titleUkr: 'Тренди на ринку: види та аналіз',
    //   linkUkr: 'market-trends',
    //   imgUkr: '/assets/img/content/anatomyofmarkettrends.webp',
    //   titleRus: 'Тренды на рынке: виды и анализ',
    //   titleEn: 'Market Trends: Types and Analysis',
    //   descrUkr:
    //     'Що таке тренд, які бувають тренди, як визначити напрям і силу руху і чому торгівля за трендом простіша, ніж проти нього.',
    //   descrEn:
    //     'What a trend is, what types of trends exist, how to read direction and strength and why trading with the trend is easier than against it.',
    //   descrRus:
    //     'Что такое тренд, какие бывают тренды, как определить направление и силу движения и почему торговля по тренду проще, чем против него.',
    //   realTitleRus: 'Тренды на рынке: виды и анализ | ArapovTrade',
    //   realTitleUkr: 'Тренди на ринку: види та аналіз | ArapovTrade',
    //   realTitleEn: 'Market Trends: Types and Analysis | ArapovTrade',
    //   groupsRus: ['Технический анализ'],
    //   groupsUkr: ['Технічний аналіз'],
    //   groupsEng: ['Technical Analysis'],
    //   id: 21,
    // },
    {
      titleUkr: 'Хвилі Елліотта: основи та структура',
      linkUkr: 'elliott-waves',
      imgUkr: '/assets/img/content/wavesofelliott.webp',
      titleRus: 'Волны Эллиотта: основы и структура',
      titleEn: 'Elliott Waves: Basics and Structure',
      descrUkr:
        'Теорія хвиль Елліотта: імпульси та корекції, структура з п’яти і трьох хвиль, принципи розмітки та обмеження методу в реальній торгівлі.',
      descrEn:
        'Elliott Wave theory: impulses and corrections, the five- and three-wave structure, labeling principles and the method’s limits in real trading.',
      descrRus:
        'Теория волн Эллиотта: импульсы и коррекции, структура из пяти и трёх волн, принципы разметки и ограничения метода в реальной торговле.',
      realTitleRus: 'Волны Эллиотта: основы и структура | ArapovTrade',
      realTitleUkr: 'Хвилі Елліотта: основи та структура | ArapovTrade',
      realTitleEn: 'Elliott Waves: Basics and Structure | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 22,
    },
    {
      titleUkr: 'Індикатор Ішимоку: хмара Кумо',
      linkUkr: 'ichimoku-cloud',
      imgUkr: '/assets/img/content/ichimoku1.png',
      titleRus: 'Индикатор Ишимоку: облако Кумо',
      titleEn: 'Ichimoku Cloud Indicator: Kumo Cloud',
      descrUkr:
        'Індикатор Ішимоку: хмара Кумо, лінії Tenkan і Kijun, визначення тренду та сигналів. Як читати систему і не перевантажувати графік.',
      descrEn:
        'The Ichimoku indicator: the Kumo cloud, Tenkan and Kijun lines, reading trend and signals. How to use the system without cluttering the chart.',
      descrRus:
        'Индикатор Ишимоку: облако Кумо, линии Tenkan и Kijun, определение тренда и сигналов. Как читать систему и не перегружать график.',
      realTitleRus: 'Индикатор Ишимоку: облако Кумо | ArapovTrade',
      realTitleUkr: 'Індикатор Ішимоку: хмара Кумо | ArapovTrade',
      realTitleEn: 'Ichimoku Cloud Indicator: Kumo Cloud | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 23,
    },
    {
      titleUkr: 'Смуги Боллінджера',
      linkUkr: 'bollinger-bands',
      imgUkr: '/assets/img/content/bollingerbands1.jpg',
      titleRus: 'Полосы Боллинджера',
      titleEn: 'Bollinger Bands',
      descrUkr:
        'Смуги Боллінджера: налаштування, стиснення та розширення, пробої й відскоки від меж. Як індикатор показує волатильність і зони перегріву.',
      descrEn:
        'Bollinger Bands: settings, squeeze and expansion, breakouts and bounces off the bands. How the indicator shows volatility and overheated zones.',
      descrRus:
        'Полосы Боллинджера: настройки, сжатие и расширение, пробои и отскоки от границ. Как индикатор показывает волатильность и зоны перегрева.',
      realTitleRus: 'Полосы Боллинджера | ArapovTrade',
      realTitleUkr: 'Смуги Боллінджера | ArapovTrade',
      realTitleEn: 'Bollinger Bands | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 24,
    },
    {
      titleUkr: 'Ковзні середні в трейдингу',
      linkUkr: 'moving-averages',
      imgUkr: '/assets/img/content/movingaverages.webp',
      titleRus: 'Скользящие средние в трейдинге',
      titleEn: 'Moving Averages in Trading',
      descrUkr:
        'Ковзні середні: SMA та EMA, вибір періоду, перетини та використання як динамічної підтримки. Як застосовувати і де вони запізнюються.',
      descrEn:
        'Moving averages: SMA and EMA, choosing the period, crossovers and use as dynamic support. How to apply them and where they lag.',
      descrRus:
        'Скользящие средние: SMA и EMA, выбор периода, пересечения и использование как динамической поддержки. Как применять и где они запаздывают.',
      realTitleRus: 'Скользящие средние в трейдинге | ArapovTrade',
      realTitleUkr: 'Ковзні середні в трейдингу | ArapovTrade',
      realTitleEn: 'Moving Averages in Trading | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 25,
    },
    {
      titleUkr: 'Стохастичний осцилятор',
      linkUkr: 'stochastic-oscillator',
      imgUkr: '/assets/img/content/stochastic1.jpg',
      titleRus: 'Стохастический осциллятор',
      titleEn: 'Stochastic Oscillator',
      descrUkr:
        'Стохастичний осцилятор: налаштування, лінії %K і %D, сигнали перекупленості та перепроданості, дивергенції й поєднання з трендом.',
      descrEn:
        'The stochastic oscillator: settings, the %K and %D lines, overbought and oversold signals, divergences and combining it with the trend.',
      descrRus:
        'Стохастический осциллятор: настройки, линии %K и %D, сигналы перекупленности и перепроданности, дивергенции и комбинации с трендом.',
      realTitleRus: 'Стохастический осциллятор | ArapovTrade',
      realTitleUkr: 'Стохастичний осцилятор | ArapovTrade',
      realTitleEn: 'Stochastic Oscillator | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 26,
    },
    {
      titleUkr: 'Рівні Фібоначчі в технічному аналізі',
      linkUkr: 'fibonacci-levels',
      imgUkr: '/assets/img/content/fibonacci-levels.jpeg',
      titleRus: 'Уровни Фибоначчи в техническом анализе',
      titleEn: 'Fibonacci Levels in Technical Analysis',
      descrUkr:
        'Рівні Фібоначчі: як будувати сітку корекції, ключові рівні 0.382, 0.5, 0.618 і чому це орієнтир для зон інтересу, а не сигнал.',
      descrEn:
        'Fibonacci levels: how to draw the retracement grid, the key 0.382, 0.5, 0.618 levels and why they mark zones of interest, not a signal.',
      descrRus:
        'Уровни Фибоначчи: как строить сетку коррекции, ключевые уровни 0.382, 0.5, 0.618 и почему это ориентир для зон интереса, а не сигнал.',
      realTitleRus: 'Уровни Фибоначчи в техническом анализе | ArapovTrade',
      realTitleUkr: 'Рівні Фібоначчі в технічному аналізі | ArapovTrade',
      realTitleEn: 'Fibonacci Levels in Technical Analysis | ArapovTrade',
      groupsRus: ['Технический анализ'],
      groupsUkr: ['Технічний аналіз'],
      groupsEng: ['Technical Analysis'],
      id: 27,
    },
    {
      titleUkr: 'Основи криптовалют для початківців',
      linkUkr: 'crypto-basics',
      imgUkr: '/assets/img/content/cryptocurrencybasics44.png',
      titleRus: 'Основы криптовалют для начинающих',
      titleEn: 'Cryptocurrency Basics for Beginners',
      descrUkr:
        'Основи криптовалют для початківців: що таке блокчейн, біткоїн і альткоїни, як працює ринок і з чого почати трейдинг крипти безпечно.',
      descrEn:
        'Cryptocurrency basics for beginners: what blockchain, bitcoin and altcoins are, how the market works and how to start crypto trading safely.',
      descrRus:
        'Основы криптовалют для начинающих: что такое блокчейн, биткоин и альткоины, как работает рынок и с чего начать трейдинг крипты безопасно.',
      realTitleRus: 'Основы криптовалют для начинающих | ArapovTrade',
      realTitleUkr: 'Основи криптовалют для початківців | ArapovTrade',
      realTitleEn: 'Cryptocurrency Basics for Beginners | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 28,
    },
    {
      titleUkr: 'Як заробити на криптовалюті з нуля',
      linkUkr: 'how-to-make-money-with-crypto',
      imgUkr: '/assets/img/content/crypto-income.webp',
      titleRus: 'Как заработать на криптовалюте с нуля',
      titleEn: 'How to Make Money With Cryptocurrency as a Beginner',
      descrUkr:
        'Як заробити на криптовалюті, якщо у вас є 100 доларів? Порівняємо зберігання монет, активну торгівлю та стейкінг. Порахуємо прибуток після сплати комісій.',
      descrEn:
        'What could you earn with $100 in crypto? Compare holding, trading and staking the same coin. See how fees affect your profit and try a practice trade.',
      descrRus:
        'Что принесёт больше денег на одних и тех же 100 долларах? Сравним покупку криптовалюты, активную торговлю и стейкинг. Посчитаем прибыль после комиссий.',
      realTitleRus: 'Как заработать на криптовалюте с нуля | ArapovTrade',
      realTitleUkr: 'Як заробити на криптовалюті з нуля | ArapovTrade',
      realTitleEn: 'How to Make Money With Cryptocurrency | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 79,
    },
    {
      titleUkr: 'Безстрокові ф’ючерси та маржинальна торгівля в крипті',
      linkUkr: 'crypto-perpetuals-margin',
      imgUkr: '/assets/img/content/crypto-perpetuals-margin.png',
      titleRus: 'Бессрочные фьючерсы и маржинальная торговля в крипте',
      titleEn: 'Crypto Perpetuals and Margin Trading',
      descrUkr:
        'Що таке безстрокові ф’ючерси, кредитне плече та маржинальна торгівля в крипті, до чого тут фандинг і чому велике плече веде до ліквідації.',
      descrEn:
        'What perpetual futures, leverage and margin trading in crypto are, why funding matters and why high leverage leads to liquidation.',
      descrRus:
        'Что такое бессрочные фьючерсы, кредитное плечо и маржинальная торговля в крипте, при чём тут фандинг и почему большое плечо ведёт к ликвидации.',
      realTitleRus:
        'Бессрочные фьючерсы и маржинальная торговля в крипте | ArapovTrade',
      realTitleUkr:
        'Безстрокові ф’ючерси та маржинальна торгівля в крипті | ArapovTrade',
      realTitleEn: 'Crypto Perpetuals and Margin Trading | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 29,
    },
    {
      titleUkr: 'Ризики та скам у криптовалюті: як захиститися',
      linkUkr: 'crypto-risks-scams',
      imgUkr: '/assets/img/content/cryptoscam.webp',
      titleRus: 'Риски и скам в криптовалюте: как защититься',
      titleEn: 'Crypto Risks and Scams: How to Stay Safe',
      descrUkr:
        'Головні ризики криптовалют і популярні схеми скаму: фейкові ICO, піраміди, фішинг і дрейн-гаманці. Як розпізнати обман і захистити кошти.',
      descrEn:
        'The main crypto risks and popular scam schemes: fake ICOs, pyramids, phishing and wallet drainers. How to spot fraud and protect your funds.',
      descrRus:
        'Главные риски криптовалют и популярные схемы скама: фейковые ICO, пирамиды, фишинг и дрейн-кошельки. Как распознать обман и защитить средства.',
      realTitleRus:
        'Риски и скам в криптовалюте: как защититься | ArapovTrade',
      realTitleUkr:
        'Ризики та скам у криптовалюті: як захиститися | ArapovTrade',
      realTitleEn: 'Crypto Risks and Scams: How to Stay Safe | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 30,
    },
    {
      titleUkr: 'Стейблкоїни та Tether (USDT)',
      linkUkr: 'stablecoins-tether',
      imgUkr: '/assets/img/content/stablecoins.webp',
      titleRus: 'Стейблкоины и Tether (USDT)',
      titleEn: 'Stablecoins and Tether (USDT)',
      descrUkr:
        'Що таке стейблкоїни, як вони тримають прив’язку до долара, чим USDT відрізняється від алгоритмічних монет і які у стейблкоїнів ризики.',
      descrEn:
        'What stablecoins are, how they hold the dollar peg, how USDT differs from algorithmic coins and what risks stablecoins carry.',
      descrRus:
        'Что такое стейблкоины, как они держат привязку к доллару, чем USDT отличается от алгоритмических монет и какие у стейблкоинов риски.',
      realTitleRus: 'Стейблкоины и Tether (USDT) | ArapovTrade',
      realTitleUkr: 'Стейблкоїни та Tether (USDT) | ArapovTrade',
      realTitleEn: 'Stablecoins and Tether (USDT) | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 31,
    },
    {
      titleUkr: 'Зберігання криптовалюти: гаманці та безпека',
      linkUkr: 'crypto-storage',
      imgUkr: '/assets/img/content/cryptostoring44.webp',
      titleRus: 'Хранение криптовалюты: кошельки и безопасность',
      titleEn: 'Cryptocurrency Storage: Wallets and Security',
      descrUkr:
        'Як безпечно зберігати криптовалюту: гарячі та холодні гаманці, сід-фраза, апаратні гаманці та правила захисту активів від крадіжки.',
      descrEn:
        'How to safely store cryptocurrency: hot and cold wallets, the seed phrase, hardware wallets and rules for protecting assets from theft.',
      descrRus:
        'Как безопасно хранить криптовалюту: горячие и холодные кошельки, сид-фраза, аппаратные кошельки и правила защиты активов от кражи.',
      realTitleRus:
        'Хранение криптовалюты: кошельки и безопасность | ArapovTrade',
      realTitleUkr:
        'Зберігання криптовалюти: гаманці та безпека | ArapovTrade',
      realTitleEn:
        'Cryptocurrency Storage: Wallets and Security | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 32,
    },
    {
      titleUkr: 'Біткоїн: що це і як працює',
      linkUkr: 'bitcoin-guide',
      imgUkr: '/assets/img/content/bitcoin.webp',
      titleRus: 'Биткоин: что это и как работает',
      titleEn: 'Bitcoin: What It Is and How It Works',
      descrUkr:
        'Що таке біткоїн, як працює блокчейн, майнінг та обмежена емісія, у чому цінність BTC і які ризики у першої криптовалюти.',
      descrEn:
        'What bitcoin is, how the blockchain, mining and limited supply work, where BTC’s value comes from and what risks the first cryptocurrency has.',
      descrRus:
        'Что такое биткоин, как работает блокчейн, майнинг и ограниченная эмиссия, в чём ценность BTC и какие риски у первой криптовалюты.',
      realTitleRus: 'Биткоин: что это и как работает | ArapovTrade',
      realTitleUkr: 'Біткоїн: що це і як працює | ArapovTrade',
      realTitleEn: 'Bitcoin: What It Is and How It Works | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 33,
    },
    {
      titleUkr: 'Bitcoin-ETF: що це і як впливає на ринок',
      linkUkr: 'bitcoin-etf',
      imgUkr: '/assets/img/content/bitcoinetf.webp',
      titleRus: 'Bitcoin-ETF: что это и как влияет на рынок',
      titleEn: 'Bitcoin ETF: What It Is and How It Affects the Market',
      descrUkr:
        'Що таке Bitcoin-ETF, як він працює, чим зручний інвесторам і як притоки у спотові ETF впливають на ринок криптовалют.',
      descrEn:
        'What a Bitcoin ETF is, how it works, why it suits investors and how inflows into spot ETFs affect the cryptocurrency market.',
      descrRus:
        'Что такое Bitcoin-ETF, как он работает, чем удобен инвесторам и как притоки в спотовые ETF влияют на рынок криптовалют.',
      realTitleRus: 'Bitcoin-ETF: что это и как влияет на рынок | ArapovTrade',
      realTitleUkr: 'Bitcoin-ETF: що це і як впливає на ринок | ArapovTrade',
      realTitleEn:
        'Bitcoin ETF: What It Is and How It Affects the Market | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 34,
    },
    {
      titleUkr: 'DeFi: децентралізовані фінанси',
      linkUkr: 'defi',
      imgUkr: '/assets/img/content/defi.jpeg',
      titleRus: 'DeFi: децентрализованные финансы',
      titleEn: 'DeFi: Decentralized Finance',
      descrUkr:
        'Що таке DeFi, як працюють обмін, кредити й стейкінг без банків на смартконтрактах і які ризики — від дір у коді до втрати коштів — тут реальні.',
      descrEn:
        'What DeFi is, how swaps, loans and staking work without banks on smart contracts and what risks, from code holes to lost funds, are real here.',
      descrRus:
        'Что такое DeFi, как работают обмен, кредиты и стейкинг без банков на смарт-контрактах и какие риски — от дыр в коде до потери средств — тут реальны.',
      realTitleRus: 'DeFi: децентрализованные финансы | ArapovTrade',
      realTitleUkr: 'DeFi: децентралізовані фінанси | ArapovTrade',
      realTitleEn: 'DeFi: Decentralized Finance | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 35,
    },
    {
      titleUkr: 'Ethereum: що це і як працює',
      linkUkr: 'ethereum-guide',
      imgUkr: '/assets/img/content/ethereum.webp',
      titleRus: 'Ethereum: что это и как работает',
      titleEn: 'Ethereum: What It Is and How It Works',
      descrUkr:
        'Що таке Ethereum, як працюють смартконтракти та dApps, чим ETH відрізняється від біткоїна і які перспективи у мережі.',
      descrEn:
        'What Ethereum is, how smart contracts and dApps work, how ETH differs from bitcoin and what prospects the network has.',
      descrRus:
        'Что такое Ethereum, как работают смарт-контракты и dApps, чем ETH отличается от биткоина и какие перспективы у сети.',
      realTitleRus: 'Ethereum: что это и как работает | ArapovTrade',
      realTitleUkr: 'Ethereum: що це і як працює | ArapovTrade',
      realTitleEn: 'Ethereum: What It Is and How It Works | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 36,
    },
    {
      titleUkr: 'Solana (SOL): гайд по криптовалюті',
      linkUkr: 'solana-guide',
      imgUkr: '/assets/img/content/sol1.jpg',
      titleRus: 'Solana (SOL): гайд по криптовалюте',
      titleEn: 'Solana (SOL): Cryptocurrency Guide',
      descrUkr:
        'Що таке Solana, як влаштований блокчейн SOL, його екосистема DeFi і NFT, переваги швидкості та ризики для трейдерів та інвесторів.',
      descrEn:
        'What Solana is, how the SOL blockchain works, its DeFi and NFT ecosystem, the speed advantages and the risks for traders and investors.',
      descrRus:
        'Что такое Solana, как устроен блокчейн SOL, его экосистема DeFi и NFT, преимущества скорости и риски для трейдеров и инвесторов.',
      realTitleRus: 'Solana (SOL): гайд по криптовалюте | ArapovTrade',
      realTitleUkr: 'Solana (SOL): гайд по криптовалюті | ArapovTrade',
      realTitleEn: 'Solana (SOL): Cryptocurrency Guide | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 37,
    },
    {
      titleUkr: 'XRP (Ripple): що це і як працює',
      linkUkr: 'xrp-ripple',
      imgUkr: '/assets/img/content/XRP2.jpg',
      titleRus: 'Что такое XRP и чем он отличается от Ripple',
      titleEn: 'What is XRP, and how does it differ from Ripple?',
      descrUkr:
        'Що таке XRP і мережа XRP Ledger, як працюють транскордонні платежі, вплив судової справи SEC та ризики для трейдерів.',
      descrEn:
        'What XRP and the XRP Ledger are, how cross-border payments work, the impact of the SEC case and the risks for traders.',
      descrRus:
        'Что такое XRP и сеть XRP Ledger, как работают трансграничные платежи, влияние судебного дела SEC и риски для трейдеров.',
      realTitleRus: 'XRP (Ripple): что это и как работает | ArapovTrade',
      realTitleUkr: 'XRP (Ripple): що це і як працює | ArapovTrade',
      realTitleEn: 'XRP (Ripple): What It Is and How It Works | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 38,
    },

    // {
    //   titleUkr: 'Аналіз ринку криптовалют',
    //   linkUkr: 'crypto-market-analysis',
    //   imgUkr: '/assets/img/content/cryptomarketanalysis.png',
    //   titleRus: 'Анализ рынка криптовалют',
    //   titleEn: 'Cryptocurrency Market Analysis',
    //   descrUkr:
    //     'Як аналізувати ринок криптовалют: попит і пропозиція, домінація, цикли та ончейн-дані. Підходи до аналізу для трейдерів та інвесторів.',
    //   descrEn:
    //     'How to analyze the crypto market: supply and demand, dominance, cycles and on-chain data. Analysis approaches for traders and investors.',
    //   descrRus:
    //     'Как анализировать рынок криптовалют: спрос и предложение, доминация, циклы и ончейн-данные. Подходы к анализу для трейдеров и инвесторов.',
    //   realTitleRus: 'Анализ рынка криптовалют | ArapovTrade',
    //   realTitleUkr: 'Аналіз ринку криптовалют | ArapovTrade',
    //   realTitleEn: 'Cryptocurrency Market Analysis | ArapovTrade',
    //   groupsRus: ['Криптовалюта'],
    //   groupsUkr: ['Криптовалюта'],
    //   groupsEng: ['Cryptocurrency'],
    //   id: 40,
    // },
    {
      titleUkr: 'Домінація біткоїна (BTC.D)',
      linkUkr: 'bitcoin-dominance',
      imgUkr: '/assets/img/content/bitcoin_dominance_1.png',
      titleRus: 'Доминация биткоина (BTC.D)',
      titleEn: 'Bitcoin Dominance (BTC.D)',
      descrUkr:
        'Що таке домінація біткоїна (BTC.D), навіщо стежити за цим показником і як домінування BTC впливає на ринок і альткоїни.',
      descrEn:
        'What Bitcoin dominance (BTC.D) is, why to track this metric and how BTC dominance affects the market and altcoins.',
      descrRus:
        'Что такое доминация биткоина (BTC.D), зачем следить за этим показателем и как доминирование BTC влияет на рынок и альткоины.',
      realTitleRus: 'Доминация биткоина (BTC.D) | ArapovTrade',
      realTitleUkr: 'Домінація біткоїна (BTC.D) | ArapovTrade',
      realTitleEn: 'Bitcoin Dominance (BTC.D) | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 41,
    },
    {
      titleUkr: 'Арбітраж криптовалют',
      linkUkr: 'crypto-arbitrage',
      imgUkr: '/assets/img/content/cryptoarbitrage.webp',
      titleRus: 'Арбитраж криптовалют',
      titleEn: 'Crypto Arbitrage',
      descrUkr:
        'Що таке арбітраж криптовалют, як заробляють на різниці цін між біржами, які види арбітражу бувають і де приховані ризики.',
      descrEn:
        'What crypto arbitrage is, how people earn on price differences between exchanges, what types of arbitrage exist and where the risks hide.',
      descrRus:
        'Что такое арбитраж криптовалют, как зарабатывают на разнице цен между биржами, какие виды арбитража бывают и где скрыты риски.',
      realTitleRus: 'Арбитраж криптовалют | ArapovTrade',
      realTitleUkr: 'Арбітраж криптовалют | ArapovTrade',
      realTitleEn: 'Crypto Arbitrage | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 42,
    },
    // {
    //   titleUkr: 'Маркет-мейкери на ринку криптовалют',
    //   linkUkr: 'crypto-market-makers',
    //   imgUkr: '/assets/img/content/cryptommakers.webp',
    //   titleRus: 'Маркет-мейкеры на рынке криптовалют',
    //   titleEn: 'Market Makers in the Crypto Market',
    //   descrUkr:
    //     'Хто такі маркет-мейкери в крипті, як вони забезпечують ліквідність і стабілізують ціну і як їхні дії впливають на ринок.',
    //   descrEn:
    //     'Who market makers are in crypto, how they provide liquidity and stabilize price and how their actions affect the market.',
    //   descrRus:
    //     'Кто такие маркет-мейкеры в крипте, как они обеспечивают ликвидность и стабилизируют цену и как их действия влияют на рынок.',
    //   realTitleRus: 'Маркет-мейкеры на рынке криптовалют | ArapovTrade',
    //   realTitleUkr: 'Маркет-мейкери на ринку криптовалют | ArapovTrade',
    //   realTitleEn: 'Market Makers in the Crypto Market | ArapovTrade',
    //   groupsRus: ['Криптовалюта'],
    //   groupsUkr: ['Криптовалюта'],
    //   groupsEng: ['Cryptocurrency'],
    //   id: 43,
    // },
    {
      titleUkr: 'Мемкоїни: випуск, продаж і ризик втрати коштів',
      linkUkr: 'memecoins',
      imgUkr: '/assets/img/content/memecoins.jpeg',
      titleRus: 'Мемкоины: что это и почему это казино',
      titleEn: 'Memecoins: What They Are and Why It’s a Casino',
      descrUkr:
        'Що таке мемкоїни, на чому тримається їхня ціна, чому це чиста спекуляція на хайпі і як не лишитися зі знеціненим токеном на руках.',
      descrEn:
        'What memecoins are, what holds their price up, why it is pure speculation on hype and how not to be left holding a worthless token.',
      descrRus:
        'Что такое мемкоины, на чём держится их цена, почему это чистая спекуляция на хайпе и как не остаться с обесценившимся токеном на руках.',
      realTitleRus: 'Мемкоины: что это и почему это казино | ArapovTrade',
      realTitleUkr: 'Мемкоїни: що це і чому це казино | ArapovTrade',
      realTitleEn:
        'Memecoins: What They Are and Why It’s a Casino | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 44,
    },
    {
      titleUkr: 'Криптостейкінг: переваги та ризики',
      linkUkr: 'crypto-staking',
      imgUkr: '/assets/img/content/cryptostaking.webp',
      titleRus: 'Криптостейкинг: преимущества и риски',
      titleEn: 'Crypto Staking: Advantages and Risks',
      descrUkr:
        'Що таке стейкінг криптовалюти, як заробляти на блокуванні монет, яка дохідність реальна і які ризики у стейкінгу.',
      descrEn:
        'What cryptocurrency staking is, how to earn by locking coins, what yield is realistic and what risks staking carries.',
      descrRus:
        'Что такое стейкинг криптовалюты, как зарабатывать на блокировке монет, какая доходность реальна и какие риски у стейкинга.',
      realTitleRus: 'Криптостейкинг: преимущества и риски | ArapovTrade',
      realTitleUkr: 'Криптостейкінг: переваги та ризики | ArapovTrade',
      realTitleEn: 'Crypto Staking: Advantages and Risks | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 45,
    },
    {
      titleUkr: 'Токеноміка: як оцінити криптопроєкт',
      linkUkr: 'tokenomics',
      imgUkr: '/assets/img/content/tokenomics.jpeg',
      titleRus: 'Токеномика: как оценить криптопроект',
      titleEn: 'Tokenomics: How to Assess a Crypto Project',
      descrUkr:
        'Що таке токеноміка, як розподіл монет, емісія й розблокування впливають на ціну і чому за нею видно ризик обвалу ще до купівлі токена.',
      descrEn:
        'What tokenomics is, how coin distribution, issuance and unlocks affect price and why it reveals crash risk before you even buy a token.',
      descrRus:
        'Что такое токеномика, как распределение монет, эмиссия и разблокировки влияют на цену и почему по ней виден риск обвала ещё до покупки токена.',
      realTitleRus: 'Токеномика: как оценить криптопроект | ArapovTrade',
      realTitleUkr: 'Токеноміка: як оцінити криптопроєкт | ArapovTrade',
      realTitleEn: 'Tokenomics: How to Assess a Crypto Project | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 46,
    },
    {
      titleUkr: 'Халвінг біткоїна: що це',
      linkUkr: 'bitcoin-halving',
      imgUkr: '/assets/img/content/halving.webp',
      titleRus: 'Халвинг биткоина: что это',
      titleEn: 'Bitcoin Halving: What It Is',
      descrUkr:
        'Що таке халвінг біткоїна, коли він відбувається, як скорочення винагороди впливає на емісію і чому ця подія важлива для майнерів та інвесторів.',
      descrEn:
        'What Bitcoin halving is, when it happens, how the reward cut affects supply and why this event matters to miners and investors.',
      descrRus:
        'Что такое халвинг биткоина, когда он происходит, как сокращение награды влияет на эмиссию и почему это событие важно для майнеров и инвесторов.',
      realTitleRus: 'Халвинг биткоина: что это | ArapovTrade',
      realTitleUkr: 'Халвінг біткоїна: що це | ArapovTrade',
      realTitleEn: 'Bitcoin Halving: What It Is | ArapovTrade',
      groupsRus: ['Криптовалюта'],
      groupsUkr: ['Криптовалюта'],
      groupsEng: ['Cryptocurrency'],
      id: 47,
    },
    {
      titleUkr: 'Як працює біржа',
      linkUkr: 'how-exchange-works',
      imgUkr: '/assets/img/content/how-exchange-works.jpeg',
      titleRus: 'Как работает биржа',
      titleEn: 'How an Exchange Works',
      descrUkr:
        'Що таке біржа, які бувають види та функції, як влаштовані торги і чим біржовий ринок відрізняється від позабіржового. Гайд для новачка.',
      descrEn:
        'What an exchange is, its types and functions, how trading is organized and how the exchange market differs from OTC. A guide for beginners.',
      descrRus:
        'Что такое биржа, какие бывают виды и функции, как устроены торги и чем биржевой рынок отличается от внебиржевого. Гайд для новичка.',
      realTitleRus: 'Как работает биржа | ArapovTrade',
      realTitleUkr: 'Як працює біржа | ArapovTrade',
      realTitleEn: 'How an Exchange Works | ArapovTrade',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 48,
    },
    {
      titleUkr: 'Мікроструктура ринку: стакан і стрічка',
      linkUkr: 'market-microstructure',
      imgUkr: '/assets/img/content/stockorderbook.png',
      titleRus: 'Микроструктура рынка: стакан и лента',
      titleEn: 'Market Microstructure: Order Book and Tape',
      descrUkr:
        'Як влаштована мікроструктура ринку: біржовий стакан, стрічка принтів, ліквідність та айсберг-ордери. Як читати потік заявок і угод.',
      descrEn:
        'How market microstructure works: the order book, the tape, liquidity and iceberg orders. How to read the flow of orders and trades.',
      descrRus:
        'Как устроена микроструктура рынка: биржевой стакан, лента принтов, ликвидность и айсберг-ордера. Как читать поток заявок и сделок.',
      realTitleRus: 'Микроструктура рынка: стакан и лента | ArapovTrade',
      realTitleUkr: 'Мікроструктура ринку: стакан і стрічка | ArapovTrade',
      realTitleEn: 'Market Microstructure: Order Book and Tape | ArapovTrade',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 49,
    },
    {
      titleUkr: 'Види ордерів на біржі',
      linkUkr: 'order-types',
      imgUkr: '/assets/img/content/ordertypes.webp',
      titleRus: 'Виды ордеров на бирже',
      titleEn: 'Types of Orders on the Exchange',
      descrUkr:
        'Види ордерів на біржі: ринковий, лімітний, стоп і стоп-лімітний. Чим відрізняються, коли застосовувати і як вони виконуються.',
      descrEn:
        'Types of orders on the exchange: market, limit, stop and stop-limit. How they differ, when to use them and how they get filled.',
      descrRus:
        'Виды ордеров на бирже: рыночный, лимитный, стоп и стоп-лимитный. Чем отличаются, когда применять и как они исполняются.',
      realTitleRus: 'Виды ордеров на бирже | ArapovTrade',
      realTitleUkr: 'Види ордерів на біржі | ArapovTrade',
      realTitleEn: 'Types of Orders on the Exchange | ArapovTrade',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 50,
    },
    {
      titleUkr: 'Ринок Forex: як працює та як торгувати',
      linkUkr: 'forex-guide',
      imgUkr: '/assets/img/content/ForexMarket.webp',
      titleRus: 'Рынок Forex: как работает и как торговать',
      titleEn: 'Forex Market: How It Works and How to Trade',
      descrUkr:
        'Що таке ринок Forex, хто його учасники, як влаштовані валютні пари та торгові сесії і з чого почати торгівлю валютою.',
      descrEn:
        'What the Forex market is, who its participants are, how currency pairs and trading sessions work and how to start trading currencies.',
      descrRus:
        'Что такое рынок Forex, кто его участники, как устроены валютные пары и торговые сессии и с чего начать торговлю валютой.',
      realTitleRus: 'Рынок Forex: как работает и как торговать | ArapovTrade',
      realTitleUkr: 'Ринок Forex: як працює та як торгувати | ArapovTrade',
      realTitleEn: 'Forex Market: How It Works and How to Trade | ArapovTrade',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 51,
    },
    {
      titleUkr: 'Чи можна залишати угоду відкритою на ніч і на вихідні?',
      linkUkr: 'holding-trades-overnight-and-over-the-weekend',
      imgUkr: '/assets/img/content/holding-trades-overnight.webp',
      titleRus: 'Можно ли оставлять сделку открытой на ночь и на выходные?',
      titleEn: 'Can You Hold a Trade Overnight or Over the Weekend?',
      descrUkr:
        'Що перевірити перед закриттям торгів? На прикладі 12 акцій розберемо, як геп впливає на збиток, коли спрацює стоп і скільки коштує перенесення позиції.',
      descrEn:
        'Can you leave a trade open over the weekend? See how a price gap affects a stop-loss, compare outcomes for 12 shares and check overnight charges.',
      descrRus:
        'Что проверить перед закрытием торгов? На примере 12 акций разберём, как гэп влияет на убыток, когда сработает стоп и сколько стоит перенос позиции.',
      realTitleRus: 'Можно ли оставлять сделку на ночь и на выходные?',
      realTitleUkr: 'Чи можна залишати угоду на ніч і на вихідні?',
      realTitleEn: 'Can You Hold a Trade Overnight or Over the Weekend?',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 94,
    },
    {
      titleUkr: 'Чому спрацював стоп-лос, хоча ціна на графіку не дійшла до нього?',
      linkUkr: 'stop-loss-bid-ask',
      imgUkr: '/assets/img/content/bid-ask-stop-loss.webp',
      titleRus: 'Почему сработал стоп-лосс, хотя на графике цена до него не дошла?',
      titleEn: 'Why did my stop-loss trigger when the chart never reached it?',
      descrUkr:
        'На графіку EUR/USD порівняйте ціни Bid і Ask. Дізнайтеся, як перевірити спрацювання стопа в MetaTrader 5 та відрізнити спред від прослизання.',
      descrEn:
        'See how the Ask triggered a stop at 1.1050 while the Bid was 1.1048. Check the spread and slippage using tick history in MetaTrader 5.',
      descrRus:
        'Сравните цены Bid и Ask на графике EUR/USD. Узнайте, как проверить срабатывание стоп-лосса в MetaTrader 5 и отличить спред от проскальзывания.',
      realTitleRus: 'Почему сработал стоп-лосс без касания цены на графике?',
      realTitleUkr: 'Чому спрацював стоп-лос у MetaTrader 5? Ціни Bid і Ask',
      realTitleEn: 'Why did my stop-loss trigger? Bid and Ask in MetaTrader 5',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 98,
    },
    {
      titleUkr: 'Деривативи, ф’ючерси та спот',
      linkUkr: 'derivatives-futures-spot',
      imgUkr: '/assets/img/content/derivatives-futures-spot.jpeg',
      titleRus: 'Деривативы, фьючерсы и спот',
      titleEn: 'Derivatives, Futures and Spot',
      descrUkr:
        'Що таке деривативи, чим ф’ючерси та опціони відрізняються від споту, як працює плече і який інструмент обрати новачку.',
      descrEn:
        'What derivatives are, how futures and options differ from spot, how leverage works and which instrument a beginner should choose.',
      descrRus:
        'Что такое деривативы, чем фьючерсы и опционы отличаются от спота, как работает плечо и какой инструмент выбрать новичку.',
      realTitleRus: 'Деривативы, фьючерсы и спот | ArapovTrade',
      realTitleUkr: 'Деривативи, ф’ючерси та спот | ArapovTrade',
      realTitleEn: 'Derivatives, Futures and Spot | ArapovTrade',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 52,
    },
    {
      titleUkr: 'Трейдер та інвестор: у чому різниця',
      linkUkr: 'trading-vs-investing',
      imgUkr: '/assets/img/content/tradingandinvestments.webp',
      titleRus: 'Трейдер и инвестор: в чём разница',
      titleEn: 'Trader vs Investor: What’s the Difference?',
      descrUkr:
        'Чим трейдер відрізняється від інвестора, що краще — трейдинг чи інвестиції, у чому різниця в горизонті, ризиках і підході до ринку.',
      descrEn:
        'How a trader differs from an investor, what is better, trading or investing, and how they differ in horizon, risk and approach to the market.',
      descrRus:
        'Чем трейдер отличается от инвестора, что лучше — трейдинг или инвестиции, в чём разница в горизонте, рисках и подходе к рынку.',
      realTitleRus: 'Трейдер и инвестор: в чём разница | ArapovTrade',
      realTitleUkr: 'Трейдер та інвестор: у чому різниця | ArapovTrade',
      realTitleEn: 'Trader vs Investor: What’s the Difference? | ArapovTrade',
      groupsRus: ['Словарь трейдера'],
      groupsUkr: ['Словник трейдера'],
      groupsEng: ['Trader’s Dictionary'],
      id: 53,
    },
    {
      titleUkr: 'Концепція Smart Money (SMC)',
      linkUkr: 'smart-money-guide',
      imgUkr: '/assets/img/content/smartmoneyconceptsguide.webp',
      titleRus: 'Концепция Smart Money (SMC)',
      titleEn: 'Smart Money Concepts (SMC)',
      descrUkr:
        'Що таке Smart Money Concept: структура ринку, ліквідність, Order Blocks і FVG. Як торгують великі гравці і як читати їхні сліди.',
      descrEn:
        'What the Smart Money Concept is: market structure, liquidity, Order Blocks and FVG. How big players trade and how to read their footprints.',
      descrRus:
        'Что такое Smart Money Concept: структура рынка, ликвидность, Order Blocks и FVG. Как торгуют крупные игроки и как читать их следы.',
      realTitleRus: 'Концепция Smart Money (SMC) | ArapovTrade',
      realTitleUkr: 'Концепція Smart Money (SMC) | ArapovTrade',
      realTitleEn: 'Smart Money Concept (SMC) | ArapovTrade',
      groupsRus: ['Концепция Смарт Мани'],
      groupsUkr: ['Концепція Смарт Мані'],
      groupsEng: ['Smart Money Concept'],
      id: 54,
    },
    {
      titleUkr: 'Імбаланс і FVG (Fair Value Gap)',
      linkUkr: 'imbalance-fvg',
      imgUkr: '/assets/img/content/imbalanceandfvg.png',
      imgUk: '/assets/img/content/imbalanceandfvg-en.png',
      imgEn: '/assets/img/content/imbalanceandfvg-en.png',
      titleRus: 'Имбаланс и FVG (Fair Value Gap)',
      titleEn: 'Imbalance and FVG (Fair Value Gap)',
      descrUkr:
        'Що таке імбаланс і FVG (Fair Value Gap), як знаходити зони неефективності на графіку і чому ціна часто повертається їх закривати.',
      descrEn:
        'What imbalance and FVG (Fair Value Gap) are, how to find inefficiency zones on the chart and why price often returns to fill them.',
      descrRus:
        'Что такое имбаланс и FVG (Fair Value Gap), как находить зоны неэффективности на графике и почему цена часто возвращается их закрывать.',
      realTitleRus: 'Имбаланс и FVG (Fair Value Gap) | ArapovTrade',
      realTitleUkr: 'Імбаланс і FVG (Fair Value Gap) | ArapovTrade',
      realTitleEn: 'Imbalance and FVG (Fair Value Gap) | ArapovTrade',
      groupsRus: ['Концепция Смарт Мани'],
      groupsUkr: ['Концепція Смарт Мані'],
      groupsEng: ['Smart Money Concept'],
      id: 55,
    },
    {
      titleUkr: 'Ордер-блок (Order Block) у трейдингу',
      linkUkr: 'order-block',
      imgUkr: '/assets/img/content/orderblockintrading.webp',
      titleRus: 'Ордер-блок (Order Block) в трейдинге',
      titleEn: 'Order Block in Trading',
      descrUkr:
        'Що таке ордер-блок, як визначити зону, де набирав позицію великий гравець, які бувають види Order Block і як їх торгувати.',
      descrEn:
        'What an order block is, how to spot the zone where a big player built a position, what types of Order Block exist and how to trade them.',
      descrRus:
        'Что такое ордер-блок, как определить зону, где набирал позицию крупный игрок, какие бывают виды Order Block и как их торговать.',
      realTitleRus: 'Ордер-блок (Order Block) в трейдинге | ArapovTrade',
      realTitleUkr: 'Ордер-блок (Order Block) у трейдингу | ArapovTrade',
      realTitleEn: 'Order Block in Trading | ArapovTrade',
      groupsRus: ['Концепция Смарт Мани'],
      groupsUkr: ['Концепція Смарт Мані'],
      groupsEng: ['Smart Money Concept'],
      id: 56,
    },
    {
      titleUkr: 'Спрацював стоп, а ціна розвернулася. Чи варто входити знову?',
      linkUkr: 're-entering-a-trade-after-a-stop-loss',
      imgUkr: '/assets/img/content/reentry-after-stop-loss.webp',
      titleRus: 'Выбило по стопу, а цена развернулась. Стоит ли входить снова?',
      titleEn: 'My stop triggered and the price reversed. Should I buy again?',
      descrUkr:
        'Акція повернулася до ціни купівлі після стопа. Перевірте сигнал для повторного входу, розмір позиції та співвідношення ризику й прибутку.',
      descrEn:
        'A stock returns to $31 after your stop triggers at $29. Check the new signal, daily loss limit and potential reward before buying again.',
      descrRus:
        'Цена вернулась к точке входа после стопа. На примере сделки с акциями проверяем сигнал, считаем риск и сравниваем цели для повторной покупки.',
      realTitleRus: 'Стоит ли снова входить в сделку после стоп-лосса?',
      realTitleUkr: 'Чи варто знову входити в угоду після стопа?',
      realTitleEn: 'Should You Re-Enter a Trade After a Stop-Loss?',
      groupsRus: ['Концепция Смарт Мани'],
      groupsUkr: ['Концепція Смарт Мані'],
      groupsEng: ['Smart Money Concept'],
      id: 100,
    },
    {
      titleUkr: 'Пули ліквідності: що це і як працюють',
      linkUkr: 'liquidity-pools',
      imgUkr: '/assets/img/content/liquiditypools.png',
      titleRus: 'Пулы ликвидности: что это и как работают',
      titleEn: 'Liquidity Pools: What They Are and How They Work',
      descrUkr:
        'Що таке пули ліквідності, як Smart Money знаходять ліквідність за рівнями і використовують приховані зони для маніпуляції ціною.',
      descrEn:
        'What liquidity pools are, how Smart Money finds liquidity beyond levels and uses hidden zones to manipulate price.',
      descrRus:
        'Что такое пулы ликвидности, как Smart Money находят ликвидность за уровнями и используют скрытые зоны для манипуляции ценой.',
      realTitleRus: 'Пулы ликвидности: что это и как работают | ArapovTrade',
      realTitleUkr: 'Пули ліквідності: що це і як працюють | ArapovTrade',
      realTitleEn:
        'Liquidity Pools: What They Are and How They Work | ArapovTrade',
      groupsRus: ['Концепция Смарт Мани'],
      groupsUkr: ['Концепція Смарт Мані'],
      groupsEng: ['Smart Money Concept'],
      id: 57,
    },
    {
      titleUkr: 'Фундаментальний аналіз ринку',
      linkUkr: 'fundamental-analysis',
      imgUkr: '/assets/img/content/fundamentalanalysis.webp',
      titleRus: 'Фундаментальный анализ рынка',
      titleEn: 'Fundamental Market Analysis',
      descrUkr:
        'Основи фундаментального аналізу: економічні показники, ставки центробанків, новини і як вони впливають на ринок та валютні курси.',
      descrEn:
        'The basics of fundamental analysis: economic indicators, central bank rates, news and how they affect the market and exchange rates.',
      descrRus:
        'Основы фундаментального анализа: экономические показатели, ставки центробанков, новости и как они влияют на рынок и валютные курсы.',
      realTitleRus: 'Фундаментальный анализ рынка | ArapovTrade',
      realTitleUkr: 'Фундаментальний аналіз ринку | ArapovTrade',
      realTitleEn: 'Fundamental Market Analysis | ArapovTrade',
      groupsRus: ['Фундаментальный анализ'],
      groupsUkr: ['Фундаментальний аналіз'],
      groupsEng: ['Fundamental Analysis'],
      id: 58,
    },
    {
      titleUkr: 'Торгівля активами: золото, нафта, індекси',
      linkUkr: 'assets-trading',
      imgUkr: '/assets/img/content/goldtrading1.jpeg',
      titleRus: 'Торговля активами: золото, нефть, индексы',
      titleEn: 'Trading Assets: Gold, Oil, Indices',
      descrUkr:
        'Як торгувати золотом, нафтою та фондовими індексами: фундаментальні драйвери, особливості інструментів і підходи до аналізу.',
      descrEn:
        'How to trade gold, oil and stock indices: the fundamental drivers, the features of each instrument and approaches to analysis.',
      descrRus:
        'Как торговать золотом, нефтью и фондовыми индексами: фундаментальные драйверы, особенности инструментов и подходы к анализу.',
      realTitleRus: 'Торговля активами: золото, нефть, индексы | ArapovTrade',
      realTitleUkr: 'Торгівля активами: золото, нафта, індекси | ArapovTrade',
      realTitleEn: 'Trading Assets: Gold, Oil, Indices | ArapovTrade',
      groupsRus: ['Фундаментальный анализ'],
      groupsUkr: ['Фундаментальний аналіз'],
      groupsEng: ['Fundamental Analysis'],
      id: 59,
    },
    {
      titleUkr: 'Облігації: купон, номінал, дохідність',
      linkUkr: 'bonds-guide',
      imgUkr: '/assets/img/content/bonds-guide.jpeg',
      titleRus: 'Облигации: купон, номинал, доходность',
      titleEn: 'Bonds: Coupon, Face Value, Yield',
      descrUkr:
        'Що таке облігації простими словами, як працюють купон, номінал і дохідність, які бувають види і наскільки вони надійні для інвестора.',
      descrEn:
        'What bonds are in simple terms, how coupon, face value and yield work, what types exist and how reliable they are for an investor.',
      descrRus:
        'Что такое облигации простыми словами, как работают купон, номинал и доходность, какие бывают виды и насколько они надёжны для инвестора.',
      realTitleRus: 'Облигации: купон, номинал, доходность | ArapovTrade',
      realTitleUkr: 'Облігації: купон, номінал, дохідність | ArapovTrade',
      realTitleEn: 'Bonds: Coupon, Face Value, Yield | ArapovTrade',
      groupsRus: ['Фундаментальный анализ'],
      groupsUkr: ['Фундаментальний аналіз'],
      groupsEng: ['Fundamental Analysis'],
      id: 60,
    },
    {
      titleUkr: 'Об’ємний аналіз ринку',
      linkUkr: 'volume-analysis',
      imgUkr: '/assets/img/content/volmarketanalisys.webp',
      titleRus: 'Объёмный анализ рынка',
      titleEn: 'Market Volume Analysis',
      descrUkr:
        'Як працює об’ємний аналіз ринку: профіль обсягу, кластери, дельта і чому обсяг — первинна причина руху ціни.',
      descrEn:
        'How market volume analysis works: volume profile, clusters, delta and why volume is the primary cause of price movement.',
      descrRus:
        'Как работает объёмный анализ рынка: профиль объёма, кластеры, дельта и почему объём — первичная причина движения цены.',
      realTitleRus: 'Объёмный анализ рынка | ArapovTrade',
      realTitleUkr: 'Об’ємний аналіз ринку | ArapovTrade',
      realTitleEn: 'Market Volume Analysis | ArapovTrade',
      groupsRus: ['Объемный анализ рынка'],
      groupsUkr: ['Об’ємний аналіз ринку'],
      groupsEng: ['Market Volume Analysis'],
      id: 61,
    },
    {
      titleUkr: 'Чому я купую на піку й продаю на дні? Що можна побачити за обсягами торгів?',
      linkUkr: 'why-traders-buy-high-and-sell-low',
      imgUkr: '/assets/img/content/price-and-volume-wyckoff.webp',
      titleRus: 'Почему я покупаю на пике и продаю на дне? Что можно увидеть по объёмам?',
      titleEn: 'Why do I buy at the top and sell at the bottom? What can volume tell me?',
      descrUkr:
        'Хто продає акції під час зростання й купує, коли ціна падає? На прикладі угоди за 60 і 47 доларів порівняємо обсяг та рух ціни за методом Вайкоффа.',
      descrEn:
        'You bought at $60 and sold at $47. Use the Wyckoff method to compare volume with price changes and see what you could have known at the time.',
      descrRus:
        'Кто продаёт акции на росте и покупает при падении? На примере сделки по 60 и 47 долларов разберём, как Вайкофф сравнивал объём и движение цены.',
      realTitleRus: 'Почему я покупаю на пике и продаю на дне? Анализ объёмов',
      realTitleUkr: 'Чому я купую на піку й продаю на дні? Аналіз обсягів',
      realTitleEn: 'Buying at the top and selling at the bottom explained',
      groupsRus: ['Объемный анализ рынка'],
      groupsUkr: ['Об’ємний аналіз ринку'],
      groupsEng: ['Market Volume Analysis'],
      id: 97,
    },
    {
      titleUkr: 'Метод Вайкоффа',
      linkUkr: 'wyckoff-method',
      imgUkr: '/assets/img/content/wyckoffmethod.webp',
      titleRus: 'Метод Вайкоффа',
      titleEn: 'Wyckoff Method',
      descrUkr:
        'Метод Вайкоффа: фази накопичення та розподілу, дії великих гравців і як об’ємний аналіз виявляє ключові рівні ринку.',
      descrEn:
        'The Wyckoff method: accumulation and distribution phases, the actions of big players and how volume analysis reveals key market levels.',
      descrRus:
        'Метод Вайкоффа: фазы накопления и распределения, действия крупных игроков и как объёмный анализ выявляет ключевые уровни рынка.',
      realTitleRus: 'Метод Вайкоффа | ArapovTrade',
      realTitleUkr: 'Метод Вайкоффа | ArapovTrade',
      realTitleEn: 'Wyckoff Method | ArapovTrade',
      groupsRus: ['Объемный анализ рынка'],
      groupsUkr: ['Об’ємний аналіз ринку'],
      groupsEng: ['Market Volume Analysis'],
      id: 62,
    },
    {
      titleUkr: 'Психологія трейдингу: як контролювати емоції',
      linkUkr: 'trading-psychology',
      imgUkr: '/assets/img/content/emotionsaffect44.webp',
      titleRus: 'Психология трейдинга: как контролировать эмоции',
      titleEn: 'Trading Psychology: How to Control Emotions',
      descrUkr:
        'Як емоції впливають на трейдинг: страх, жадібність, FOMO і тільт. Когнітивні викривлення і техніки, які допомагають торгувати за системою.',
      descrEn:
        'How emotions affect trading: fear, greed, FOMO and tilt. The cognitive biases and the techniques that help you trade by the system.',
      descrRus:
        'Как эмоции влияют на трейдинг: страх, жадность, FOMO и тильт. Когнитивные искажения и техники, которые помогают торговать по системе.',
      realTitleRus:
        'Психология трейдинга: как контролировать эмоции | ArapovTrade',
      realTitleUkr:
        'Психологія трейдингу: як контролювати емоції | ArapovTrade',
      realTitleEn: 'Trading Psychology: How to Control Emotions | ArapovTrade',
      groupsRus: ['Психология трейдинга'],
      groupsUkr: ['Психологія трейдингу'],
      groupsEng: ['Trading Psychology'],
      id: 63,
    },
    {
      titleUkr: 'Пів року торгую в мінус. Як зрозуміти, чи варто продовжувати?',
      linkUkr: 'should-i-keep-trading-after-six-months-of-losses',
      imgUkr: '/assets/img/content/trading-after-six-months.webp',
      titleRus: 'Полгода торгую в минус. Как понять, стоит ли продолжать?',
      titleEn: 'I’ve Been Losing Money for Six Months. Should I Keep Trading?',
      descrUkr:
        'Як оцінити свій прогрес за пів року торгівлі зі збитками? Порівняйте перші й останні угоди, знайдіть повторні помилки та вирішіть, коли зробити перерву.',
      descrEn:
        'Still losing money after six months of trading? Compare your trades, spot recurring mistakes and decide whether to keep practicing or take a break.',
      descrRus:
        'Как оценить прогресс, если полгода торгуете в минус? Сравните первые и последние сделки, найдите повторяющиеся ошибки и решите, когда стоит сделать перерыв.',
      realTitleRus: 'Полгода торгую в минус. Стоит ли продолжать?',
      realTitleUkr: 'Пів року торгую в мінус. Чи варто продовжувати?',
      realTitleEn: 'Six Months of Losses. Should I Keep Trading?',
      groupsRus: ['Психология трейдинга'],
      groupsUkr: ['Психологія трейдингу'],
      groupsEng: ['Trading Psychology'],
      id: 92,
    },
    {
      titleUkr: 'Що робити, якщо злив депозит у трейдингу?',
      linkUkr: 'what-to-do-if-you-blow-your-trading-account',
      imgUkr: '/assets/img/content/trading-account-loss.webp',
      titleRus: 'Что делать, если слил депозит в трейдинге?',
      titleEn: 'What to Do If You Blow Your Trading Account',
      descrUkr:
        'Втратили весь депозит? Дізнайтеся, як перевірити відкриті угоди й активні заявки, порахувати збитки та зупинитися, коли хочеться відігратися.',
      descrEn:
        'Lost all the money in your trading account? Check for open orders and debt, review your trades and learn how to stop chasing losses before you deposit more.',
      descrRus:
        'Потеряли весь депозит? Узнайте, как проверить открытые сделки и активные заявки, посчитать убытки и вовремя остановиться, если хочется отыграться.',
      realTitleRus: 'Что делать, если слил депозит в трейдинге?',
      realTitleUkr: 'Що робити, якщо злив депозит у трейдингу?',
      realTitleEn: 'What to Do If You Blow Your Trading Account',
      groupsRus: ['Психология трейдинга'],
      groupsUkr: ['Психологія трейдингу'],
      groupsEng: ['Trading Psychology'],
      id: 93,
    },
    {
      titleUkr: 'Чому я швидко забираю прибуток, а збиткову угоду тримаю до останнього?',
      linkUkr: 'why-traders-sell-winners-and-hold-losers',
      imgUkr: '/assets/img/content/selling-winners-holding-losers.webp',
      titleRus: 'Почему я быстро забираю прибыль, а убыточную сделку держу до последнего?',
      titleEn: 'Why do I take profits too early and hold on to losing trades?',
      descrUkr:
        'Чому ми поспішаємо забрати прибуток, а збиткову угоду тримаємо до останнього? На прикладі двох угод розберемо, як працює ефект диспозиції.',
      descrEn:
        'Two trades in the same stock show how the disposition effect can lead you to take a $12 profit early and let a $36 loss grow to $60.',
      descrRus:
        'Почему при прибыли хочется продать акции, а при убытке ждать? На примере двух сделок разберём эффект диспозиции и покажем, как проверить себя по журналу.',
      realTitleRus: 'Почему я рано забираю прибыль и долго держу убыток?',
      realTitleUkr: 'Чому я рано фіксую прибуток і довго тримаю збиткову угоду?',
      realTitleEn: 'Why traders sell winners early and hold on to losers',
      groupsRus: ['Психология трейдинга'],
      groupsUkr: ['Психологія трейдингу'],
      groupsEng: ['Trading Psychology'],
      id: 95,
    },
    {
      titleUkr: 'Як перестати відкривати зайві угоди й порушувати свій торговий план?',
      linkUkr: 'how-to-stop-overtrading',
      imgUkr: '/assets/img/content/overtrading-plan.webp',
      titleRus: 'Как перестать открывать лишние сделки и нарушать свой торговый план?',
      titleEn: 'How can I stop overtrading and stick to my trading plan?',
      descrUkr:
        'На прикладі трьох акцій розберемо, як дочекатися сигналу, не торгувати з нудьги й перевірити за журналом, скільки коштують зайві угоди.',
      descrEn:
        'Three stocks, two price alerts and a cutoff time show how to avoid rushed trades and use your journal to check whether you’re following your plan.',
      descrRus:
        'На примере трёх акций разберём, как дождаться сигнала, перестать торговать от скуки и проверить по журналу, сколько стоят сделки вне плана.',
      realTitleRus: 'Как перестать открывать лишние сделки в трейдинге?',
      realTitleUkr: 'Як уникати зайвих угод і дотримуватися торгового плану',
      realTitleEn: 'How to stop overtrading and stick to your plan',
      groupsRus: ['Психология трейдинга'],
      groupsUkr: ['Психологія трейдингу'],
      groupsEng: ['Trading Psychology'],
      id: 96,
    },
    {
      titleUkr: 'Усереднення та мартингейл у трейдингу',
      linkUkr: 'averaging-martingale',
      imgUkr: '/assets/img/content/averagingintrading.webp',
      titleRus: 'Усреднение и мартингейл в трейдинге',
      titleEn: 'Averaging and Martingale in Trading',
      descrUkr:
        'Що таке усереднення і метод мартінгейла, чому вони здаються вигідними і як саме зливають депозит новачків. Психологія і математика ризику.',
      descrEn:
        'What averaging and the martingale method are, why they look profitable and how exactly they drain a beginner’s deposit. The psychology and math of risk.',
      descrRus:
        'Что такое усреднение и метод мартингейла, почему они кажутся выгодными и как именно сливают депозит новичков. Психология и математика риска.',
      realTitleRus: 'Усреднение и мартингейл в трейдинге | ArapovTrade',
      realTitleUkr: 'Усереднення та мартингейл у трейдингу | ArapovTrade',
      realTitleEn: 'Averaging and Martingale in Trading | ArapovTrade',
      groupsRus: ['Психология трейдинга'],
      groupsUkr: ['Психологія трейдингу'],
      groupsEng: ['Trading Psychology'],
      id: 64,
    },
    {
      titleUkr: 'Стратегії трейдингу з нуля',
      linkUkr: 'practic',
      descrEn:
        'Self-study guide for trading by Igor Arapov: step-by-step course from scratch, real strategies and tips for a confident start in trading.',
      titleRus: 'Стратегия трейдинга для новичков',
      titleEn: 'Trading Strategy for Beginners',
      descrUkr:
        'Дізнайтесь практичні рекомендації з трейдингу: торгова система, точки входу, мані-менеджмент і ризики від ArapovTrade.',
      descrRus:
        'Узнайте, как построить торговую стратегию в трейдинге: правила входа и выхода, управление рисками, примеры систем для новичков и профи | Игорь Арапов',
      realTitleRus: 'Стратегия трейдинга для новичков | ArapovTrade',
      realTitleUkr: 'Стратегії трейдингу з нуля | ArapovTrade',
      realTitleEn: 'Trading Strategy for Beginners | ArapovTrade',
      imgUkr: '/assets/img/content/prakticuk.jpg',
      groupsRus: ['Практика и стратегии'],
      groupsUkr: ['Практика та стратегії'],
      groupsEng: ['Practice and Strategies'],
      id: 65,
    },
    {
      linkUkr: tradingViewRecordSlug,
      titleRus: record.ru.title,
      titleUkr: record.uk.title,
      titleEn: record.en.title,
      descrRus: record.ru.description,
      descrUkr: record.uk.description,
      descrEn: record.en.description,
      realTitleRus: record.ru.title,
      realTitleUkr: record.uk.title,
      realTitleEn: record.en.title,
      imgUkr: tradingViewRecordImage,
      groupsRus: ['Практика и стратегии'],
      groupsUkr: ['Практика та стратегії'],
      groupsEng: ['Practice and Strategies'],
      id: 103,
    },
    {
      linkUkr: 'trading-practice',
      titleRus: 'Практикум по трейдингу', titleUkr: 'Практикум з трейдингу', titleEn: 'Trading Practice Workshop',
      descrRus: '100 тематических заданий и тренажёров, 50 заданий и 64 вопроса маршрутов, 46 практических статей и торговый тренажёр на исторических графиках.',
      descrUkr: '100 тематичних завдань і тренажерів, 50 завдань і 64 запитання маршрутів, 46 практичних статей і торговий тренажер на історичних графіках.',
      descrEn: '100 topic-based exercises and trainers, 50 route exercises, 64 self-check questions, 46 practical articles and a historical-chart trading simulator.',
      realTitleRus: 'Практикум по трейдингу — ArapovTrade', realTitleUkr: 'Практикум з трейдингу — ArapovTrade', realTitleEn: 'Trading Practice Workshop — ArapovTrade',
      imgUkr: '/assets/img/content/trading-practice.webp',
      groupsRus: ['Практика и стратегии'], groupsUkr: ['Практика та стратегії'], groupsEng: ['Practice and Strategies'],
      id: 104,
    },
    {
      linkUkr: 'trading-strategies',
      titleRus: 'Торговые стратегии в трейдинге', titleUkr: 'Торгові стратегії в трейдингу', titleEn: 'Trading strategies',
      descrRus: '24 проверенные индикаторные стратегии: правила входа и выхода, реальные графики BTC/USD, годовые результаты сигналов и сделок. Сетки, мартингейл, торговые боты и ИИ.',
      descrUkr: '24 перевірені індикаторні стратегії: правила входу й виходу, реальні графіки BTC/USD, річні результати сигналів та угод. Сітки, мартингейл, торгові боти та ШІ.',
      descrEn: '24 tested indicator strategies: entry and exit rules, real BTC/USD charts, and annual signal and trade results. Trading grids, Martingale, bots and AI.',
      realTitleRus: 'Торговые стратегии в трейдинге — ArapovTrade', realTitleUkr: 'Торгові стратегії в трейдингу — ArapovTrade', realTitleEn: 'Trading strategies — ArapovTrade',
      imgUkr: '/assets/img/content/trading-strategies.webp',
      groupsRus: ['Практика и стратегии'], groupsUkr: ['Практика та стратегії'], groupsEng: ['Practice and Strategies'],
      id: 105,
    },

 








    

    {"linkUkr": "sma-trading-strategy", "id": 201, "imgUkr": "/assets/img/content/research-sma-cover.webp", "imgUk": "/assets/img/content/research-sma-cover.webp", "imgEn": "/assets/img/content/research-sma-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать скользящие средние SMA в трейдинге", "realTitleRus": "Как использовать скользящие средние SMA в трейдинге | ArapovTrade", "descrRus": "Проверим торговую систему на пересечении двух простых скользящих средних SMA. Сравним точки входа, выходы и итог трёх пар периодов на дневном графике BTC/USD.", "titleUkr": "Як використовувати ковзні середні SMA у трейдингу", "realTitleUkr": "Як використовувати ковзні середні SMA у трейдингу | ArapovTrade", "descrUkr": "Перевіримо торгову систему на перетині двох простих ковзних середніх SMA. Порівняємо точки входу, виходи та результат трьох пар періодів на денному графіку BTC/USD.", "titleEn": "How to Use SMA Moving Averages in Trading", "realTitleEn": "How to Use SMA Moving Averages in Trading | ArapovTrade", "descrEn": "We will test a trading system based on the crossover of two simple moving averages (SMAs). We compare entries, exits and the results of three period pairs on the daily BTC/USD chart."},
    {"linkUkr": "rsi-trading-strategy", "id": 202, "imgUkr": "/assets/img/content/research-rsi-cover.webp", "imgUk": "/assets/img/content/research-rsi-cover.webp", "imgEn": "/assets/img/content/research-rsi-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор RSI в трейдинге", "realTitleRus": "Как использовать индикатор RSI в трейдинге | ArapovTrade", "descrRus": "В торговой системе на RSI вход определяется пересечением уровней 30 и 70. По дневным свечам BTC/USD сравним, как период расчёта меняет время входа, длительность сделки и результат счёта.", "titleUkr": "Як використовувати індикатор RSI у трейдингу", "realTitleUkr": "Як використовувати індикатор RSI у трейдингу | ArapovTrade", "descrUkr": "У торговельній системі на основі RSI вхід визначається перетином рівнів 30 і 70. На денних свічках BTC/USD порівняємо, як період розрахунку змінює час входу, тривалість угоди та результат рахунку.", "titleEn": "How to Use RSI in Trading", "realTitleEn": "How to Use RSI in Trading | ArapovTrade", "descrEn": "In this RSI trading system, entries are based on crossings of the 30 and 70 levels. Using daily BTC/USD candles, we compare how the calculation period changes entry timing, trade duration and account performance."},
    {"linkUkr": "macd-trading-strategy", "id": 203, "imgUkr": "/assets/img/content/research-macd-cover.webp", "imgUk": "/assets/img/content/research-macd-cover.webp", "imgEn": "/assets/img/content/research-macd-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор MACD в трейдинге", "realTitleRus": "Как использовать индикатор MACD в трейдинге | ArapovTrade", "descrRus": "Проверим три настройки MACD с одним правилом: вход и выход по пересечению основной и сигнальной линий. Переход MACD через ноль не является условием этой системы. Дивергенции проверены отдельно.", "titleUkr": "Як використовувати індикатор MACD у трейдингу", "realTitleUkr": "Як використовувати індикатор MACD у трейдингу | ArapovTrade", "descrUkr": "Перевіримо три налаштування MACD з одним правилом: вхід і вихід за перетином основної та сигнальної ліній. Перетин MACD нуля не є умовою цієї системи. Дивергенції перевірено окремо.", "titleEn": "How to Use MACD in Trading", "realTitleEn": "How to Use MACD in Trading | ArapovTrade", "descrEn": "We will test three MACD settings with one rule: enter and exit when the main line crosses the signal line. MACD zero-line crossovers are not trade conditions in this system. Divergence is tested separately."},
    {"linkUkr": "bollinger-bands-trading-strategy", "id": 204, "imgUkr": "/assets/img/content/research-bb-cover.webp", "imgUk": "/assets/img/content/research-bb-cover.webp", "imgEn": "/assets/img/content/research-bb-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать полосы Боллинджера в трейдинге", "realTitleRus": "Как использовать полосы Боллинджера в трейдинге | ArapovTrade", "descrRus": "Полосы Боллинджера показывают положение цены относительно средней. В этой системе сделка открывается после возвращения цены внутрь полос. Сравним три варианта ширины на дневной истории BTC/USD.", "titleUkr": "Як використовувати смуги Боллінджера у трейдингу", "realTitleUkr": "Як використовувати смуги Боллінджера у трейдингу | ArapovTrade", "descrUkr": "Смуги Боллінджера показують положення ціни відносно ковзної середньої. У цій системі угода відкривається після повернення ціни всередину смуг. Порівняємо три варіанти ширини на денній історії BTC/USD.", "titleEn": "How to Use Bollinger Bands in Trading", "realTitleEn": "How to Use Bollinger Bands in Trading | ArapovTrade", "descrEn": "Bollinger Bands show where the price stands relative to its moving average. This system opens a trade when the price returns inside the bands. We compare three band widths using daily BTC/USD history."},
    {"linkUkr": "donchian-channel-trading-strategy", "id": 205, "imgUkr": "/assets/img/content/research-range-cover.webp", "imgUk": "/assets/img/content/research-range-cover.webp", "imgEn": "/assets/img/content/research-range-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать канал Дончиана в трейдинге", "realTitleRus": "Как использовать канал Дончиана в трейдинге | ArapovTrade", "descrRus": "Верхняя граница канала Дончиана соответствует максимуму заданного числа предыдущих свечей, нижняя — их минимуму. Сделка открывается после закрытия цены за границей канала. Проверим пробой при трёх длинах диапазона на дневной истории BTC/USD.", "titleUkr": "Як використовувати канал Дончіана у трейдингу", "realTitleUkr": "Як використовувати канал Дончіана у трейдингу | ArapovTrade", "descrUkr": "Верхня межа каналу Дончіана відповідає максимуму заданої кількості попередніх свічок, нижня — їхньому мінімуму. Угода відкривається після закриття ціни за межею каналу. Перевіримо пробій за трьох довжин діапазону на денній історії BTC/USD.", "titleEn": "How to Use Donchian Channel in Trading", "realTitleEn": "How to Use Donchian Channel in Trading | ArapovTrade", "descrEn": "The upper Donchian Channel boundary is the highest high of a specified number of previous candles; the lower boundary is the lowest low. A trade opens after the price closes beyond a channel boundary. We test breakouts with three channel lengths using daily BTC/USD history."},
    {"linkUkr": "ema-trading-strategy", "id": 206, "imgUkr": "/assets/img/content/research-ema-cover.webp", "imgUk": "/assets/img/content/research-ema-cover.webp", "imgEn": "/assets/img/content/research-ema-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор EMA в трейдинге", "realTitleRus": "Как использовать индикатор EMA в трейдинге | ArapovTrade", "descrRus": "Проверим пересечение двух экспоненциальных средних EMA как условие входа и выхода. Сопоставим число сделок, расходы и результат трёх пар периодов на дневных свечах BTC/USD.", "titleUkr": "Як використовувати індикатор EMA у трейдингу", "realTitleUkr": "Як використовувати індикатор EMA у трейдингу | ArapovTrade", "descrUkr": "Перевіримо перетин двох експоненційних ковзних середніх EMA як умову входу та виходу. Порівняємо кількість угод, витрати й результат трьох пар періодів на денних свічках BTC/USD.", "titleEn": "How to Use EMA in Trading", "realTitleEn": "How to Use EMA in Trading | ArapovTrade", "descrEn": "We will test the crossover of two exponential moving averages (EMAs) as an entry and exit condition. We compare trade counts, costs and the results of three period pairs on daily BTC/USD candles."},
    {"linkUkr": "stochastic-trading-strategy", "id": 207, "imgUkr": "/assets/img/content/research-stoch-cover.webp", "imgUk": "/assets/img/content/research-stoch-cover.webp", "imgEn": "/assets/img/content/research-stoch-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор Stochastic в трейдинге", "realTitleRus": "Как использовать индикатор Stochastic в трейдинге | ArapovTrade", "descrRus": "Стохастик показывает положение цены закрытия внутри недавнего диапазона. Торговая система строится на пересечении линией %K уровней 20 и 80. Проверим три периода расчёта на истории BTC/USD.", "titleUkr": "Як використовувати індикатор Stochastic у трейдингу", "realTitleUkr": "Як використовувати індикатор Stochastic у трейдингу | ArapovTrade", "descrUkr": "Стохастик показує положення ціни закриття в межах недавнього діапазону. Торгова система побудована на перетині лінією %K рівнів 20 та 80. Перевіримо три періоди розрахунку на історії BTC/USD.", "titleEn": "How to Use Stochastic in Trading", "realTitleEn": "How to Use Stochastic in Trading | ArapovTrade", "descrEn": "Stochastic shows where the closing price sits within its recent range. This trading system uses the %K line crossing levels 20 and 80. We will test three calculation periods on historical BTC/USD data."},
    {"linkUkr": "cci-trading-strategy", "id": 208, "imgUkr": "/assets/img/content/research-cci-cover.webp", "imgUk": "/assets/img/content/research-cci-cover.webp", "imgEn": "/assets/img/content/research-cci-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор CCI в трейдинге", "realTitleRus": "Как использовать индикатор CCI в трейдинге | ArapovTrade", "descrRus": "CCI рассчитывает отклонение типичной цены от средней. Для входа в сделку будем проверять возврат индикатора через уровни −100 и +100; в исследовании меняется длина расчётного окна.", "titleUkr": "Як використовувати індикатор CCI у трейдингу", "realTitleUkr": "Як використовувати індикатор CCI у трейдингу | ArapovTrade", "descrUkr": "CCI розраховує відхилення типової ціни від її середнього значення. Для входу в угоду перевірятимемо повернення індикатора через рівні −100 і +100; у дослідженні змінюється довжина розрахункового вікна.", "titleEn": "How to Use CCI in Trading", "realTitleEn": "How to Use CCI in Trading | ArapovTrade", "descrEn": "CCI measures the deviation of the typical price from its average. For trade entries, we check the indicator's return across the −100 and +100 levels; the length of the calculation window varies in this study."},
    {"linkUkr": "dmi-adx-trading-strategy", "id": 209, "imgUkr": "/assets/img/content/research-dmi-cover.webp", "imgUk": "/assets/img/content/research-dmi-cover.webp", "imgEn": "/assets/img/content/research-dmi-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать DMI и ADX в трейдинге", "realTitleRus": "Как использовать DMI и ADX в трейдинге | ArapovTrade", "descrRus": "В системе DMI направление сделки задаёт пересечение линий +DI и −DI, а ADX определяет условие допуска сигнала. Проверим одну систему с тремя периодами сглаживания на дневной истории BTC/USD.", "titleUkr": "Як використовувати DMI та ADX у трейдингу", "realTitleUkr": "Як використовувати DMI та ADX у трейдингу | ArapovTrade", "descrUkr": "У системі DMI напрямок угоди задає перетин ліній +DI і −DI, а ADX визначає умову допуску сигналу. Перевіримо одну систему з трьома періодами згладжування на денній історії BTC/USD.", "titleEn": "How to Use DMI and ADX in Trading", "realTitleEn": "How to Use DMI and ADX in Trading | ArapovTrade", "descrEn": "In this DMI system, the crossing of +DI and −DI determines the trade direction, while ADX sets the condition for accepting a signal. We test one system with three smoothing periods using daily BTC/USD history."},
    {"linkUkr": "supertrend-trading-strategy", "id": 210, "imgUkr": "/assets/img/content/research-supertrend-cover.webp", "imgUk": "/assets/img/content/research-supertrend-cover.webp", "imgEn": "/assets/img/content/research-supertrend-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор Supertrend в трейдинге", "realTitleRus": "Как использовать индикатор Supertrend в трейдинге | ArapovTrade", "descrRus": "Построим торговую систему на смене направления линии Supertrend. Сравним три набора периода ATR и множителя, от которых зависит положение расчётной границы.", "titleUkr": "Як використовувати індикатор Supertrend у трейдингу", "realTitleUkr": "Як використовувати індикатор Supertrend у трейдингу | ArapovTrade", "descrUkr": "Побудуємо торгову систему на зміні напрямку лінії Supertrend. Порівняємо три набори періоду ATR і множника, від яких залежить положення розрахункової межі.", "titleEn": "How to Use Supertrend in Trading", "realTitleEn": "How to Use Supertrend in Trading | ArapovTrade", "descrEn": "We will build a trading system around changes in the direction of Supertrend. We compare three combinations of the ATR period and multiplier, which determine the position of the calculated boundary."},
    {"linkUkr": "parabolic-sar-trading-strategy", "id": 211, "imgUkr": "/assets/img/content/research-sar-cover.webp", "imgUk": "/assets/img/content/research-sar-cover.webp", "imgEn": "/assets/img/content/research-sar-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор Parabolic SAR в трейдинге", "realTitleRus": "Как использовать индикатор Parabolic SAR в трейдинге | ArapovTrade", "descrRus": "Проверим торговлю при переходе точек Parabolic SAR на другую сторону цены. Сравним число смен направления, сделки и итог при трёх наборах шагов ускорения.", "titleUkr": "Як використовувати індикатор Parabolic SAR у трейдингу", "realTitleUkr": "Як використовувати індикатор Parabolic SAR у трейдингу | ArapovTrade", "descrUkr": "Перевіримо торгівлю за переходом точок Parabolic SAR на інший бік ціни. Порівняємо кількість змін напрямку, угоди та результат за трьох наборів параметрів прискорення.", "titleEn": "How to Use Parabolic SAR in Trading", "realTitleEn": "How to Use Parabolic SAR in Trading | ArapovTrade", "descrEn": "We will test trading when the Parabolic SAR dots switch to the other side of the price. We compare direction changes, trades and results with three sets of acceleration parameters."},
    {"linkUkr": "ichimoku-trading-strategy", "id": 212, "imgUkr": "/assets/img/content/research-ichimoku-cover.webp", "imgUk": "/assets/img/content/research-ichimoku-cover.webp", "imgEn": "/assets/img/content/research-ichimoku-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор Ишимоку в трейдинге", "realTitleRus": "Как использовать индикатор Ишимоку в трейдинге | ArapovTrade", "descrRus": "В торговой системе на основе Ишимоку вход определяется пересечением границы облака ценой закрытия. Сравним три набора периодов на дневной истории BTC/USD.", "titleUkr": "Як використовувати індикатор Ішимоку у трейдингу", "realTitleUkr": "Як використовувати індикатор Ішимоку у трейдингу | ArapovTrade", "descrUkr": "У торговій системі на основі Ішимоку вхід визначається перетином межі хмари ціною закриття. Порівняємо три набори періодів на денній історії BTC/USD.", "titleEn": "How to Use Ichimoku in Trading", "realTitleEn": "How to Use Ichimoku in Trading | ArapovTrade", "descrEn": "In this Ichimoku trading system, an entry is determined by the closing price crossing a cloud boundary. We compare three sets of periods using daily BTC/USD history."},
    {"linkUkr": "stochastic-rsi-trading-strategy", "id": 213, "imgUkr": "/assets/img/content/research-stochrsi-cover.webp", "imgUk": "/assets/img/content/research-stochrsi-cover.webp", "imgEn": "/assets/img/content/research-stochrsi-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор Stochastic RSI в трейдинге", "realTitleRus": "Как использовать индикатор Stochastic RSI в трейдинге | ArapovTrade", "descrRus": "Stochastic RSI применяет расчёт стохастика к значениям RSI. Проверим возвраты линии %K через уровни 20 и 80 на той же истории BTC/USD, используя три пары расчётных окон.", "titleUkr": "Як використовувати індикатор Stochastic RSI у трейдингу", "realTitleUkr": "Як використовувати індикатор Stochastic RSI у трейдингу | ArapovTrade", "descrUkr": "Stochastic RSI застосовує розрахунок стохастика до значень RSI. Перевіримо повернення лінії %K через рівні 20 і 80 на тій самій історії BTC/USD, використовуючи три пари розрахункових вікон.", "titleEn": "How to Use Stochastic RSI in Trading", "realTitleEn": "How to Use Stochastic RSI in Trading | ArapovTrade", "descrEn": "Stochastic RSI applies the stochastic calculation to RSI values. We test %K crossings back through the 20 and 80 levels using the same BTC/USD history and three pairs of calculation windows."},
    {"linkUkr": "williams-r-trading-strategy", "id": 214, "imgUkr": "/assets/img/content/research-williams-cover.webp", "imgUk": "/assets/img/content/research-williams-cover.webp", "imgEn": "/assets/img/content/research-williams-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор Williams %R в трейдинге", "realTitleRus": "Как использовать индикатор Williams %R в трейдинге | ArapovTrade", "descrRus": "Торговое правило Williams %R строится на возвращении индикатора через границы −80 и −20. Сравним три периода расчёта и посмотрим, в каких случаях противоположный сигнал закрывал сделку после изменения цены.", "titleUkr": "Як використовувати індикатор Williams %R у трейдингу", "realTitleUkr": "Як використовувати індикатор Williams %R у трейдингу | ArapovTrade", "descrUkr": "Торговельне правило Williams %R ґрунтується на поверненні індикатора через межі −80 і −20. Порівняємо три періоди розрахунку та подивимося, у яких випадках протилежний сигнал закривав угоду після зміни ціни.", "titleEn": "How to Use Williams %R in Trading", "realTitleEn": "How to Use Williams %R in Trading | ArapovTrade", "descrEn": "The Williams %R trading rule is based on the indicator crossing back through the −80 and −20 levels. We compare three calculation periods and examine when an opposite signal closed a trade after the price had moved."},
    {"linkUkr": "awesome-oscillator-trading-strategy", "id": 215, "imgUkr": "/assets/img/content/research-ao-cover.webp", "imgUk": "/assets/img/content/research-ao-cover.webp", "imgEn": "/assets/img/content/research-ao-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать индикатор Awesome Oscillator в трейдинге", "realTitleRus": "Как использовать индикатор Awesome Oscillator в трейдинге | ArapovTrade", "descrRus": "Awesome Oscillator показывает разницу между быстрой и медленной скользящими средними медианной цены. Проверим сделки по смене знака AO и сравним три пары периодов расчёта.", "titleUkr": "Як використовувати індикатор Awesome Oscillator у трейдингу", "realTitleUkr": "Як використовувати індикатор Awesome Oscillator у трейдингу | ArapovTrade", "descrUkr": "Awesome Oscillator показує різницю між швидкою та повільною ковзними середніми медіанної ціни. Перевіримо угоди за зміною знака AO та порівняємо три пари періодів розрахунку.", "titleEn": "How to Use Awesome Oscillator in Trading", "realTitleEn": "How to Use Awesome Oscillator in Trading | ArapovTrade", "descrEn": "The Awesome Oscillator shows the difference between a fast and a slow moving average of the median price. We test trades based on changes in the sign of AO and compare three pairs of calculation periods."},
    {"linkUkr": "how-to-use-support-resistance-levels", "id": 216, "imgUkr": "/assets/img/content/research-levels-cover.webp", "imgUk": "/assets/img/content/research-levels-cover.webp", "imgEn": "/assets/img/content/research-levels-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать уровни поддержки и сопротивления", "realTitleRus": "Как использовать уровни поддержки и сопротивления | ArapovTrade", "descrRus": "Рассмотрим, как отметить зону по двум подтверждённым экстремумам, проверить подход к ней и выбрать следующую область цели. Отдельно проверим одну формализованную модель торговли от зоны до зоны на дневных BTC/USD.", "titleUkr": "Як використовувати рівні підтримки й опору", "realTitleUkr": "Як використовувати рівні підтримки й опору | ArapovTrade", "descrUkr": "Розглянемо, як позначити зону за двома підтвердженими екстремумами, оцінити підхід до неї та визначити наступну область цілі. Окремо перевіримо формалізоване правило торгівлі від зони до зони на денних графіках BTC/USD.", "titleEn": "How to Use Support and Resistance Levels", "realTitleEn": "How to Use Support and Resistance Levels | ArapovTrade", "descrEn": "Mark a zone using two confirmed swing points, assess the approach, and identify the next target area. We test a defined zone-to-zone trading rule on daily BTC/USD separately."},
    {"linkUkr": "how-to-trade-with-trend", "id": 217, "imgUkr": "/assets/img/content/research-trend-cover.webp", "imgUk": "/assets/img/content/research-trend-cover.webp", "imgEn": "/assets/img/content/research-trend-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать по тренду", "realTitleRus": "Как торговать по тренду | ArapovTrade", "descrRus": "Проверим, как последовательность подтверждённых максимумов и минимумов превращается в условие продолжения тренда. Вход формализуем через закрытие за предыдущим экстремумом после отката; отмена связана с последней известной структурной точкой.", "titleUkr": "Як торгувати за трендом", "realTitleUkr": "Як торгувати за трендом | ArapovTrade", "descrUkr": "Перевіримо, як послідовність підтверджених максимумів і мінімумів визначає умову продовження тренду. Вхід формалізуємо через закриття за попереднім екстремумом після відкату; скасування залежить від останньої відомої структурної точки.", "titleEn": "How to Trade with the Trend", "realTitleEn": "How to Trade with the Trend | ArapovTrade", "descrEn": "We examine how confirmed highs and lows can define trend continuation. Entry requires a close beyond the previous swing after a pullback; invalidation uses the latest known structural point."},
    {"linkUkr": "how-to-trade-breakout", "id": 218, "imgUkr": "/assets/img/content/research-breakout-cover.webp", "imgUk": "/assets/img/content/research-breakout-cover.webp", "imgEn": "/assets/img/content/research-breakout-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать пробой уровня", "realTitleRus": "Как торговать пробой уровня | ArapovTrade", "descrRus": "Выход за заранее отмеченную зону можно проверить по закрытию свечи. Сравним три ширины построения зон, сохранив один критерий пробоя и одно условие его отмены в дневном бэктесте BTC/USD.", "titleUkr": "Як торгувати пробій рівня", "realTitleUkr": "Як торгувати пробій рівня | ArapovTrade", "descrUkr": "Вихід за межі заздалегідь позначеної зони можна перевірити за закриттям свічки. Порівняємо три допустимі ширини зони, зберігши однакові умови пробою та скасування в денному бектесті BTC/USD.", "titleEn": "How to Trade Level Breakouts", "realTitleEn": "How to Trade Level Breakouts | ArapovTrade", "descrEn": "A close can confirm that price has moved beyond a previously marked zone. We compare three zone-width settings while keeping the same breakout and invalidation rules in a daily BTC/USD backtest."},
    {"linkUkr": "how-to-trade-false-breakout", "id": 219, "imgUkr": "/assets/img/content/research-false-breakout-cover.webp", "imgUk": "/assets/img/content/research-false-breakout-cover.webp", "imgEn": "/assets/img/content/research-false-breakout-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать ложный пробой", "realTitleRus": "Как торговать ложный пробой | ArapovTrade", "descrRus": "Выход за границу и последующий возврат можно проверить как отдельный сценарий. Покажем разницу между проколом тенью, возвратом после закрытия снаружи и входом после дополнительного подтверждения; эти варианты не объединяем в одну торговую систему.", "titleUkr": "Як торгувати хибні пробої", "realTitleUkr": "Як торгувати хибні пробої | ArapovTrade", "descrUkr": "Вихід за межу та подальше повернення можна перевірити як окремий сценарій. Покажемо різницю між проколом тінню, поверненням після закриття зовні та входом після додаткового підтвердження; це окремі торгові правила.", "titleEn": "How to Trade False Breakouts", "realTitleEn": "How to Trade False Breakouts | ArapovTrade", "descrEn": "A break beyond a boundary followed by a return is a distinct scenario. We compare a wick rejection, a return after a close outside, and entry after additional confirmation as separate trading rules."},
    {"linkUkr": "how-to-use-level-retest", "id": 220, "imgUkr": "/assets/img/content/research-retest-cover.webp", "imgUk": "/assets/img/content/research-retest-cover.webp", "imgEn": "/assets/img/content/research-retest-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать ретест уровня", "realTitleRus": "Как использовать ретест уровня | ArapovTrade", "descrRus": "После выхода из зоны проверим, возвращается ли цена к пробитой границе и удерживает ли новую сторону. Не смешиваем сделки, открытые сразу на пробое, с входами после возврата.", "titleUkr": "Як використовувати ретест рівня", "realTitleUkr": "Як використовувати ретест рівня | ArapovTrade", "descrUkr": "Після виходу із зони перевіримо, чи повертається ціна до пробитої межі та чи утримує нову сторону. Угоди одразу на пробої та входи після повернення розглядаємо окремо.", "titleEn": "How to Use Level Retests", "realTitleEn": "How to Use Level Retests | ArapovTrade", "descrEn": "After a break from a zone, we check whether price returns to the broken boundary and holds on the new side. Entries made immediately on a breakout and entries after a retest are treated separately."},
    {"linkUkr": "how-to-use-chart-patterns", "id": 221, "imgUkr": "/assets/img/content/research-chart-patterns-cover.webp", "imgUk": "/assets/img/content/research-chart-patterns-cover.webp", "imgEn": "/assets/img/content/research-chart-patterns-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать графические фигуры в трейдинге", "realTitleRus": "Как использовать графические фигуры в трейдинге | ArapovTrade", "descrRus": "Графическая фигура задаёт набор опорных точек и границу, за которой меняется сценарий. Рассмотрим девять семейств из библиотеки Игоря Арапова, их применение на графике BTC/USD и механическую проверку заранее заданных геометрических условий.", "titleUkr": "Як використовувати графічні фігури в трейдингу", "realTitleUkr": "Як використовувати графічні фігури в трейдингу | ArapovTrade", "descrUkr": "Графічна фігура задає набір опорних точок і межу, за якою змінюється сценарій. Розглянемо дев’ять сімейств із бібліотеки Ігоря Арапова, їх застосування на графіку BTC/USD і механічну перевірку заздалегідь заданих геометричних умов.", "titleEn": "How to Use Chart Patterns in Trading", "realTitleEn": "How to Use Chart Patterns in Trading | ArapovTrade", "descrEn": "A chart pattern defines a set of swing points and a boundary beyond which the scenario changes. We examine nine families from Igor Arapov’s library, their application to BTC/USD, and a rule-based test of predetermined geometric conditions."},
    {"linkUkr": "how-to-use-fibonacci-levels", "id": 222, "imgUkr": "/assets/img/content/research-fibonacci-levels-cover.webp", "imgUk": "/assets/img/content/research-fibonacci-levels-cover.webp", "imgEn": "/assets/img/content/research-fibonacci-levels-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать уровни Фибоначчи в трейдинге", "realTitleRus": "Как использовать уровни Фибоначчи в трейдинге | ArapovTrade", "descrRus": "Сетка Фибоначчи измеряет глубину отката от выбранного ценового движения. В исследуемой системе опорные точки фиксируются по подтверждённым экстремумам, затем проверяется реакция у трёх процентных уровней.", "titleUkr": "Як використовувати рівні Фібоначчі в трейдингу", "realTitleUkr": "Як використовувати рівні Фібоначчі в трейдингу | ArapovTrade", "descrUkr": "Сітка Фібоначчі вимірює глибину відкату від вибраного цінового руху. У досліджуваній системі опорні точки фіксуються за підтвердженими екстремумами, потім перевіряється реакція біля трьох відсоткових рівнів.", "titleEn": "How to Use Fibonacci Levels in Trading", "realTitleEn": "How to Use Fibonacci Levels in Trading | ArapovTrade", "descrEn": "Fibonacci retracement levels measure the depth of a pullback from a selected price move. In this system, the anchors are fixed using confirmed swings, then reactions at three percentage levels are tested."},
    {"linkUkr": "how-to-use-elliott-waves", "id": 223, "imgUkr": "/assets/img/content/research-elliott-waves-cover.webp", "imgUk": "/assets/img/content/research-elliott-waves-cover.webp", "imgEn": "/assets/img/content/research-elliott-waves-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как применять волны Эллиотта в трейдинге", "realTitleRus": "Как применять волны Эллиотта в трейдинге | ArapovTrade", "descrRus": "Волновая разметка связывает повороты цены с предполагаемыми импульсами и коррекциями. Проверим узкую геометрическую гипотезу продолжения движения после первых четырёх участков, не пытаясь восстановить субъективную степень волны.", "titleUkr": "Як застосовувати хвилі Елліотта в трейдингу", "realTitleUkr": "Як застосовувати хвилі Елліотта в трейдингу | ArapovTrade", "descrUkr": "Хвильова розмітка пов’язує повороти ціни з імовірними імпульсами та корекціями. Перевіримо вузьку геометричну гіпотезу продовження руху після перших чотирьох ділянок без відтворення суб’єктивного хвильового ступеня.", "titleEn": "How to Apply Elliott Waves in Trading", "realTitleEn": "How to Apply Elliott Waves in Trading | ArapovTrade", "descrEn": "Wave labelling relates price turns to possible impulses and corrections. We test a narrow geometric hypothesis of continuation after the first four segments, without attempting to reproduce subjective wave degrees."},
    {"linkUkr": "how-to-use-candlestick-patterns", "id": 224, "imgUkr": "/assets/img/content/research-candlestick-cover.webp", "imgUk": "/assets/img/content/research-candlestick-cover.webp", "imgEn": "/assets/img/content/research-candlestick-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать свечные паттерны", "realTitleRus": "Как использовать свечные паттерны | ArapovTrade", "descrRus": "Свечная модель описывает движение от открытия до закрытия одного или нескольких периодов. В этой статье Вы увидите, как заранее выбранные форма, предшествующее движение и реакция у границы модели превращаются в проверяемый сценарий. Двенадцать семейств проверены отдельно на дневной истории биткоина. В строгой форме некоторых моделей на этом рынке почти нет сигналов.", "titleUkr": "Як використовувати свічкові патерни", "realTitleUkr": "Як використовувати свічкові патерни | ArapovTrade", "descrUkr": "Свічкова модель описує рух від відкриття до закриття одного або кількох періодів. У статті показано, як заздалегідь обрана форма, попередній рух і реакція біля межі моделі утворюють сценарій для перевірки. Дванадцять сімейств перевірено окремо на денних даних біткоїна. Деякі строгі моделі на цьому ринку майже не дають сигналів.", "titleEn": "How to use candlestick patterns", "realTitleEn": "How to use candlestick patterns | ArapovTrade", "descrEn": "A candlestick pattern describes movement from open to close across one or more periods. This article shows how a predetermined shape, prior movement and reaction at the pattern boundary form a testable scenario. Twelve families are tested separately on daily Bitcoin data. Some strict patterns rarely produce signals in this market."},
    {"linkUkr": "how-to-use-price-action", "id": 225, "imgUkr": "/assets/img/content/research-price-action-cover.webp", "imgUk": "/assets/img/content/research-price-action-cover.webp", "imgEn": "/assets/img/content/research-price-action-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать Price Action", "realTitleRus": "Как использовать Price Action | ArapovTrade", "descrRus": "Price Action — чтение структуры цены и её реакции возле заранее выбранной области. В статье проверяется только один формальный вариант продолжения движения после структурного отката. Он не заменяет авторский анализ уровней, объёма, старшего и младшего таймфреймов и решений о допустимом риске.", "titleUkr": "Як використовувати Price Action", "realTitleUkr": "Як використовувати Price Action | ArapovTrade", "descrUkr": "Price Action — читання структури ціни та її реакції поблизу заздалегідь обраної зони. У статті перевірено один формальний варіант продовження руху після структурної корекції. Він не замінює авторський аналіз рівнів, обсягу, старшого й молодшого таймфреймів та допустимого ризику.", "titleEn": "How to use Price Action", "realTitleEn": "How to use Price Action | ArapovTrade", "descrEn": "Price Action reads price structure and its reaction near a predetermined area. This article tests one formal continuation rule after a structural pullback. It does not replace the author's analysis of levels, volume, higher and lower timeframes, or acceptable risk."},
    {"linkUkr": "how-to-use-liquidity-in-trading", "id": 226, "imgUkr": "/assets/img/content/research-liquidity-cover.webp", "imgUk": "/assets/img/content/research-liquidity-cover.webp", "imgEn": "/assets/img/content/research-liquidity-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как определить и использовать ликвидность в трейдинге", "realTitleRus": "Как определить и использовать ликвидность в трейдинге | ArapovTrade", "descrRus": "В Smart Money предполагаемую ликвидность ищут выше известных максимумов и ниже минимумов. Отметим зоны по двум подтверждённым экстремумам и проверим, как работает вход в направлении ещё не посещённой зоны с целью у её границы.", "titleUkr": "Як визначати й використовувати ліквідність у трейдингу", "realTitleUkr": "Як визначати й використовувати ліквідність у трейдингу | ArapovTrade", "descrUkr": "У концепції Smart Money потенційну ліквідність шукають вище відомих максимумів і нижче мінімумів. Позначимо зони за двома підтвердженими екстремумами та перевіримо входи в напрямку ще не відвіданої зони з ціллю біля її межі.", "titleEn": "How to Identify and Use Liquidity in Trading", "realTitleEn": "How to Identify and Use Liquidity in Trading | ArapovTrade", "descrEn": "In Smart Money analysis, traders look for potential liquidity above known highs and below known lows. We mark zones using two confirmed swing points and test entries toward an untouched zone, targeting its near boundary."},
    {"linkUkr": "how-to-trade-liquidity-sweep", "id": 227, "imgUkr": "/assets/img/content/research-liquidity-sweep-cover.webp", "imgUk": "/assets/img/content/research-liquidity-sweep-cover.webp", "imgEn": "/assets/img/content/research-liquidity-sweep-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать снятие ликвидности (Liquidity Sweep)", "realTitleRus": "Как торговать снятие ликвидности (Liquidity Sweep) | ArapovTrade", "descrRus": "На графике снятием ликвидности называют выход цены за известный экстремум с последующим возвратом. Проверим конкретную модель: прокол тенью, закрытие обратно, отдельная свеча подтверждения и вход по следующему открытию.", "titleUkr": "Як торгувати зняття ліквідності (Liquidity Sweep)", "realTitleUkr": "Як торгувати зняття ліквідності (Liquidity Sweep) | ArapovTrade", "descrUkr": "На графіку зняттям ліквідності називають вихід ціни за відомий екстремум із подальшим поверненням. Перевіримо конкретну модель: прокол тінню, закриття назад, окрема свічка підтвердження та вхід на наступному відкритті.", "titleEn": "How to Trade Liquidity Sweeps", "realTitleEn": "How to Trade Liquidity Sweeps | ArapovTrade", "descrEn": "On a price chart, a liquidity sweep is a move beyond a known swing followed by a return. We test a defined model: wick through the level, close back beyond it, a separate confirming candle and entry at the next open."},
    {"linkUkr": "how-to-use-order-block", "id": 228, "imgUkr": "/assets/img/content/research-order-block-cover.webp", "imgUk": "/assets/img/content/research-order-block-cover.webp", "imgEn": "/assets/img/content/research-order-block-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать Order Block", "realTitleRus": "Как использовать Order Block | ArapovTrade", "descrRus": "Order Block — ценовая зона последней противоположной свечи перед направленным импульсом. Проверим, как выбор границ блока и глубины его теста меняет число подтверждений и результаты сделок на дневных свечах BTC/USD.", "titleUkr": "Як використовувати Order Block", "realTitleUkr": "Як використовувати Order Block | ArapovTrade", "descrUkr": "Order Block — цінова зона останньої протилежної свічки перед спрямованим імпульсом. Перевіримо, як вибір меж блока та глибини його тесту змінює кількість підтверджень і результати угод на денних свічках BTC/USD.", "titleEn": "How to use Order Block", "realTitleEn": "How to use Order Block | ArapovTrade", "descrEn": "Order Block is the price zone of the last opposite candle before a directional impulse. This study examines how block boundaries and retest depth affect confirmations and trade results on daily BTC/USD candles."},
    {"linkUkr": "how-to-trade-fair-value-gap", "id": 229, "imgUkr": "/assets/img/content/research-fvg-cover.webp", "imgUk": "/assets/img/content/research-fvg-cover.webp", "imgEn": "/assets/img/content/research-fvg-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать Fair Value Gap (FVG)", "realTitleRus": "Как торговать Fair Value Gap (FVG) | ArapovTrade", "descrRus": "Fair Value Gap (FVG) — участок между диапазонами первой и третьей свечей трёхсвечного движения. Проверим три глубины возврата к FVG и результаты сделок после подтверждения реакции на дневных графиках BTC/USD.", "titleUkr": "Як торгувати Fair Value Gap (FVG)", "realTitleUkr": "Як торгувати Fair Value Gap (FVG) | ArapovTrade", "descrUkr": "Fair Value Gap (FVG) — область між діапазонами першої й третьої свічок трисвічкового руху. Перевіримо три глибини повернення до FVG й результати угод після підтвердження реакції на денних графіках BTC/USD.", "titleEn": "How to trade Fair Value Gap (FVG)", "realTitleEn": "How to trade Fair Value Gap (FVG) | ArapovTrade", "descrEn": "Fair Value Gap (FVG) is the area between the first and third candle ranges in a three-candle movement. We test three depths of return to FVG and the results of trades after confirmation on daily BTC/USD charts."},
    {"linkUkr": "how-to-use-bos-choch", "id": 230, "imgUkr": "/assets/img/content/research-bos-choch-cover.webp", "imgUk": "/assets/img/content/research-bos-choch-cover.webp", "imgEn": "/assets/img/content/research-bos-choch-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать BOS и CHoCH в трейдинге", "realTitleRus": "Как использовать BOS и CHoCH в трейдинге | ArapovTrade", "descrRus": "BOS обозначает пробой выбранного экстремума по направлению текущей структуры, CHoCH — пробой против неё. Сравним две отдельные торговые гипотезы по подтверждённым вершинам и впадинам на дневных графиках BTC/USD.", "titleUkr": "Як використовувати BOS і CHoCH у трейдингу", "realTitleUkr": "Як використовувати BOS і CHoCH у трейдингу | ArapovTrade", "descrUkr": "BOS позначає пробій вибраного екстремуму в напрямку поточної структури, CHoCH — пробій проти неї. Порівняємо дві окремі торгові гіпотези за підтвердженими вершинами та западинами на денних графіках BTC/USD.", "titleEn": "How to Use BOS and CHoCH in Trading", "realTitleEn": "How to Use BOS and CHoCH in Trading | ArapovTrade", "descrEn": "BOS denotes a break of a selected swing in the direction of the current structure; CHoCH denotes a break against it. We compare these two trading hypotheses separately using confirmed highs and lows on daily BTC/USD charts."},
    {"linkUkr": "how-to-use-trading-volume", "id": 231, "imgUkr": "/assets/img/content/research-volume-cover.webp", "imgUk": "/assets/img/content/research-volume-cover.webp", "imgEn": "/assets/img/content/research-volume-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать торговый объём в трейдинге", "realTitleRus": "Как использовать торговый объём в трейдинге | ArapovTrade", "descrRus": "Объём помогает оценить активность участников при движении цены. Сравним пробой предыдущего 20-дневного диапазона BTC/USD без фильтра и с двумя порогами объёма. На графиках покажем, как измерить относительный объём и проверить условие входа.", "titleUkr": "Як використовувати торговий обсяг у трейдингу", "realTitleUkr": "Як використовувати торговий обсяг у трейдингу | ArapovTrade", "descrUkr": "Торговий обсяг допомагає оцінити активність учасників під час руху ціни. Порівняємо пробій попереднього 20-денного діапазону BTC/USD без фільтра та з двома порогами обсягу. На графіках покажемо, як виміряти відносний обсяг і перевірити умову входу.", "titleEn": "How to Use Trading Volume in Trading", "realTitleEn": "How to Use Trading Volume in Trading | ArapovTrade", "descrEn": "Trading volume helps assess market activity as prices move. We compare breakouts from the preceding 20-day BTC/USD range, both without a volume filter and with two thresholds. The charts show how to measure relative volume and check the entry condition."},
    {"linkUkr": "how-to-use-effort-and-result", "id": 232, "imgUkr": "/assets/img/content/research-effort-cover.webp", "imgUk": "/assets/img/content/research-effort-cover.webp", "imgEn": "/assets/img/content/research-effort-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как применять принцип Вайкоффа «усилие и результат»", "realTitleRus": "Как применять принцип Вайкоффа «усилие и результат» | ArapovTrade", "descrRus": "В методе Вайкоффа объём показывает усилие, а продвижение цены — результат. Проверим, как после заметного объёма и слабого движения дождаться подтверждения в противоположную сторону. Исследование использует дневные свечи BTC/USD и три порога объёма.", "titleUkr": "Як застосовувати принцип Вайкоффа «зусилля та результат»", "realTitleUkr": "Як застосовувати принцип Вайкоффа «зусилля та результат» | ArapovTrade", "descrUkr": "У методі Вайкоффа обсяг показує зусилля, а просування ціни — результат. Перевіримо, як після помітного обсягу та слабкого руху дочекатися підтвердження в протилежному напрямку. У дослідженні використовуються денні свічки BTC/USD і три пороги обсягу.", "titleEn": "How to Apply Wyckoff’s Effort Versus Result Principle", "realTitleEn": "How to Apply Wyckoff’s Effort Versus Result Principle | ArapovTrade", "descrEn": "In the Wyckoff method, volume represents effort and price movement represents result. We test how to wait for confirmation in the opposite direction after notable volume produces little movement. The study uses daily BTC/USD candles and three volume thresholds."},
    {"linkUkr": "how-to-trade-spring-upthrust", "id": 233, "imgUkr": "/assets/img/content/research-spring-upthrust-cover.webp", "imgUk": "/assets/img/content/research-spring-upthrust-cover.webp", "imgEn": "/assets/img/content/research-spring-upthrust-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать Spring и Upthrust по методу Вайкоффа", "realTitleRus": "Как торговать Spring и Upthrust по методу Вайкоффа | ArapovTrade", "descrRus": "Spring («спринг») — выход ниже поддержки диапазона с возвратом, Upthrust («аптраст») — выход выше сопротивления с возвратом вниз. В методе Вайкоффа важно оценивать не только форму прокола, но и усилие (объём), результат цены и последующий тест. Проверим три способа подтверждения таких событий на дневных котировках BTC/USD.", "titleUkr": "Як торгувати Spring і Upthrust за методом Вайкоффа", "realTitleUkr": "Як торгувати Spring і Upthrust за методом Вайкоффа | ArapovTrade", "descrUkr": "Spring (спринг) — вихід нижче підтримки діапазону з поверненням, Upthrust (аптраст) — вихід вище опору з поверненням униз. У методі Вайкоффа важливо оцінювати не лише форму проколу, а й зусилля (обсяг), результат руху ціни та наступний тест. Перевіримо три способи підтвердження таких подій на денних котируваннях BTC/USD.", "titleEn": "How to trade Spring and Upthrust with the Wyckoff method", "realTitleEn": "How to trade Spring and Upthrust with the Wyckoff method | ArapovTrade", "descrEn": "A Spring is a break below a trading range's support followed by a return inside it; an Upthrust is a break above resistance followed by a return below it. In the Wyckoff method, the shape of the break, effort (volume), price result and subsequent test all matter. We test three ways of confirming these events on daily BTC/USD data."},
    {"linkUkr": "how-to-place-stop-loss", "id": 234, "imgUkr": "/assets/img/content/research-stop-loss-cover.webp", "imgUk": "/assets/img/content/research-stop-loss-cover.webp", "imgEn": "/assets/img/content/research-stop-loss-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как устанавливать стоп-лосс в трейдинге", "realTitleRus": "Как устанавливать стоп-лосс в трейдинге | ArapovTrade", "descrRus": "Стоп-лосс задаёт защитный выход из позиции. На реальных дневных свечах BTC/USD сравним три способа выбрать расстояние от входа: фиксированный процент, предыдущий подтверждённый экстремум и ATR. Точки входа определяются одним правилом, цель для всех вариантов равна 2R.", "titleUkr": "Як установлювати стоп-лос у трейдингу", "realTitleUkr": "Як установлювати стоп-лос у трейдингу | ArapovTrade", "descrUkr": "Стоп-лос визначає захисний вихід із позиції. На реальних денних свічках BTC/USD порівняємо три способи обрати відстань від входу: фіксований відсоток, попередній підтверджений екстремум і ATR. Точки входу визначаються одним правилом, а ціль для всіх варіантів дорівнює 2R.", "titleEn": "How to Place a Stop-Loss in Trading", "realTitleEn": "How to Place a Stop-Loss in Trading | ArapovTrade", "descrEn": "A stop-loss defines a protective exit from a position. Using real daily BTC/USD candles, we compare three ways to set the distance from entry: a fixed percentage, the last confirmed swing, and ATR. All variants use the same entry rule and a 2R target."},
    {"linkUkr": "how-to-choose-take-profit", "id": 235, "imgUkr": "/assets/img/content/research-take-profit-cover.webp", "imgUk": "/assets/img/content/research-take-profit-cover.webp", "imgEn": "/assets/img/content/research-take-profit-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как выбирать тейк-профит в трейдинге", "realTitleRus": "Как выбирать тейк-профит в трейдинге | ArapovTrade", "descrRus": "Тейк-профит фиксирует плановый уровень выхода с прибылью. На реальных дневных свечах BTC/USD сравним цели 1R, 2R и 3R при общей системе входа и одном способе установки стопа — 2×ATR14.", "titleUkr": "Як обирати тейк-профіт у трейдингу", "realTitleUkr": "Як обирати тейк-профіт у трейдингу | ArapovTrade", "descrUkr": "Тейк-профіт фіксує плановий рівень виходу з прибутком. На реальних денних свічках BTC/USD порівняємо цілі 1R, 2R та 3R за спільної системи входу й одного способу встановлення стопа — 2×ATR14.", "titleEn": "How to Choose a Take-Profit in Trading", "realTitleEn": "How to Choose a Take-Profit in Trading | ArapovTrade", "descrEn": "A take-profit sets a planned exit level at a profit. Using real daily BTC/USD candles, we compare 1R, 2R and 3R targets with the same entry system and one stop-placement method, 2×ATR14."},
    {"linkUkr": "how-to-manage-a-trade", "id": 236, "imgUkr": "/assets/img/content/research-management-cover.webp", "imgUk": "/assets/img/content/research-management-cover.webp", "imgEn": "/assets/img/content/research-management-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как сопровождать сделку в трейдинге", "realTitleRus": "Как сопровождать сделку в трейдинге | ArapovTrade", "descrRus": "Сопоставим три способа сопровождения открытой позиции: неизменные стоп-лосс и тейк-профит, перенос стопа на цену входа и трейлинг по ATR. Начальные условия одинаковы; на истории BTC/USD проверим, как меняются выходы и общий результат.", "titleUkr": "Як супроводжувати угоду в трейдингу", "realTitleUkr": "Як супроводжувати угоду в трейдингу | ArapovTrade", "descrUkr": "Порівняємо три способи супроводу відкритої позиції: незмінні стоп-лос і тейк-профіт, перенесення стопа на ціну входу та трейлінг за ATR. Початкові умови однакові; на історії BTC/USD перевіримо, як змінюються виходи й загальний результат.", "titleEn": "How to Manage a Trade", "realTitleEn": "How to Manage a Trade | ArapovTrade", "descrEn": "We compare three ways of managing an open position: leaving stop-loss and take-profit unchanged, moving the stop to the entry price, and an ATR trailing stop. With the same initial conditions, we test how exits and overall results change on BTC/USD historical data."},
    {"linkUkr": "how-to-calculate-position-size-and-risk", "id": 237, "imgUkr": "/assets/img/content/research-position-risk-cover.webp", "imgUk": "/assets/img/content/research-position-risk-cover.webp", "imgEn": "/assets/img/content/research-position-risk-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как рассчитывать размер позиции и риск в трейдинге", "realTitleRus": "Как рассчитывать размер позиции и риск в трейдинге | ArapovTrade", "descrRus": "Риск сделки — сумма капитала, которой Вы готовы рискнуть до открытия позиции. Размер позиции определяют не по ожидаемой прибыли, а по расстоянию от цены входа до стопа, комиссии и доступному капиталу. На BTC/USD сравним одинаковые торговые правила с риском 0,5%, 1% и 2%.", "titleUkr": "Як розраховувати розмір позиції та ризик у трейдингу", "realTitleUkr": "Як розраховувати розмір позиції та ризик у трейдингу | ArapovTrade", "descrUkr": "Ризик угоди — сума капіталу, якою Ви готові ризикнути до відкриття позиції. Розмір позиції визначають не за очікуваним прибутком, а за відстанню від ціни входу до стопа, комісією і доступним капіталом. На BTC/USD порівняємо однакові торгові правила за ризику 0,5%, 1% і 2%.", "titleEn": "How to Calculate Position Size and Risk in Trading", "realTitleEn": "How to Calculate Position Size and Risk in Trading | ArapovTrade", "descrEn": "Trade risk is the amount of capital you are prepared to put at risk before opening a position. Position size is determined by the distance from entry to stop, commissions and available capital, rather than expected profit. We compare the same BTC/USD trading rules at 0.5%, 1% and 2% risk."},
    {"linkUkr": "how-to-filter-false-trading-signals", "id": 238, "imgUkr": "/assets/img/content/research-filter-cover.webp", "imgUk": "/assets/img/content/research-filter-cover.webp", "imgEn": "/assets/img/content/research-filter-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как фильтровать ложные сигналы по направлению тренда", "realTitleRus": "Как фильтровать ложные сигналы по направлению тренда | ArapovTrade", "descrRus": "Сигнал на покупку или продажу можно проверять по направлению более длительного движения цены. Сравним одинаковый пятидневный пробой без фильтра и с двумя скользящими средними; покажем, какие сделки пропускает фильтр и как меняется результат.", "titleUkr": "Як фільтрувати хибні сигнали за напрямком тренду", "realTitleUkr": "Як фільтрувати хибні сигнали за напрямком тренду | ArapovTrade", "descrUkr": "Сигнал на купівлю або продаж можна перевіряти за напрямком тривалішого руху ціни. Порівняємо однаковий п’ятиденний пробій без фільтра та з двома ковзними середніми; покажемо, які угоди фільтр пропускає і як змінюється результат.", "titleEn": "How to Filter False Trading Signals by Trend Direction", "realTitleEn": "How to Filter False Trading Signals by Trend Direction | ArapovTrade", "descrEn": "A buy or sell signal can be screened against the direction of a longer-term price move. We compare the same five-day breakout with no filter and with two moving averages, showing which trades the filter leaves out and how the results change."},
    {"linkUkr": "how-to-trade-trend-pullbacks", "id": 239, "imgUkr": "/assets/img/content/research-pullback-cover.webp", "imgUk": "/assets/img/content/research-pullback-cover.webp", "imgEn": "/assets/img/content/research-pullback-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать откаты по тренду", "realTitleRus": "Как торговать откаты по тренду | ArapovTrade", "descrRus": "Откат возвращает цену в сторону более ранних уровней внутри направленного движения. Проверим возврат цены к скользящей средней и возобновление движения на реальных дневных свечах BTC/USD: три периода EMA, одинаковые условия выхода.", "titleUkr": "Як торгувати відкати за трендом", "realTitleUkr": "Як торгувати відкати за трендом | ArapovTrade", "descrUkr": "Відкат повертає ціну до попередніх рівнів у межах спрямованого руху. Перевіримо повернення ціни до ковзної середньої та відновлення руху на реальних денних свічках BTC/USD: три періоди EMA й однакові умови виходу.", "titleEn": "How to Trade Trend Pullbacks", "realTitleEn": "How to Trade Trend Pullbacks | ArapovTrade", "descrEn": "A pullback takes price back towards earlier levels during a directional move. We test a return to a moving average followed by renewed movement using real daily BTC/USD candles: three EMA periods and identical exit rules."},
    {"linkUkr": "how-to-trade-sideways-market", "id": 240, "imgUkr": "/assets/img/content/research-sideways-range-cover.webp", "imgUk": "/assets/img/content/research-sideways-range-cover.webp", "imgEn": "/assets/img/content/research-sideways-range-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как торговать в боковом диапазоне", "realTitleRus": "Как торговать в боковом диапазоне | ArapovTrade", "descrRus": "В боковом диапазоне цена повторно подходит к двум приблизительно горизонтальным областям. Проверим фиксированное правило определения границ по завершённым свечам, вход от поддержки и сопротивления и выход при разрушении диапазона.", "titleUkr": "Як торгувати в боковому діапазоні", "realTitleUkr": "Як торгувати в боковому діапазоні | ArapovTrade", "descrUkr": "У боковому діапазоні ціна неодноразово наближається до двох приблизно горизонтальних областей. Перевіримо фіксоване правило визначення меж за завершеними свічками, входу від підтримки або опору й виходу в разі руйнування діапазону.", "titleEn": "How to Trade a Sideways Market", "realTitleEn": "How to Trade a Sideways Market | ArapovTrade", "descrEn": "In a sideways range, price repeatedly approaches two roughly horizontal areas. We test a fixed rule for identifying boundaries from completed candles, entering at support or resistance, and exiting when the range breaks down."},
    {"linkUkr": "how-to-combine-indicators-in-trading-system", "id": 241, "imgUkr": "/assets/img/content/research-combined-cover.webp", "imgUk": "/assets/img/content/research-combined-cover.webp", "imgEn": "/assets/img/content/research-combined-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как объединять индикаторы в торговую систему", "realTitleRus": "Как объединять индикаторы в торговую систему | ArapovTrade", "descrRus": "Торговая система может разделять задачи индикаторов: Stochastic даёт момент входа, SMA50 ограничивает направление, ATR14 измеряет волатильность. Сравним один исходный сигнал и добавление двух отдельных фильтров на одной истории BTC/USD.", "titleUkr": "Як поєднувати індикатори в торгову систему", "realTitleUkr": "Як поєднувати індикатори в торгову систему | ArapovTrade", "descrUkr": "У торговій системі можна розподілити ролі індикаторів: Stochastic визначає момент входу, SMA50 обмежує напрямок, ATR14 вимірює волатильність. Порівняймо один вихідний сигнал і додавання двох окремих фільтрів на одній історії BTC/USD.", "titleEn": "How to Combine Indicators into a Trading System", "realTitleEn": "How to Combine Indicators into a Trading System | ArapovTrade", "descrEn": "A trading system can assign a distinct role to each indicator: Stochastic sets entry timing, SMA50 filters direction, and ATR14 measures volatility. We compare a single original signal with two additional filters using the same BTC/USD history."},
    {"linkUkr": "how-leverage-affects-trading-results", "id": 242, "imgUkr": "/assets/img/content/research-leverage-cover.webp", "imgUk": "/assets/img/content/research-leverage-cover.webp", "imgEn": "/assets/img/content/research-leverage-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как кредитное плечо влияет на доходность и просадку", "realTitleRus": "Как кредитное плечо влияет на доходность и просадку | ArapovTrade", "descrRus": "Одинаковое движение BTC/USD даёт разный результат на счёте в зависимости от объёма позиции. Сравним плечо 1×, 3× и 5× при одинаковой доле собственного капитала под сделку и одинаковых точках входа и выхода.", "titleUkr": "Як кредитне плече впливає на дохідність і просідання", "realTitleUkr": "Як кредитне плече впливає на дохідність і просідання | ArapovTrade", "descrUkr": "Один і той самий рух BTC/USD по-різному впливає на капітал залежно від обсягу позиції. Порівняємо плече 1×, 3× і 5× за однакової частки власного капіталу в угоді та однакових цін входу й виходу.", "titleEn": "How leverage affects returns and drawdown", "realTitleEn": "How leverage affects returns and drawdown | ArapovTrade", "descrEn": "The same BTC/USD price move has a different impact on account equity depending on position size. We compare 1×, 3× and 5× leverage with the same share of equity allocated to each trade and identical entry and exit prices."},
    {"linkUkr": "how-averaging-affects-trading-results", "id": 243, "imgUkr": "/assets/img/content/research-averaging-cover.webp", "imgUk": "/assets/img/content/research-averaging-cover.webp", "imgEn": "/assets/img/content/research-averaging-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как усреднение влияет на торговый результат", "realTitleRus": "Как усреднение влияет на торговый результат | ArapovTrade", "descrRus": "Усреднение изменяет среднюю цену открытой позиции и её объём. Сравним один вход на 50% капитала с входом на 25% и возможной добавкой ещё на 25% по одному набору сигналов, используя реальные дневные свечи BTC/USD.", "titleUkr": "Як усереднення впливає на результат торгівлі", "realTitleUkr": "Як усереднення впливає на результат торгівлі | ArapovTrade", "descrUkr": "Усереднення змінює середню ціну відкритої позиції та її обсяг. На історичних денних свічках BTC/USD порівняємо один вхід на 50% капіталу з входом на 25% і можливим додаванням ще 25% за одним набором сигналів.", "titleEn": "How averaging affects trading results", "realTitleEn": "How averaging affects trading results | ArapovTrade", "descrEn": "Averaging changes both the average entry price and the size of an open position. Using historical daily BTC/USD candles, we compare a single entry with 50% of equity against an initial 25% entry with an optional 25% addition, using the same signal set."},
    {"linkUkr": "how-to-reenter-after-stop-loss", "id": 244, "imgUkr": "/assets/img/content/research-reentry-cover.webp", "imgUk": "/assets/img/content/research-reentry-cover.webp", "imgEn": "/assets/img/content/research-reentry-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как повторный вход после стоп-лосса влияет на результат", "realTitleRus": "Как повторный вход после стоп-лосса влияет на результат | ArapovTrade", "descrRus": "Повторный вход после стоп-лосса требует нового подтверждения. Сравним обычную торговую модель с двумя вариантами ожидания повторного сигнала, при одинаковых правилах комиссии, расчёта размера позиции и выхода.", "titleUkr": "Як повторний вхід після стоп-лоса впливає на результат", "realTitleUkr": "Як повторний вхід після стоп-лоса впливає на результат | ArapovTrade", "descrUkr": "Повторний вхід після стоп-лоса потребує нового підтвердження. Порівняємо початкову торгову модель із двома строками очікування повторного сигналу за однакових правил комісії, розрахунку розміру позиції та виходу.", "titleEn": "How Re-entry After a Stop-Loss Affects Trading Results", "realTitleEn": "How Re-entry After a Stop-Loss Affects Trading Results | ArapovTrade", "descrEn": "Re-entering after a stop-loss requires a fresh confirmation. We compare the original trading model with two waiting periods for a repeat signal, keeping the fee, position-sizing and exit rules unchanged."},
    {"linkUkr": "how-losing-streak-affects-trading-capital", "id": 245, "imgUkr": "/assets/img/content/research-streak-cover.webp", "imgUk": "/assets/img/content/research-streak-cover.webp", "imgEn": "/assets/img/content/research-streak-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как серия убыточных сделок влияет на депозит", "realTitleRus": "Как серия убыточных сделок влияет на депозит | ArapovTrade", "descrRus": "Даже прибыльная на историческом участке система может давать несколько убытков подряд. На неизменённой последовательности реальных сделок BTC/USD сравним, как размер запланированного риска влияет на снижение баланса и время восстановления.", "titleUkr": "Як серія збиткових угод впливає на торговий капітал", "realTitleUkr": "Як серія збиткових угод впливає на торговий капітал | ArapovTrade", "descrUkr": "Навіть прибуткова на історичному відрізку система може давати кілька збитків поспіль. На незмінній послідовності угод BTC/USD порівняємо вплив планового ризику на падіння балансу й час відновлення.", "titleEn": "How a Losing Streak Affects Trading Capital", "realTitleEn": "How a Losing Streak Affects Trading Capital | ArapovTrade", "descrEn": "Even a system that is profitable over a historical period can produce several consecutive losses. Using the same sequence of historical BTC/USD trades, we compare how planned risk affects balance decline and recovery time."},
    {"linkUkr": "how-to-use-ai-in-trading", "id": 246, "imgUkr": "/assets/img/content/research-ai-practical-cover.webp", "imgUk": "/assets/img/content/research-ai-practical-cover.webp", "imgEn": "/assets/img/content/research-ai-practical-cover.webp", "groupsRus": ["Практика и стратегии"], "groupsUkr": ["Практика та стратегії"], "groupsEng": ["Practice and Strategies"], "titleRus": "Как использовать ИИ в трейдинге", "realTitleRus": "Как использовать ИИ в трейдинге | ArapovTrade", "descrRus": "Практическое применение ИИ на дневном графике BTC/USD: анализ уровней, торговый сценарий, расчёт и ограничение риска, историческая проверка и результаты 47 решений ИИ.", "titleUkr": "Як використовувати ШІ в трейдингу", "realTitleUkr": "Як використовувати ШІ в трейдингу | ArapovTrade", "descrUkr": "Практичне застосування ШІ на денному графіку BTC/USD: аналіз рівнів, торговий сценарій, розрахунок і обмеження ризику, історична перевірка та результати 47 рішень ШІ.", "titleEn": "How to Use AI in Trading", "realTitleEn": "How to Use AI in Trading | ArapovTrade", "descrEn": "Practical AI use on a daily BTC/USD chart: analyse levels, define a trading scenario, calculate and limit risk, verify the outcome and examine 47 AI decisions."},
     {
      titleUkr: 'Питання та відповіді з трейдингу',
      linkUkr: 'trading-faq',
      descrEn:
        'Answers to trading questions: exchange mechanics, technical and volume analysis, Wyckoff, Smart Money, risk, and cryptocurrencies. Links to in-depth resources.',
      titleRus: 'Вопросы и ответы по трейдингу',
      titleEn: 'Trading Q&A',
      descrUkr:
        'Відповіді на питання про трейдинг: пристрій біржі, технічний та об’ємний аналіз, Вайкофф, Smart Money, ризик та криптовалюти. Посилання на детальні матеріали.',
      descrRus:
        'Ответы на вопросы о трейдинге: устройство биржи, технический и объёмный анализ, Вайкофф, Smart Money, риск и криптовалюты. Ссылки на подробные материалы.',
      realTitleRus: 'Вопросы и ответы по трейдингу — библиотека ArapovTrade',
      realTitleUkr: 'Запитання та відповіді з трейдингу — бібліотека ArapovTrade',
      realTitleEn: 'Trading Q&A — ArapovTrade Library',
      imgUkr: '/assets/img/content/trading-faq.jpg',
      groupsRus: ['Трейдинг для начинающих'],
      groupsUkr: ['Трейдинг для початківців'],
      groupsEng: ['Trading for Beginners'],
      id: 67,
    },


    {
  titleUkr: 'Початок торгівлі та торгова система',
  linkUkr: 'trading-faq-getting-started',
  descrEn:
    'Trading Q&A for beginners: learning, brokers, platforms, trading styles, and trading systems. Short answers with links to detailed ArapovTrade resources.',
  titleRus: 'Начало торговли и торговая система',
  titleEn: 'Getting Started and Trading Systems',
  descrUkr:
    'Питання та відповіді для початківців: навчання, брокери, платформи, стилі торгівлі та торгова система. Короткі пояснення й посилання на матеріали ArapovTrade.',
  descrRus:
    'Вопросы и ответы для начинающих: обучение, брокеры, платформы, стили торговли и торговая система. Короткие объяснения и ссылки на материалы ArapovTrade.',
  realTitleRus:
    'Начало торговли и торговая система — вопросы и ответы | ArapovTrade',
  realTitleUkr:
    'Початок торгівлі та торгова система — FAQ | ArapovTrade',
  realTitleEn:
    'Getting Started and Trading Systems — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-getting-started.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 68,
},
{
  titleUkr: 'Ризик і психологія трейдингу',
  linkUkr: 'trading-faq-risk-psychology',
  descrEn:
    'Trading Q&A on risk management, position sizing, stop-losses, averaging, and psychology. Short answers with links to detailed ArapovTrade resources.',
  titleRus: 'Риск и психология трейдинга',
  titleEn: 'Trading Risk and Psychology',
  descrUkr:
    'Питання та відповіді про ризик, розмір позиції, стоп-лос, усереднення та психологію трейдингу. Короткі пояснення й посилання на матеріали ArapovTrade.',
  descrRus:
    'Вопросы и ответы о риске, размере позиции, стоп-лоссе, усреднении и психологии трейдинга. Короткие объяснения и ссылки на материалы ArapovTrade.',
  realTitleRus:
    'Риск и психология трейдинга — вопросы и ответы | ArapovTrade',
  realTitleUkr:
    'Ризик і психологія трейдингу — питання та відповіді | ArapovTrade',
  realTitleEn:
    'Trading Risk and Psychology — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-risk-psychology.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 69,
},
{
  titleUkr: 'Графіки та технічний аналіз',
  linkUkr: 'trading-faq-chart-analysis',
  descrEn:
    'Technical analysis Q&A: trends, support and resistance, breakouts, candlesticks, chart patterns, Elliott waves, and Fibonacci. Links to detailed resources.',
  titleRus: 'Графики и технический анализ',
  titleEn: 'Charts and Technical Analysis',
  descrUkr:
    'Питання та відповіді про тренди, рівні, пробої, свічки, графічні фігури, хвилі Елліотта та Фібоначчі. Посилання на детальні матеріали ArapovTrade.',
  descrRus:
    'Вопросы и ответы о трендах, уровнях, пробоях, свечах, графических фигурах, волнах Эллиотта и Фибоначчи. Ссылки на подробные материалы ArapovTrade.',
  realTitleRus:
    'Графики и технический анализ — вопросы и ответы | ArapovTrade',
  realTitleUkr:
    'Графіки та технічний аналіз — питання та відповіді | ArapovTrade',
  realTitleEn:
    'Charts and Technical Analysis — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-chart-analysis.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 70,
},
{
  titleUkr: 'Індикатори та волатильність',
  linkUkr: 'trading-faq-indicators',
  descrEn:
    'Trading indicator Q&A: ATR, RSI, MACD, ADX, VWAP, moving averages, Bollinger Bands, and Ichimoku. Signals, limitations, and links to detailed resources.',
  titleRus: 'Индикаторы и волатильность',
  titleEn: 'Indicators and Volatility',
  descrUkr:
    'Питання та відповіді про ATR, RSI, MACD, ADX, VWAP, ковзні середні, смуги Боллінджера та Ішимоку. Сигнали, обмеження й посилання на докладні пояснення.',
  descrRus:
    'Вопросы и ответы об ATR, RSI, MACD, ADX, VWAP, скользящих средних, полосах Боллинджера и Ишимоку. Сигналы, ограничения и ссылки на подробные объяснения.',
  realTitleRus:
    'Индикаторы и волатильность — вопросы и ответы | ArapovTrade',
  realTitleUkr:
    'Індикатори та волатильність — питання та відповіді | ArapovTrade',
  realTitleEn:
    'Indicators and Volatility — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-indicators.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 71,
},
{
  titleUkr: 'Як влаштовані фінансові ринки',
  linkUkr: 'trading-faq-financial-markets',
  descrEn:
    'Financial markets Q&A: exchanges, order books, order types, Forex, leverage, futures, options, bonds, and macroeconomics. Links to detailed resources.',
  titleRus: 'Устройство финансовых рынков',
  titleEn: 'How Financial Markets Work',
  descrUkr:
    'Як працює біржа, що показує біржовий стакан і як діє кредитне плече? Відповіді на запитання про Forex, ф’ючерси, опціони й облігації.',
  descrRus:
    'Вопросы и ответы о бирже, стакане, типах ордеров, Forex, кредитном плече, фьючерсах, опционах, облигациях и макроэкономике. Ссылки на подробные материалы.',
  realTitleRus:
    'Устройство финансовых рынков — вопросы и ответы | ArapovTrade',
  realTitleUkr:
    'Як влаштовані фінансові ринки — питання та відповіді | ArapovTrade',
  realTitleEn:
    'How Financial Markets Work — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-financial-markets.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 72,
},
{
  titleUkr: 'Обʼємний аналіз, Вайкофф і Smart Money',
  linkUkr: 'trading-faq-volume-wyckoff-smc',
  descrEn:
    'Q&A on volume analysis, Volume Profile, Wyckoff, accumulation, distribution, Smart Money, liquidity, order blocks, and FVG. Links to detailed resources.',
  titleRus: 'Объёмный анализ, Вайкофф и Smart Money',
  titleEn: 'Volume Analysis, Wyckoff and Smart Money',
  descrUkr:
    'Як читати обсяги торгів і розпізнати фази накопичення та розподілу за Вайкоффом? Відповіді на запитання про Smart Money, ліквідність, ордер-блоки та FVG.',
  descrRus:
    'Как читать объёмы торгов и распознать фазы накопления и распределения по Вайкоффу? Ответы на вопросы о Smart Money, ликвидности, ордер-блоках и FVG.',
  realTitleRus:
    'Объёмный анализ, Вайкофф и Smart Money — FAQ | ArapovTrade',
  realTitleUkr:
    'Об’ємний аналіз, Вайкофф і Smart Money — FAQ | ArapovTrade',
  realTitleEn:
    'Volume Analysis, Wyckoff and Smart Money — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-volume-wyckoff-smc.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 73,
},
{
  titleUkr: 'Криптовалюти: устрій і безпека',
  linkUkr: 'trading-faq-crypto-mechanics',
  descrEn:
    'Cryptocurrency Q&A: wallets, seed phrases, stablecoins, DeFi, staking, tokenomics, perpetual futures, arbitrage, and scams. Links to detailed resources.',
  titleRus: 'Криптовалюты: устройство и безопасность',
  titleEn: 'Cryptocurrencies: Mechanics and Security',
  descrUkr:
    'Питання та відповіді про криптогаманці, seed-фрази, стейблкоїни, DeFi, стейкінг, токеноміку, фʼючерси, арбітраж і шахрайство. Посилання на докладні матеріали.',
  descrRus:
    'Вопросы и ответы о криптокошельках, seed-фразах, стейблкоинах, DeFi, стейкинге, токеномике, фьючерсах, арбитраже и мошенничестве. Ссылки на подробные материалы.',
  realTitleRus:
    'Устройство и безопасность криптовалют — FAQ | ArapovTrade',
  realTitleUkr:
    'Криптовалюти: устрій і безпека — питання та відповіді | ArapovTrade',
  realTitleEn:
    'Cryptocurrency Mechanics and Security — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-crypto-mechanics.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 74,
},
{
  titleUkr: 'Bitcoin, альткоїни та ринкові цикли',
  linkUkr: 'trading-faq-bitcoin-altcoins',
  descrEn:
    'Q&A on Bitcoin, Ethereum, Solana, XRP, halving, Bitcoin ETFs, BTC dominance, ETH/BTC, and market cycles. Links to detailed ArapovTrade resources.',
  titleRus: 'Bitcoin, альткоины и рыночные циклы',
  titleEn: 'Bitcoin, Altcoins and Market Cycles',
  descrUkr:
    'Питання та відповіді про Bitcoin, Ethereum, Solana, XRP, халвінг, Bitcoin ETF, домінування BTC, ETH/BTC і ринкові цикли. Посилання на матеріали ArapovTrade.',
  descrRus:
    'Вопросы и ответы о Bitcoin, Ethereum, Solana, XRP, халвинге, Bitcoin ETF, доминации BTC, ETH/BTC и рыночных циклах. Ссылки на материалы ArapovTrade.',
  realTitleRus:
    'Bitcoin, альткоины и рыночные циклы — вопросы и ответы | ArapovTrade',
  realTitleUkr:
    'Bitcoin, альткоїни та ринкові цикли — FAQ | ArapovTrade',
  realTitleEn:
    'Bitcoin, Altcoins and Market Cycles — Q&A | ArapovTrade',
  imgUkr:
    '/assets/img/content/trading-faq-bitcoin-altcoins.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 75,
},



  {
  titleUkr: 'Маршрути навчання трейдингу',
  linkUkr: 'library-knowledge-map',
  descrEn:
    '10 learning routes connect the 32 free course chapters with 86 thematic and 46 practical articles featuring backtests. Study the theory and apply it to charts.',
  titleRus: 'Маршруты обучения трейдингу',
  titleEn: 'Trading Learning Routes',
  descrUkr:
    '10 навчальних маршрутів: 32 розділи безкоштовного курсу, 86 тематичних і 46 практичних статей із бектестами. Вивчайте теорію та застосовуйте її на графіках.',
  descrRus:
    '10 учебных маршрутов: 32 раздела бесплатного курса, 86 тематических и 46 практических статей с бэктестами. Изучайте теорию и применяйте её на графиках.',
  realTitleRus:
    'Маршруты обучения трейдингу на ArapovTrade',
  realTitleUkr:
    'Маршрути навчання трейдингу на ArapovTrade',
  realTitleEn:
    'Trading Learning Routes on ArapovTrade',
  imgUkr:
    '/assets/img/content/library-learning-routes-v1.jpg',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 76,
},
  {
  titleUkr: 'Price Action',
  linkUkr: 'price-action',
  descrEn:
    'Learn how Price Action connects market structure, support and resistance, and candlestick reactions. Explore pullbacks, breakouts, confirmation and risk.',
  titleRus: 'Price Action',
  titleEn: 'Price Action',
  descrUkr:
    'Як Price Action поєднує структуру ринку, рівні підтримки й опору та свічкові реакції. Відкати, пробої, підтвердження сценарію та контроль ризику.',
  descrRus:
    'Как Price Action связывает структуру рынка, уровни поддержки и сопротивления и свечные реакции. Откаты, пробои, подтверждение сценария и контроль риска.',
  realTitleRus:
    'Price Action: структура рынка, уровни и свечные реакции',
  realTitleUkr:
    'Price Action: структура ринку, рівні та свічкові реакції',
  realTitleEn:
    'Price Action: Market Structure, Levels and Candlestick Reactions',
  imgUkr:
    '/assets/img/content/price-action-cover.webp',
  groupsRus: ['Трейдинг для начинающих'],
  groupsUkr: ['Трейдинг для початківців'],
  groupsEng: ['Trading for Beginners'],
  id: 77,
},



  ];
}
