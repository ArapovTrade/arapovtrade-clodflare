import type { LearningLanguage, LocalizedText } from '../learning/learning-routes.data';
import type { PracticeTask } from './practice.data';
import type { SelfCheck } from './selfcheck.data';
import type {freeLabels} from './free-analysis/free-analysis.labels';
import type {labels,MANUAL,catalogLabels,tileLabels,workshopFaq} from './practice-page.copy';

type PracticeText = Omit<PracticeTask,'title'|'prompt'|'options'|'explanation'> & {
 title:string; prompt:string; options:readonly string[]; explanation:string;
};
type CheckText = {id:string;question:string;answer:string} & (
 {chapter:string;article?:never;title?:never} | {article:string;title:string;chapter?:never}
);
type PracticeCopy={labels:typeof labels[LearningLanguage];MANUAL:typeof MANUAL[LearningLanguage];catalogLabels:typeof catalogLabels[LearningLanguage];tileLabels:typeof tileLabels[LearningLanguage];workshopFaq:typeof workshopFaq[LearningLanguage]};
export type FreeAnalysisLabels=typeof freeLabels[LearningLanguage];
export interface PracticeContent {
 lang:LearningLanguage;
 copy:PracticeCopy;
 freeAnalysisLabels:FreeAnalysisLabels;
 practice:readonly PracticeTask[];
 checks:readonly SelfCheck[];
}
// This route receives one locale's strings only. The adapter maintains the
// existing LocalizedText view contract; the component checks the route locale.
const text=(value:string):LocalizedText=>({ru:value,uk:value,en:value});
export function createPracticeContent(data:{lang:LearningLanguage;practice:readonly PracticeText[];checks:readonly CheckText[];copy:PracticeCopy;freeAnalysisLabels:FreeAnalysisLabels}):PracticeContent {
 return {
  lang:data.lang,copy:data.copy,freeAnalysisLabels:data.freeAnalysisLabels,
  practice:data.practice.map(t=>({...t,title:text(t.title),prompt:text(t.prompt),options:t.options.map(text),explanation:text(t.explanation)})),
  checks:data.checks.map(t=>t.chapter!==undefined?{id:t.id,chapter:t.chapter,question:text(t.question),answer:text(t.answer)}:
    {id:t.id,article:t.article!,title:text(t.title!),question:text(t.question),answer:text(t.answer)})
 };
}
