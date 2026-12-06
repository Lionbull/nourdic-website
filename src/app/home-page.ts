import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { LocaleContent } from './content/content';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="container-site section-y">
      <h1 class="font-serif text-5xl">{{ content().hero.headline }}</h1>
      <p class="text-muted">{{ content().hero.subline }}</p>
    </main>
  `,
})
export class HomePage {
  readonly content = input.required<LocaleContent>();
}
