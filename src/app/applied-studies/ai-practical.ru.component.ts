import { Component } from '@angular/core';
import { AppliedStudyComponent } from './applied-study.component';
import { AiPromptCopy } from './ai-practical-copy';
@Component({selector:'app-applied-ai-practical-ru',standalone:true,imports:[AppliedStudyComponent],templateUrl:'./ai-practical.ru.html',styleUrl:'./ai-practical.component.scss',host:{'(click)':'copyPrompt($event)'}})
export class AppliedAiPracticalRuComponent extends AiPromptCopy { readonly locale = 'ru' as const; }
