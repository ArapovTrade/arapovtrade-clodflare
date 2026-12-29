import { courseChapterIds, learningRoutes, learningUnitIds, unitKey } from './learning-routes.data';
import { practiceTasks } from '../practice/practice.data';
import { selfChecks } from '../practice/selfcheck.data';
import { researchForChapter, researchForRoute, researchLearningTopics, researchTopicSlugs } from './research-learning.data';

describe('optional practical research catalogue', () => {
  it('uses one language-independent slug for every topic and maps every topic to valid route and optional course contexts', () => {
    const routes = new Set(learningRoutes.map(route => route.id));
    expect(researchLearningTopics.length).toBeGreaterThanOrEqual(30);
    expect(researchTopicSlugs.size).toBe(researchLearningTopics.length);
    for (const topic of researchLearningTopics) {
      expect(topic.slug).toMatch(/^[a-z0-9-]+$/);
      expect(topic.title.ru).toBeTruthy();
      expect(topic.title.uk).toBeTruthy();
      expect(topic.title.en).toBeTruthy();
      expect(topic.routes.length).toBeGreaterThan(0);
      expect(new Set(topic.routes).size).toBe(topic.routes.length);
      expect(new Set(topic.chapters).size).toBe(topic.chapters.length);
      for (const route of topic.routes) {
        expect(routes.has(route)).toBeTrue();
        expect(researchForRoute(route)).toContain(topic);
      }
      for (const chapter of topic.chapters) {
        expect(courseChapterIds.has(chapter)).toBeTrue();
        expect(researchForChapter(chapter)).toContain(topic);
      }
      // Optional research is never a required route unit.
      expect(learningUnitIds.has(unitKey(topic.slug))).toBeFalse();
    }
  });

  it('adds four risk studies as optional shared marks in both relevant routes and course chapters', () => {
    const expected: Record<string, string[]> = {"how-to-place-stop-loss": ["howToLeave", "entry", "system"], "how-to-choose-take-profit": ["howToLeave", "entry", "system"], "how-to-manage-a-trade": ["howToLeave", "system"], "how-to-calculate-position-size-and-risk": ["size", "system"]};
    for (const [slug, chapters] of Object.entries(expected)) {
      const topic = researchLearningTopics.find(item => item.slug === slug);
      expect(topic).toBeDefined();
      expect(topic!.routes).toEqual(['risk', 'system']);
      expect(topic!.chapters).toEqual(chapters);
      expect(researchForRoute('risk')).toContain(topic!);
      expect(researchForRoute('system')).toContain(topic!);
      expect(learningUnitIds.has(unitKey(slug))).toBeFalse();
      for (const chapter of chapters) expect(researchForChapter(chapter)).toContain(topic!);
    }
  });

  it('adds the eight final studies only to learning routes and route practice, never the course', () => {
    const expected: Record<string, string[]> = {"how-to-filter-false-trading-signals": ["system", "price", "indicators"], "how-to-trade-trend-pullbacks": ["price", "system"], "how-to-trade-sideways-market": ["price", "system"], "how-to-combine-indicators-in-trading-system": ["indicators", "system"], "how-leverage-affects-trading-results": ["risk", "crypto"], "how-averaging-affects-trading-results": ["risk", "system"], "how-to-reenter-after-stop-loss": ["risk", "psychology", "system"], "how-losing-streak-affects-trading-capital": ["risk", "psychology"], "how-to-use-ai-in-trading": ["system", "risk"]};
    for (const [slug, routes] of Object.entries(expected)) {
      const topic = researchLearningTopics.find(item => item.slug === slug);
      expect(topic).toBeDefined();
      expect(topic!.routes).toEqual(routes);
      expect(topic!.chapters).toEqual([]);
      for (const route of learningRoutes) {
        expect(researchForRoute(route.id).includes(topic!)).toBe(routes.includes(route.id));
      }
      for (const chapter of courseChapterIds) {
        expect(researchForChapter(chapter)).not.toContain(topic!);
      }
      expect(learningUnitIds.has(unitKey(slug))).toBeFalse();
    }
    expect(researchLearningTopics.length).toBe(46);
    expect(researchLearningTopics.filter(topic => topic.chapters.length === 0).map(topic => topic.slug)).toEqual(Object.keys(expected));
  });

  it('orders volume and risk research by learning prerequisites without changing membership', () => {
    const volume = researchForRoute('volume').map(topic => topic.slug);
    expect(volume).toEqual([
      'how-to-use-trading-volume', 'how-to-use-effort-and-result', 'how-to-trade-spring-upthrust',
      'how-to-use-liquidity-in-trading', 'how-to-trade-liquidity-sweep', 'how-to-use-bos-choch',
      'how-to-use-order-block', 'how-to-trade-fair-value-gap'
    ]);
    const risk = researchForRoute('risk').map(topic => topic.slug);
    expect(risk.slice(0, 4)).toEqual([
      'how-to-place-stop-loss', 'how-to-calculate-position-size-and-risk',
      'how-to-choose-take-profit', 'how-to-manage-a-trade'
    ]);
    expect(risk.length).toBe(9);
  });

  it('preserves the original inventories', () => {
    expect(courseChapterIds.size).toBe(32);
    expect(practiceTasks.length).toBe(50);
    expect(selfChecks.length).toBe(64);
    expect(researchForRoute('unknown-route')).toEqual([]);
    expect(researchForChapter('unknown-chapter')).toEqual([]);
    expect(researchForRoute('indicators').length).toBeGreaterThanOrEqual(15);
  });
});
