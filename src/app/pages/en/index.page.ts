import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HomePage } from '../../home-page';

@Component({
  selector: 'app-home-en',
  imports: [HomePage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-home-page locale="en" />`,
})
export default class HomeEnPage {}
