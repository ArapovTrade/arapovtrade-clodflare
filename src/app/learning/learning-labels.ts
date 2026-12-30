import { LearningLanguage } from './learning-routes.data';
export const learningLabels = {
 ru: {
  markApplied:'Отметить статью как изученную', appliedTitle:'Прогресс практических статей', appliedNav:'Навигация по обучению',
  optionalNote:'Этот раздел можно пропустить. Прочитанные статьи учитываются только в общем прогрессе.',
  chooseOther:'Выбрать другой маршрут', current:'Текущий маршрут', progress:'Мой прогресс', courseProgress:'Прогресс курса', courseReturn:'К программе курса', heading:'Выберите учебный маршрут', subtitle:'10 маршрутов: от основ до практического анализа',
  total:'Материалов изучено', materials:'материалов', selected:'Активный маршрут', done:'Изучено', continue:'Продолжить обучение', start:'Начать маршрут',
  completed:'Маршрут изучен', review:'Повторить маршрут', save:'Прогресс сохраняется автоматически. Без регистрации.',
  unavailable:'Сохранение недоступно в этом браузере. Прогресс действует до закрытия страницы.',
  browserNote:'Прогресс хранится локально в этом браузере. На другом устройстве он не переносится.',
  course:'Глава курса', article:'Статья', faq:'Вопросы и ответы по теме', practice:'Архив практических разборов', workshop:'Перейти к практике', replay:'Торговый тренажёр', map:'К маршрутам обучения', returnRoute:'Вернуться к маршруту', continueRoute:'Продолжить маршрут', routeOverview:'Прогресс маршрута',
  markArticle:'Отметить как изученную', markedArticle:'Статья изучена', markChapter:'Отметить главу как изученную', markedChapter:'Глава изучена',
  undo:'Отменить отметку', articleTitle:'Закончили изучение статьи?', articleSub:'Отметьте её, чтобы сохранить свой прогресс.',
  of:'из', available:'Учебные материалы'
 },
 uk: {
  markApplied:'Позначити статтю як вивчену', appliedTitle:'Прогрес практичних статей', appliedNav:'Навігація навчанням',
  optionalNote:'Цей розділ можна пропустити. Прочитані статті враховуються лише в загальному прогресі.',
  chooseOther:'Вибрати інший маршрут', current:'Поточний маршрут', progress:'Мій прогрес', courseProgress:'Прогрес курсу', courseReturn:'До програми курсу', heading:'Виберіть навчальний маршрут', subtitle:'10 маршрутів: від основ до практичного аналізу',
  total:'Матеріалів вивчено', materials:'матеріалів', selected:'Активний маршрут', done:'Вивчено', continue:'Продовжити навчання', start:'Почати маршрут',
  completed:'Маршрут вивчено', review:'Повторити маршрут', save:'Прогрес зберігається автоматично. Без реєстрації.',
  unavailable:'Збереження недоступне в цьому браузері. Прогрес діє до закриття сторінки.',
  browserNote:'Прогрес зберігається локально в цьому браузері. На інший пристрій він не переноситься.',
  course:'Розділ курсу', article:'Стаття', faq:'Запитання та відповіді за темою', practice:'Архів практичних розборів', workshop:'Перейти до практики', replay:'Торговий тренажер', map:'До навчальних маршрутів', returnRoute:'Повернутися до маршруту', continueRoute:'Продовжити маршрут', routeOverview:'Прогрес маршруту',
  markArticle:'Позначити як вивчену', markedArticle:'Статтю вивчено', markChapter:'Позначити розділ як вивчений', markedChapter:'Розділ вивчено',
  undo:'Скасувати позначку', articleTitle:'Закінчили вивчення статті?', articleSub:'Позначте її, щоб зберегти свій прогрес.',
  of:'з', available:'Навчальні матеріали'
 },
 en: {
  markApplied:'Mark article as studied', appliedTitle:'Practical article progress', appliedNav:'Learning navigation',
  optionalNote:'You can skip this section. These articles count only towards your overall progress.',
  chooseOther:'Choose another route', current:'Current route', progress:'My progress', courseProgress:'Course progress', courseReturn:'Course syllabus', heading:'Choose a learning route', subtitle:'10 routes: from foundations to practical analysis',
  total:'Materials completed', materials:'materials', selected:'Active route', done:'Completed', continue:'Continue learning', start:'Start route',
  completed:'Route completed', review:'Review route', save:'Progress is saved automatically. No registration.',
  unavailable:'Saving is unavailable in this browser. Progress lasts until you close the page.',
  browserNote:'Progress is stored locally in this browser and does not transfer to another device.',
  course:'Course chapter', article:'Article', faq:'Questions and answers on this topic', practice:'Practical analysis archive', workshop:'Go to practice', replay:'Trading simulator', map:'Learning routes', returnRoute:'Return to route', continueRoute:'Continue route', routeOverview:'Route progress',
  markArticle:'Mark as studied', markedArticle:'Article studied', markChapter:'Mark chapter as studied', markedChapter:'Chapter studied',
  undo:'Undo completion', articleTitle:'Finished studying this article?', articleSub:'Mark it to save your progress.',
  of:'of', available:'Learning materials'
 }
} satisfies Record<LearningLanguage, Record<string, string>>;
