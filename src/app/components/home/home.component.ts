import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  standalone: false,
})
export class HomeComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  scrollToBanner(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.document.querySelector('app-banner')?.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
