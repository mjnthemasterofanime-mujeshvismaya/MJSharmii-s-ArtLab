import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { deleteUser, onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGooglePopup,
  signOutAccount,
  testConnection,
} from '../lib/firebase';
import { translate } from '../lib/i18n';
import {
  DEFAULT_COLLECTION_COVERS,
  DEFAULT_SITE_SETTINGS,
  GALLERY_HERO_ART_IMAGE,
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  INITIAL_MARKETPLACES,
  INITIAL_SHOWCASE_PRODUCTS,
} from '../data/catalogShowcase';
import {
  normalizeToOfficialCoreCategories,
  OFFICIAL_CORE_CATEGORIES,
  OfficialCategoryDefinition,
  parseProductGenres,
  resolveProductCategory,
} from '../lib/officialCategories';
import {
  ArtCollection,
  Category,
  FavouriteItem,
  LanguageCode,
  Marketplace,
  Product,
  ProductMarketplaceLink,
  RecentlyViewedItem,
  SiteSettings,
} from '../types/artlab';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'info' | 'success' | 'error';
}

interface ArtLabContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: Parameters<typeof translate>[1]) => string;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  deleteAccountData: () => Promise<void>;
  products: Product[];
  categories: OfficialCategoryDefinition[];
  collections: ArtCollection[];
  marketplaces: Marketplace[];
  siteSettings: SiteSettings;
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  favourites: FavouriteItem[];
  isFavourite: (productId: string) => boolean;
  toggleFavourite: (product: Product) => Promise<void>;
  recentlyViewed: RecentlyViewedItem[];
  recordProductView: (product: Product) => Promise<void>;
  recordOutboundClick: (product: Product, link: ProductMarketplaceLink) => Promise<void>;
  fetchProductMarketplaceLinks: (productId: string) => Promise<ProductMarketplaceLink[]>;
  productLinksMap: Record<string, ProductMarketplaceLink[]>;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: string) => void;
}

const ArtLabContext = createContext<ArtLabContextValue | null>(null);

const GUEST_FAVS_KEY = 'artlab_guest_favourites';
const GUEST_RECENT_KEY = 'artlab_guest_recently_viewed';
const LANG_KEY = 'artlab-lang';

function isUnprovidedAssetPath(path?: string): boolean {
  if (!path) return false;
  return path.startsWith('/src/assets/images/') || path.startsWith('svg:');
}

export const ArtLabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(LANG_KEY) as LanguageCode | null;
    return saved && ['en', 'ta', 'hi', 'ja', 'ko'].includes(saved) ? saved : 'en';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [products, setProducts] = useState<Product[]>(INITIAL_SHOWCASE_PRODUCTS);
  const [categories, setCategories] = useState<OfficialCategoryDefinition[]>(OFFICIAL_CORE_CATEGORIES);
  const [collections, setCollections] = useState<ArtCollection[]>(INITIAL_COLLECTIONS);
  const [marketplaces, setMarketplaces] = useState<Marketplace[]>(INITIAL_MARKETPLACES);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [productLinksMap, setProductLinksMap] = useState<Record<string, ProductMarketplaceLink[]>>({});
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [favourites, setFavourites] = useState<FavouriteItem[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_FAVS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_RECENT_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Ensure light mode is permanently enforced and remove any cached dark mode flag
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('artlab-theme');
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem(LANG_KEY, lang);
  }, []);

  const t = useCallback((key: Parameters<typeof translate>[1]) => translate(language, key), [language]);

  useEffect(() => {
    testConnection();
  }, []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [catSnap, colSnap, mktSnap, prodSnap, settingsSnap] = await Promise.all([
        getDocs(query(collection(db, 'categories'), where('isActive', '==', true), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'collections'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'marketplaces'), where('isEnabled', '==', true), limit(25))).catch(() => null),
        getDocs(query(collection(db, 'products'), where('status', '==', 'published'), limit(120))).catch(() => null),
        getDoc(doc(db, 'site_settings', 'default')).catch(() => null),
      ]);

      if (catSnap && !catSnap.empty) {
        const loadedCats = catSnap.docs.map((d) => d.data() as Category);
        setCategories(normalizeToOfficialCoreCategories(loadedCats));
      } else {
        setCategories(normalizeToOfficialCoreCategories(INITIAL_CATEGORIES));
      }

      if (colSnap && !colSnap.empty) {
        const loadedCols = colSnap.docs
          .map((d) => d.data() as ArtCollection)
          .map((col) => {
            const invalid = !col.coverImage || isUnprovidedAssetPath(col.coverImage);
            const fallbackCover =
              DEFAULT_COLLECTION_COVERS[col.id] || DEFAULT_COLLECTION_COVERS[col.slug] || '';
            return invalid ? { ...col, coverImage: fallbackCover } : col;
          })
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setCollections(loadedCols);
      } else {
        setCollections(INITIAL_COLLECTIONS);
      }

      if (mktSnap && !mktSnap.empty) {
        const loadedMkts = mktSnap.docs
          .map((d) => d.data() as Marketplace)
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setMarketplaces(loadedMkts);
      } else {
        setMarketplaces(INITIAL_MARKETPLACES);
      }

      if (prodSnap && !prodSnap.empty) {
        const dbProducts = prodSnap.docs
          .map((d) => d.data() as Product)
          .filter((p) => !isUnprovidedAssetPath(p.mainImage))
          .map((p) => {
            const resolved = resolveProductCategory(p);
            const artGenres = parseProductGenres(p.artGenre, p.artGenres);
            return {
              ...p,
              artGenres,
              ...(resolved.isOfficial && p.categoryId !== resolved.categoryId
                ? { categoryId: resolved.categoryId, categoryName: resolved.categoryName }
                : {}),
            };
          });
        const dbIds = new Set(dbProducts.map((p) => p.id));
        const dbSlugs = new Set(dbProducts.map((p) => p.slug));
        const mergedProducts = [
          ...dbProducts,
          ...INITIAL_SHOWCASE_PRODUCTS.filter((b) => !dbIds.has(b.id) && !dbSlugs.has(b.slug)),
        ];
        setProducts(mergedProducts);

        const linkEntries = await Promise.all(
          dbProducts.slice(0, 60).map(async (prod) => {
            try {
              const linkSnap = await getDocs(
                query(
                  collection(db, 'products', prod.id, 'marketplace_links'),
                  where('isVisible', '==', true),
                  limit(10)
                )
              );
              const list = linkSnap.docs
                .map((d) => d.data() as ProductMarketplaceLink)
                .filter((l) => l.availability !== 'unavailable' && l.productUrl.startsWith('https://'));
              return [prod.id, list] as const;
            } catch {
              return [prod.id, [] as ProductMarketplaceLink[]] as const;
            }
          })
        );
        setProductLinksMap(Object.fromEntries(linkEntries));
      } else {
        setProducts(INITIAL_SHOWCASE_PRODUCTS);
        setProductLinksMap({});
      }

      if (settingsSnap && settingsSnap.exists()) {
        const loadedSettings = settingsSnap.data() as SiteSettings;
        const legacyHero =
          !loadedSettings.heroImage ||
          isUnprovidedAssetPath(loadedSettings.heroImage) ||
          loadedSettings.heroImage.includes('MJSharmii_s_ArtLab_logo_0d936c2c.png');
        setSiteSettings({
          ...loadedSettings,
          heroImage: legacyHero ? GALLERY_HERO_ART_IMAGE : loadedSettings.heroImage,
        });
      }
    } catch (error) {
      console.warn('Using studio catalog baseline:', error);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const isBootstrap =
          firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL && firebaseUser.emailVerified === true;
        let adminDocExists = false;
        if (!isBootstrap) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
            adminDocExists = adminSnap.exists();
          } catch {
            adminDocExists = false;
          }
        }
        setIsAdmin(isBootstrap || adminDocExists);

        try {
          if (firebaseUser.emailVerified) {
            const userRef = doc(db, 'users', firebaseUser.uid);
            const userSnap = await getDoc(userRef);
            if (!userSnap.exists()) {
              await setDoc(userRef, {
                uid: firebaseUser.uid,
                displayName: firebaseUser.displayName || 'ArtLab Visitor',
                preferredLanguage: language,
                themePreference: 'light',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'profile');
            const privateSnap = await getDoc(privateRef);
            if (!privateSnap.exists()) {
              await setDoc(privateRef, {
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                photoURL: firebaseUser.photoURL || '',
                savedCollectionIds: [],
                updatedAt: serverTimestamp(),
              });
            }
          }

          const favSnap = await getDocs(
            query(
              collection(db, 'users', firebaseUser.uid, 'favourites'),
              where('userId', '==', firebaseUser.uid),
              limit(80)
            )
          );
          setFavourites(favSnap.docs.map((d) => d.data() as FavouriteItem));

          const recentSnap = await getDocs(
            query(
              collection(db, 'users', firebaseUser.uid, 'recently_viewed'),
              where('userId', '==', firebaseUser.uid),
              orderBy('viewedAt', 'desc'),
              limit(20)
            )
          ).catch(() => null);
          if (recentSnap) {
            setRecentlyViewed(recentSnap.docs.map((d) => d.data() as RecentlyViewedItem));
          }
        } catch (err) {
          console.warn('User profile sync note:', err);
        }
      } else {
        setIsAdmin(false);
        try {
          const rawFavs = localStorage.getItem(GUEST_FAVS_KEY);
          setFavourites(rawFavs ? JSON.parse(rawFavs) : []);
          const rawRecent = localStorage.getItem(GUEST_RECENT_KEY);
          setRecentlyViewed(rawRecent ? JSON.parse(rawRecent) : []);
        } catch {
          setFavourites([]);
          setRecentlyViewed([]);
        }
      }
      setAuthReady(true);
    });

    return unsubscribe;
  }, [language]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithGooglePopup();
      showToast('Signed in to MJSharmii’s ArtLab', 'success');
    } catch (error) {
      showToast('Sign-in was cancelled or unavailable.', 'error');
      console.error(error);
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOutAccount();
    showToast('Signed out', 'info');
  }, [showToast]);

  const deleteAccountData = useCallback(async () => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    try {
      await deleteDoc(doc(db, 'users', uid, 'private', 'profile')).catch(() => null);
      await deleteDoc(doc(db, 'users', uid)).catch(() => null);
      await deleteUser(auth.currentUser);
      showToast('Your account profile has been removed.', 'success');
    } catch (error) {
      showToast('Please re-authenticate before deleting your account.', 'error');
      console.error(error);
    }
  }, [showToast]);

  const isFavourite = useCallback(
    (productId: string) => favourites.some((f) => f.productId === productId),
    [favourites]
  );

  const toggleFavourite = useCallback(
    async (product: Product) => {
      const exists = favourites.some((f) => f.productId === product.id);
      if (user && user.emailVerified) {
        const favPath = `users/${user.uid}/favourites`;
        try {
          if (exists) {
            await deleteDoc(doc(db, favPath, product.id));
            setFavourites((prev) => prev.filter((f) => f.productId !== product.id));
            showToast('Removed from Favourites', 'info');
          } else {
            const item: FavouriteItem = {
              productId: product.id,
              userId: user.uid,
              productTitle: product.title,
              productSlug: product.slug,
              mainImage: product.mainImage,
              categoryName: product.categoryName,
              createdAt: serverTimestamp(),
            };
            await setDoc(doc(db, favPath, product.id), item);
            setFavourites((prev) => [item, ...prev]);
            showToast('Saved to Favourites', 'success');
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, favPath);
        }
      } else {
        const updated = exists
          ? favourites.filter((f) => f.productId !== product.id)
          : [
              {
                productId: product.id,
                userId: 'guest',
                productTitle: product.title,
                productSlug: product.slug,
                mainImage: product.mainImage,
                categoryName: product.categoryName,
                createdAt: new Date().toISOString(),
              },
              ...favourites,
            ];
        setFavourites(updated);
        localStorage.setItem(GUEST_FAVS_KEY, JSON.stringify(updated));
        showToast(exists ? 'Removed from Favourites' : 'Saved to Favourites', exists ? 'info' : 'success');
      }
    },
    [favourites, showToast, user]
  );

  const recordProductView = useCallback(
    async (product: Product) => {
      const entry: RecentlyViewedItem = {
        productId: product.id,
        userId: user?.uid || 'guest',
        productTitle: product.title,
        productSlug: product.slug,
        mainImage: product.mainImage,
        viewedAt: new Date().toISOString(),
      };
      setRecentlyViewed((prev) => {
        const filtered = prev.filter((item) => item.productId !== product.id);
        const next = [entry, ...filtered].slice(0, 12);
        if (!user) {
          localStorage.setItem(GUEST_RECENT_KEY, JSON.stringify(next));
        }
        return next;
      });

      if (!product.isBaselineOnly) {
        try {
          await updateDoc(doc(db, 'products', product.id), {
            viewCount: increment(1),
          });
        } catch {
          // Non-blocking telemetry update
        }
        if (user && user.emailVerified) {
          try {
            await setDoc(doc(db, 'users', user.uid, 'recently_viewed', product.id), {
              productId: product.id,
              userId: user.uid,
              productTitle: product.title,
              productSlug: product.slug,
              mainImage: product.mainImage,
              viewedAt: serverTimestamp(),
            });
          } catch {
            // Non-blocking sync
          }
        }
      }
    },
    [user]
  );

  const fetchProductMarketplaceLinks = useCallback(async (productId: string): Promise<ProductMarketplaceLink[]> => {
    try {
      const snap = await getDocs(
        query(
          collection(db, 'products', productId, 'marketplace_links'),
          where('isVisible', '==', true),
          limit(20)
        )
      );
      return snap.docs.map((d) => d.data() as ProductMarketplaceLink);
    } catch {
      return [];
    }
  }, []);

  const recordOutboundClick = useCallback(async (product: Product, link: ProductMarketplaceLink) => {
    if (product.isBaselineOnly) return;
    const clickId = `clk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    try {
      await Promise.all([
        setDoc(doc(db, 'outbound_clicks', clickId), {
          id: clickId,
          productId: product.id,
          productTitle: product.title.slice(0, 140),
          marketplaceId: link.marketplaceId,
          marketplaceName: link.marketplaceName,
          destinationUrl: link.affiliateUrl || link.productUrl,
          platform: 'web',
          clickedAt: serverTimestamp(),
        }),
        updateDoc(doc(db, 'products', product.id), {
          clickCount: increment(1),
        }),
      ]);
    } catch {
      // Never block external marketplace redirection if analytics write fails
    }
  }, []);

  const value = useMemo<ArtLabContextValue>(
    () => ({
      language,
      setLanguage,
      t,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      deleteAccountData,
      products,
      categories,
      collections,
      marketplaces,
      siteSettings,
      catalogLoading,
      refreshCatalog,
      favourites,
      isFavourite,
      toggleFavourite,
      recentlyViewed,
      recordProductView,
      recordOutboundClick,
      fetchProductMarketplaceLinks,
      productLinksMap,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      language,
      setLanguage,
      t,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      deleteAccountData,
      products,
      categories,
      collections,
      marketplaces,
      siteSettings,
      catalogLoading,
      refreshCatalog,
      favourites,
      isFavourite,
      toggleFavourite,
      recentlyViewed,
      recordProductView,
      recordOutboundClick,
      fetchProductMarketplaceLinks,
      productLinksMap,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return <ArtLabContext.Provider value={value}>{children}</ArtLabContext.Provider>;
};

export function useArtLab() {
  const ctx = useContext(ArtLabContext);
  if (!ctx) throw new Error('useArtLab must be used inside ArtLabProvider');
  return ctx;
}
