import { courseChapterIds, learningRoutes, learningUnitIds, unitKey } from './learning-routes.data';
import { practiceTasks } from '../practice/practice.data';
import { selfChecks } from '../practice/selfcheck.data';
import { researchForChapter, researchForRoute, researchLearningTopics, researchTopicSlugs } from './research-learning.data';

describe('optional practical research catalogue', () => {
  it('uses one language-independent slug for every topic and maps every topic to valid course and route contexts', () => {
    const routes = new Set(learningRoutes.map(route => route.id));
    expect(researchLearningTopics.length).toBeGreaterThanOrEqual(30);
    expect(researchTopicSlugs.size).toBe(researchLearningTopics.length);
    for (const topic of researchLearningTopics) {
      expect(topic.slug).toMatch(/^[a-z0-9-]+$/);
      expect(topic.title.ru).toBeTruthy();
      expect(topic.title.uk).toBeTruthy();
      expect(topic.title.en).toBeTruthy();
      expect(topic.routes.length).toBeGreaterThan(0);
      expect(topic.chapters.length).toBeGreaterThan(0);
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

  it('preserves the original inventories', () => {
    expect(courseChapterIds.size).toBe(32);
    expect(practiceTasks.length).toBe(50);
    expect(selfChecks.length).toBe(64);
    expect(researchForRoute('unknown-route')).toEqual([]);
    expect(researchForChapter('unknown-chapter')).toEqual([]);
    expect(researchForRoute('indicators').length).toBeGreaterThanOrEqual(15);
  });
});
