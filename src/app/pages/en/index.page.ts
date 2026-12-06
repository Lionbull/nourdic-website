import { ChangeDetectionStrategy, Component } from '@angular/core';
import content from 'virtual:nourdic-content/en';
import { HomePage } from '../../home-page';

@Component({
  selector: 'app-home-en',
  imports: [HomePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-home-page [content]="content" />`,
})
export default class HomeEnPage {
  protected readonly content = content;
}
