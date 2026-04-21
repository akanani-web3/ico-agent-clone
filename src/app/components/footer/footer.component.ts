import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  standalone: false
})
export class FooterComponent {

  currentLanguage = '';

  readonly items = [
    { title: 'footer_navigation.whitepaper', link: '' },
    { title: 'footer_navigation.terms', link: '' },
    { title: 'footer_navigation.privacy', link: '' },
  ];

  constructor() {

  }

}
