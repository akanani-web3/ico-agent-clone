import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LangChangeEvent, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-banner',
  templateUrl: './banner.component.html',
  styleUrl: './banner.component.scss',
  standalone: false,
})
export class BannerComponent {
  lang: string = '';

  readonly badges = [
    { icon: '/assets/images/svg-icons/icon-certik.svg', alt: 'Certik', label: 'Certik' },
    { icon: '/assets/images/svg-icons/icon-credshields.svg', alt: 'CredShields', label: 'CredShields' },
    { icon: '/assets/images/svg-icons/icon-solidproof.svg', alt: 'SolidProof', label: 'SolidProof' },
  ];

  readonly whyNowBullets = [
    'banner.why_now_bullet_1',
    'banner.why_now_bullet_2',
    'banner.why_now_bullet_3',
  ];

  readonly stats = [
    { value: 'banner.stat_1_value', label: 'banner.stat_1_label' },
    { value: 'banner.stat_2_value', label: 'banner.stat_2_label' },
    { value: 'banner.stat_3_value', label: 'banner.stat_3_label' },
    { value: 'banner.stat_4_value', label: 'banner.stat_4_label' },
  ];

  private readonly translate = inject(TranslateService);

  constructor() {
    this.translate.onLangChange.pipe(takeUntilDestroyed()).subscribe((params: LangChangeEvent) => {
      this.lang = params.lang;
    });
  }
}
