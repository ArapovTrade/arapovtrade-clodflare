export const projectLabels = {
  uk: { books: 'Книги з трейдингу', courses: 'Курси трейдингу', freeCourse: 'Безкоштовний курс' },
  ru: { books: 'Книги по трейдингу', courses: 'Курсы трейдинга', freeCourse: 'Бесплатный курс' },
  en: { books: 'Trading Books', courses: 'Trading Courses', freeCourse: 'Free Course' },
} as const;

export function libraryProjects(lang: keyof typeof projectLabels) {
  const labels = projectLabels[lang];
  const base = 'https://arapovtrade.com/' + lang;
  return [
    { title: labels.books, link: base + '/books' },
    { title: labels.courses, link: base + '/studying' },
    { title: labels.freeCourse, link: base + '/freestudying/freeeducation' },
  ] as const;
}
