import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HomePage } from '../home-page';

@Component({
  selector: 'app-home-fi',
  imports: [HomePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-home-page locale="fi" />`,
})
export default class HomeFiPage {}
