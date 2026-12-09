import { LanguageCode } from '../types/artlab';

export const SUPPORTED_LANGUAGES: { code: LanguageCode; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'EN' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語' },
  { code: 'ko', label: 'Korean', nativeLabel: '한국어' },
];

type TranslationKey =
  | 'nav.explore'
  | 'nav.categories'
  | 'nav.collections'
  | 'nav.about'
  | 'nav.contact'
  | 'nav.favourites'
  | 'nav.account'
  | 'nav.admin'
  | 'hero.headline'
  | 'hero.supporting'
  | 'hero.ctaPrimary'
  | 'hero.ctaSecondary'
  | 'search.placeholder'
  | 'section.featuredCategories'
  | 'section.trending'
  | 'section.newArrivals'
  | 'section.collections'
  | 'section.marketplaces'
  | 'section.story'
  | 'section.newsletter'
  | 'pdp.chooseDestination'
  | 'pdp.showcaseNotice'
  | 'pdp.visualOnly'
  | 'pdp.related'
  | 'common.viewAll'
  | 'common.saveFavourite'
  | 'common.saved'
  | 'common.share'
  | 'common.signInGoogle'
  | 'common.signOut';

const DICTIONARY: Record<LanguageCode, Record<TranslationKey, string>> = {
  en: {
    'nav.explore': 'Explore',
    'nav.categories': 'Categories',
    'nav.collections': 'Collections',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.favourites': 'Favourites',
    'nav.account': 'Sign In',
    'nav.admin': 'Admin Studio',
    'hero.headline': 'Discover Art Beyond Imagination.',
    'hero.supporting':
      "Explore unique original artwork, creative illustrations and extraordinary merchandise from MJSharmii's ArtLab.",
    'hero.ctaPrimary': 'Explore Collections',
    'hero.ctaSecondary': 'Discover New Arrivals',
    'search.placeholder': 'Search original designs, stickers, apparel, dragons...',
    'section.featuredCategories': 'Curated Categories',
    'section.trending': 'Trending Designs',
    'section.newArrivals': 'New Arrivals',
    'section.collections': 'Popular Collections',
    'section.marketplaces': 'Partner Shopping Destinations',
    'section.story': 'Inside the ArtLab',
    'section.newsletter': 'Studio Dispatch',
    'pdp.chooseDestination': 'Choose Your Shopping Destination',
    'pdp.showcaseNotice':
      'Purchases, payments, shipping, and returns are completed directly on the selected independent marketplace.',
    'pdp.visualOnly': 'Artwork presented for visual discovery only.',
    'pdp.related': 'Related Designs',
    'common.viewAll': 'View All',
    'common.saveFavourite': 'Save to Favourites',
    'common.saved': 'Saved in Favourites',
    'common.share': 'Share Artwork',
    'common.signInGoogle': 'Sign in with Google',
    'common.signOut': 'Sign Out',
  },
  ta: {
    'nav.explore': 'ஆராய்க',
    'nav.categories': 'வகைகள்',
    'nav.collections': 'தொகுப்புகள்',
    'nav.about': 'எங்களைப் பற்றி',
    'nav.contact': 'தொடர்பு',
    'nav.favourites': 'விருப்பங்கள்',
    'nav.account': 'உள்நுழைய',
    'nav.admin': 'நிர்வாகம்',
    'hero.headline': 'கற்பனைக்கு அப்பாற்பட்ட கலையைக் கண்டறியுங்கள்.',
    'hero.supporting':
      "MJSharmii's ArtLab உலகின் அசல் ஓவியங்கள், படைப்பாற்றல் வடிவமைப்புகள் மற்றும் தனித்துவமான பொருட்களை ஆராயுங்கள்.",
    'hero.ctaPrimary': 'தொகுப்புகளைப் பார்க்க',
    'hero.ctaSecondary': 'புதிய வரவுகள்',
    'search.placeholder': 'ஓவியங்கள், ஸ்டிக்கர்கள், ஆடைகள் தேடுங்கள்...',
    'section.featuredCategories': 'சிறப்பு வகைகள்',
    'section.trending': 'பிரபல வடிவமைப்புகள்',
    'section.newArrivals': 'புதிய வரவுகள்',
    'section.collections': 'பிரபல தொகுப்புகள்',
    'section.marketplaces': 'வெளிப்புற சந்தை இடங்கள்',
    'section.story': 'ArtLab கதை',
    'section.newsletter': 'செய்திமடல்',
    'pdp.chooseDestination': 'உங்கள் வாங்கும் இடத்தைத் தேர்ந்தெடுக்கவும்',
    'pdp.showcaseNotice':
      'கொள்முதல், கட்டணம் மற்றும் டெலிவரி அனைத்தும் தேர்ந்தெடுக்கப்பட்ட வெளிப்புற சந்தையில் நேரடியாக நடைபெறும்.',
    'pdp.visualOnly': 'கலைப்படைப்புகள் காட்சிப்படுத்தலுக்காக மட்டுமே.',
    'pdp.related': 'தொடர்புடைய வடிவமைப்புகள்',
    'common.viewAll': 'அனைத்தும் பார்க்க',
    'common.saveFavourite': 'விருப்பத்தில் சேர்',
    'common.saved': 'சேமிக்கப்பட்டது',
    'common.share': 'பகிர்க',
    'common.signInGoogle': 'Google மூலம் உள்நுழையவும்',
    'common.signOut': 'வெளியேறு',
  },
  hi: {
    'nav.explore': 'खोजें',
    'nav.categories': 'श्रेणियाँ',
    'nav.collections': 'संग्रह',
    'nav.about': 'परिचय',
    'nav.contact': 'संपर्क',
    'nav.favourites': 'पसंदीदा',
    'nav.account': 'साइन इन',
    'nav.admin': 'एडमिन स्टूडियो',
    'hero.headline': 'कल्पना से परे कला की खोज करें।',
    'hero.supporting':
      "MJSharmii's ArtLab की दुनिया से मौलिक कलाकृतियाँ, रचनात्मक डिज़ाइन और अनोखे मर्चेंडाइज़ देखें।",
    'hero.ctaPrimary': 'संग्रह देखें',
    'hero.ctaSecondary': 'नए आगमन देखें',
    'search.placeholder': 'मूल डिज़ाइन, स्टिकर, परिधान खोजें...',
    'section.featuredCategories': 'प्रमुख श्रेणियाँ',
    'section.trending': 'लोकप्रिय डिज़ाइन',
    'section.newArrivals': 'नए आगमन',
    'section.collections': 'लोकप्रिय संग्रह',
    'section.marketplaces': 'बाज़ार गंतव्य',
    'section.story': 'स्टूडियो की कहानी',
    'section.newsletter': 'स्टूडियो न्यूज़लेटर',
    'pdp.chooseDestination': 'अपना शॉपिंग गंतव्य चुनें',
    'pdp.showcaseNotice':
      'खरीद, भुगतान और शिपिंग सीधे चयनित बाहरी बाज़ार पर पूर्ण होते हैं।',
    'pdp.visualOnly': 'कलाकृतियाँ केवल दृश्य खोज के लिए प्रस्तुत हैं।',
    'pdp.related': 'संबंधित डिज़ाइन',
    'common.viewAll': 'सभी देखें',
    'common.saveFavourite': 'पसंदीदा में सहेजें',
    'common.saved': 'सहेजा गया',
    'common.share': 'साझा करें',
    'common.signInGoogle': 'Google से साइन इन करें',
    'common.signOut': 'साइन आउट',
  },
  ja: {
    'nav.explore': '探す',
    'nav.categories': 'カテゴリー',
    'nav.collections': 'コレクション',
    'nav.about': '概要',
    'nav.contact': 'お問い合わせ',
    'nav.favourites': 'お気に入り',
    'nav.account': 'ログイン',
    'nav.admin': '管理スタジオ',
    'hero.headline': '想像を超えたアートに出会う。',
    'hero.supporting':
      "MJSharmii's ArtLabのオリジナルアート作品、クリエイティブデザイン、限定マーチャンダイズをご覧ください。",
    'hero.ctaPrimary': 'コレクションを見る',
    'hero.ctaSecondary': '新着作品を見る',
    'search.placeholder': 'オリジナル作品、ステッカー、アパレルを検索...',
    'section.featuredCategories': '厳選カテゴリー',
    'section.trending': 'トレンドデザイン',
    'section.newArrivals': '新着デザイン',
    'section.collections': '人気コレクション',
    'section.marketplaces': '提携マーケットプレイス',
    'section.story': 'ArtLabについて',
    'section.newsletter': 'スタジオ通信',
    'pdp.chooseDestination': '購入先マーケットプレイスを選択',
    'pdp.showcaseNotice':
      '購入・決済・配送はすべて選択した外部マーケットプレイス上で直接行われます。',
    'pdp.visualOnly': 'アート作品は閲覧専用として展示されています。',
    'pdp.related': '関連デザイン',
    'common.viewAll': 'すべて見る',
    'common.saveFavourite': 'お気に入りに追加',
    'common.saved': 'お気に入り済み',
    'common.share': '共有する',
    'common.signInGoogle': 'Googleでログイン',
    'common.signOut': 'ログアウト',
  },
  ko: {
    'nav.explore': '탐색',
    'nav.categories': '카테고리',
    'nav.collections': '컬렉션',
    'nav.about': '소개',
    'nav.contact': '문의',
    'nav.favourites': '즐겨찾기',
    'nav.account': '로그인',
    'nav.admin': '관리자 스튜디오',
    'hero.headline': '상상을 넘어선 아트를 만나보세요.',
    'hero.supporting':
      "MJSharmii's ArtLab의 오리지널 아트워크, 크리에이티브 디자인, 특별한 굿즈를 탐색해 보세요.",
    'hero.ctaPrimary': '컬렉션 보기',
    'hero.ctaSecondary': '신규 디자인 보기',
    'search.placeholder': '오리지널 디자인, 스티커, 의류 검색...',
    'section.featuredCategories': '큐레이션 카테고리',
    'section.trending': '인기 디자인',
    'section.newArrivals': '신규 작품',
    'section.collections': '인기 컬렉션',
    'section.marketplaces': '파트너 마켓플레이스',
    'section.story': 'ArtLab 스토리',
    'section.newsletter': '스튜디오 뉴스레터',
    'pdp.chooseDestination': '쇼핑할 마켓플레이스 선택',
    'pdp.showcaseNotice':
      '결제, 배송 및 주문 처리는 선택한 외부 마켓플레이스에서 직접 진행됩니다.',
    'pdp.visualOnly': '아트워크는 시각적 감상 및 탐색 전용입니다.',
    'pdp.related': '관련 디자인',
    'common.viewAll': '모두 보기',
    'common.saveFavourite': '즐겨찾기 저장',
    'common.saved': '저장됨',
    'common.share': '공유하기',
    'common.signInGoogle': 'Google로 로그인',
    'common.signOut': '로그아웃',
  },
};

export function translate(lang: LanguageCode, key: TranslationKey): string {
  return DICTIONARY[lang]?.[key] ?? DICTIONARY.en[key];
}

export function formatCurrency(amount: number, currency = 'USD', lang: LanguageCode = 'en'): string {
  try {
    return new Intl.NumberFormat(lang === 'en' ? 'en-US' : lang, {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatLocalizedDate(value: unknown, lang: LanguageCode = 'en'): string {
  if (!value) return '—';
  let date: Date | null = null;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    date = (value as { toDate: () => Date }).toDate();
  } else if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  }
  if (!date) return '—';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}
