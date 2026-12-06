import { ChangeDetectionStrategy, Component } from '@angular/core';
import content from 'virtual:nourdic-content/fi';
import { HomePage } from '../home-page';

@Component({
  selector: 'app-home-fi',
  imports: [HomePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-home-page [content]="content" />`,
})
export default class HomeFiPage {
  protected readonly content = content;
}
