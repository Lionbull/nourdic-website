import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type Locale = 'fi' | 'en';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="container-site section-y">
      <h1 class="font-serif text-5xl">NOURDIC</h1>
      <p class="text-muted">{{ locale() }}</p>
    </main>
  `,
})
export class HomePage {
  readonly locale = input.required<Locale>();
}
