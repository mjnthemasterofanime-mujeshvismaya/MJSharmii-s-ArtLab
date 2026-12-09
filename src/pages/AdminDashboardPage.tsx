import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  Copy,
  Database,
  ExternalLink,
  FolderKanban,
  Globe,
  Layers,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import { CategoryIcon } from '../components/CategoryIcon';
import {
  DEFAULT_COLLECTION_COVERS,
  DEFAULT_SITE_SETTINGS,
  GALLERY_HERO_ART_IMAGE,
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  INITIAL_MARKETPLACES,
} from '../data/catalogShowcase';
import {
  hasLegacySubcategoriesOnly,
  OFFICIAL_ARTWORK_GENRES,
  OFFICIAL_CATEGORY_IDS,
  OfficialCategoryDefinition,
  parseProductGenres,
  resolveProductCategory,
  serializeProductGenres,
} from '../lib/officialCategories';
import { ArtworkVisual } from '../components/ArtworkVisual';
import { db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import { formatLocalizedDate } from '../lib/i18n';
import { usePageSeo } from '../lib/seo';
import {
  AdminActivityLog,
  ArtCollection,
  ARTLAB_LIMITS,
  Category,
  ContactMessage,
  LinkAvailability,
  Marketplace,
  OutboundClick,
  Product,
  ProductAvailability,
  ProductMarketplaceLink,
  ProductStatus,
} from '../types/artlab';

type AdminTab = 'overview' | 'products' | 'categories' | 'collections' | 'marketplaces' | 'content';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 130);
}

async function compressImageToWebpOrJpeg(file: File): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/jpeg',
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

function buildFirestoreProductPayload(
  source: Partial<Product>,
  fallbackUid: string,
  cleanMainImage: string,
  cleanGallery: string[],
  cat?: { id: string; name: string },
  col?: { id: string; title: string }
): Omit<Product, 'artGenres' | 'isBaselineOnly' | 'svgArtworkVariant'> {
  const title = (source.title || 'Untitled Artwork').trim().slice(0, ARTLAB_LIMITS.TITLE_MAX);
  const slug = slugify(source.slug || title) || `artwork-${Date.now()}`;
  const id = (source.id || slug).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const genres = parseProductGenres(source.artGenre, source.artGenres);
  const serializedGenres =
    genres.length > 0 ? serializeProductGenres(genres) : 'Original Artworks';

  return {
    id,
    title,
    slug,
    shortDescription: (source.shortDescription || title)
      .trim()
      .slice(0, ARTLAB_LIMITS.SHORT_DESC_MAX),
    fullDescription: (source.fullDescription || source.shortDescription || title)
      .trim()
      .slice(0, ARTLAB_LIMITS.FULL_DESC_MAX),
    mainImage: cleanMainImage,
    galleryImages: cleanGallery,
    categoryId: cat?.id || source.categoryId || 'wall-art',
    categoryName: cat?.name || source.categoryName || 'Wall Art',
    subcategory: (source.subcategory || '').trim().slice(0, 100),
    artGenre: serializedGenres,
    artStyle: (source.artStyle || 'Studio Illustration').trim().slice(0, 100),
    colorPalette: (source.colorPalette?.length ? source.colorPalette : ['Obsidian', 'Porcelain'])
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, ARTLAB_LIMITS.MAX_COLORS),
    tags: (source.tags?.length ? source.tags : ['artlab'])
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, ARTLAB_LIMITS.MAX_TAGS),
    collectionId: col?.id || source.collectionId || 'original-artworks',
    collectionName: col?.title || source.collectionName || 'Original Artworks',
    status: (source.status as ProductStatus) || 'published',
    availability: (source.availability as ProductAvailability) || 'available',
    isFeatured: Boolean(source.isFeatured),
    isTrending: Boolean(source.isTrending),
    isNewArrival: Boolean(source.isNewArrival),
    viewCount: Number(source.viewCount || 0),
    clickCount: Number(source.clickCount || 0),
    seoTitle: (source.seoTitle || `${title} — MJSharmii's ArtLab`).trim().slice(0, 160),
    seoDescription: (source.seoDescription || source.shortDescription || title)
      .trim()
      .slice(0, 320),
    createdBy: source.createdBy || fallbackUid,
    createdAt: source.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    categories: liveCategories,
    collections: liveCollections,
    marketplaces: liveMarketplaces,
    siteSettings,
    language,
    refreshCatalog,
    showToast,
  } = useArtLab();

  usePageSeo({
    title: 'Private Admin Studio',
    description:
      "Private administrator catalogue and analytics console for MJSharmii's ArtLab.",
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [clicks, setClicks] = useState<OutboundClick[]>([]);
  const [activityLogs, setActivityLogs] = useState<AdminActivityLog[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(['Original Artworks']);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [productLinks, setProductLinks] = useState<ProductMarketplaceLink[]>([]);
  const [newLinkDraft, setNewLinkDraft] = useState({
    marketplaceId: 'redbubble',
    productUrl: '',
    displayPrice: '',
    currency: 'USD',
    regionalAvailability: 'International',
    affiliateUrl: '',
    availability: 'available' as LinkAvailability,
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [bulkCategoryId, setBulkCategoryId] = useState('');
  const [csvExportPreview, setCsvExportPreview] = useState<string | null>(null);

  // Official 9-Category Manager state
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    liveCategories[0]?.id || 'clothing'
  );
  const [catDescDraft, setCatDescDraft] = useState('');
  const [catImageDraft, setCatImageDraft] = useState('');
  const [catSubsDraft, setCatSubsDraft] = useState<string[]>([]);
  const [newSubcategoryInput, setNewSubcategoryInput] = useState('');
  const [uploadingCatImage, setUploadingCatImage] = useState(false);
  const [assignProductToCatId, setAssignProductToCatId] = useState('');

  // Collection editor state (create & edit)
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null);
  const [editingCollectionCreatedAt, setEditingCollectionCreatedAt] = useState<unknown>(null);
  const [collectionTitleDraft, setCollectionTitleDraft] = useState('');
  const [collectionDescDraft, setCollectionDescDraft] = useState('');
  const [collectionCoverDraft, setCollectionCoverDraft] = useState('');
  const [collectionFeaturedDraft, setCollectionFeaturedDraft] = useState(true);
  const [uploadingCollectionCover, setUploadingCollectionCover] = useState(false);

  // Marketplace editor state
  const [newMktName, setNewMktName] = useState('');
  const [newMktUrl, setNewMktUrl] = useState('https://');
  const [newMktType, setNewMktType] = useState<'storefront' | 'discovery'>('storefront');

  // Content editor
  const [heroHeadline, setHeroHeadline] = useState(siteSettings.heroHeadline);
  const [heroSupportingText, setHeroSupportingText] = useState(siteSettings.heroSupportingText);
  const [heroImageDraft, setHeroImageDraft] = useState(
    siteSettings.heroImage || GALLERY_HERO_ART_IMAGE
  );
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);
  const [announcementText, setAnnouncementText] = useState(siteSettings.announcementText || '');
  const [announcementActive, setAnnouncementActive] = useState(siteSettings.announcementActive);
  const [aboutStory, setAboutStory] = useState(siteSettings.aboutStory || '');

  useEffect(() => {
    setHeroHeadline(siteSettings.heroHeadline);
    setHeroSupportingText(siteSettings.heroSupportingText);
    setHeroImageDraft(siteSettings.heroImage || GALLERY_HERO_ART_IMAGE);
    setAnnouncementText(siteSettings.announcementText || '');
    setAnnouncementActive(siteSettings.announcementActive);
    setAboutStory(siteSettings.aboutStory || '');
  }, [siteSettings]);

  const activeCategoryObj: OfficialCategoryDefinition | undefined = useMemo(
    () => liveCategories.find((c) => c.id === selectedCategoryId) || liveCategories[0],
    [liveCategories, selectedCategoryId]
  );

  useEffect(() => {
    if (!activeCategoryObj) return;
    setCatDescDraft(activeCategoryObj.description || '');
    setCatImageDraft(activeCategoryObj.image || '');
    setCatSubsDraft([...(activeCategoryObj.subcategories || [])]);
  }, [activeCategoryObj]);

  const logAdminAction = useCallback(
    async (action: string, entityType: string, entityId: string, summary: string) => {
      if (!user) return;
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'admin_activity_logs', logId), {
          id: logId,
          adminUid: user.uid,
          adminEmail: user.email || '',
          action: action.slice(0, 80),
          entityType: entityType.slice(0, 60),
          entityId: entityId.slice(0, 128),
          summary: summary.slice(0, 300),
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking audit log
      }
    },
    [user]
  );

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [prodSnap, clickSnap, logSnap, msgSnap, subSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(150))),
        getDocs(
          query(collection(db, 'outbound_clicks'), orderBy('clickedAt', 'desc'), limit(60))
        ).catch(() => null),
        getDocs(
          query(collection(db, 'admin_activity_logs'), orderBy('createdAt', 'desc'), limit(25))
        ).catch(() => null),
        getDocs(
          query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(30))
        ).catch(() => null),
        getDocs(query(collection(db, 'newsletter_subscribers'), limit(150))).catch(() => null),
      ]);

      setAdminProducts(
        prodSnap.docs.map((d) => {
          const data = d.data() as Product;
          return {
            ...data,
            artGenres: parseProductGenres(data.artGenre, data.artGenres),
          };
        })
      );
      setClicks(clickSnap ? clickSnap.docs.map((d) => d.data() as OutboundClick) : []);
      setActivityLogs(logSnap ? logSnap.docs.map((d) => d.data() as AdminActivityLog) : []);
      setMessages(msgSnap ? msgSnap.docs.map((d) => d.data() as ContactMessage) : []);
      setSubscriberCount(subSnap ? subSnap.size : 0);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products');
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const handlePublishStarterCatalog = async () => {
    if (!user) return;
    try {
      const batch = writeBatch(db);
      INITIAL_CATEGORIES.forEach((cat) => {
        const existing = liveCategories.find((c) => c.id === cat.id);
        batch.set(doc(db, 'categories', cat.id), {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: existing?.description || cat.description,
          image: existing?.image || cat.image || '',
          displayOrder: cat.displayOrder,
          subcategories:
            existing?.subcategories?.length && !hasLegacySubcategoriesOnly(existing.subcategories)
              ? existing.subcategories
              : cat.subcategories,
          isActive: true,
          createdAt: existing?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      INITIAL_COLLECTIONS.forEach((col) => {
        const existing = liveCollections.find((c) => c.id === col.id);
        batch.set(doc(db, 'collections', col.id), {
          id: col.id,
          title: col.title,
          slug: col.slug,
          description: col.description,
          coverImage: existing?.coverImage || col.coverImage || '',
          productCount: existing?.productCount ?? col.productCount,
          isFeatured: col.isFeatured,
          displayOrder: col.displayOrder,
          createdAt: existing?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      INITIAL_MARKETPLACES.forEach((mkt) => {
        batch.set(doc(db, 'marketplaces', mkt.id), {
          ...mkt,
          updatedAt: serverTimestamp(),
        });
      });
      batch.set(doc(db, 'site_settings', 'default'), {
        ...DEFAULT_SITE_SETTINGS,
        heroImage: siteSettings.heroImage || GALLERY_HERO_ART_IMAGE,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await logAdminAction(
        'sync_structure',
        'system',
        'studio_structure',
        'Synced 9 official categories, studio collections, marketplaces, and site settings to Firestore.'
      );
      showToast('Studio structure synced to Cloud Firestore.', 'success');
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'categories');
    }
  };

  const openProductEditor = async (product?: Product) => {
    if (product) {
      const sanitizedMain =
        product.mainImage &&
        !product.mainImage.startsWith('/src/assets/images/') &&
        !product.mainImage.startsWith('svg:')
          ? product.mainImage
          : '';
      const resolved = resolveProductCategory(product);
      const validCatId = OFFICIAL_CATEGORY_IDS.has(resolved.categoryId)
        ? resolved.categoryId
        : resolved.suggestedOfficialId || liveCategories[0]?.id || 'clothing';
      const catMatch = liveCategories.find((c) => c.id === validCatId);
      const genres = parseProductGenres(product.artGenre, product.artGenres);
      setSelectedGenres(genres.length > 0 ? genres : ['Fantasy & Mythology']);
      setEditingProduct({
        ...product,
        mainImage: sanitizedMain,
        categoryId: catMatch?.id || validCatId,
        categoryName: catMatch?.name || product.categoryName,
      });
      try {
        const snap = await getDocs(collection(db, 'products', product.id, 'marketplace_links'));
        setProductLinks(snap.docs.map((d) => d.data() as ProductMarketplaceLink));
      } catch {
        setProductLinks([]);
      }
    } else {
      const defaultCat = liveCategories[0];
      const defaultCol = liveCollections[0];
      setSelectedGenres(['Fantasy & Mythology']);
      setEditingProduct({
        id: `prod_${Date.now()}`,
        title: '',
        slug: '',
        shortDescription: '',
        fullDescription: '',
        mainImage: '',
        galleryImages: [],
        categoryId: defaultCat?.id || 'clothing',
        categoryName: defaultCat?.name || 'Clothing',
        subcategory: defaultCat?.subcategories[0] || '',
        artGenre: 'Fantasy & Mythology',
        artStyle: 'Editorial Linework',
        colorPalette: ['Obsidian', 'Porcelain'],
        tags: ['original'],
        collectionId: defaultCol?.id || 'original-artworks',
        collectionName: defaultCol?.title || 'Original Artworks',
        status: 'published',
        availability: 'available',
        isFeatured: false,
        isTrending: false,
        isNewArrival: true,
        viewCount: 0,
        clickCount: 0,
      });
      setProductLinks([]);
    }
  };

  const toggleProductGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct?.id) return;
    setUploadingImage(true);
    try {
      const compressed = await compressImageToWebpOrJpeg(file);
      const storageRef = ref(
        storage,
        `products/${editingProduct.id}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      );
      await uploadBytes(storageRef, compressed, { contentType: 'image/jpeg' });
      const downloadUrl = await getDownloadURL(storageRef);
      setEditingProduct((prev) =>
        prev
          ? {
              ...prev,
              mainImage: downloadUrl,
              galleryImages: Array.from(
                new Set([downloadUrl, ...(prev.galleryImages || [])])
              ).slice(0, ARTLAB_LIMITS.MAX_GALLERY),
            }
          : prev
      );
      showToast('Compressed main artwork uploaded to Firebase Storage.', 'success');
    } catch {
      showToast(
        'Storage upload failed. Ensure Firebase Storage is enabled or paste a hosted https:// URL.',
        'error'
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !editingProduct?.id) return;
    setUploadingGalleryImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files.slice(0, 5)) {
        const compressed = await compressImageToWebpOrJpeg(file);
        const storageRef = ref(
          storage,
          `products/${editingProduct.id}/gallery_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
        );
        await uploadBytes(storageRef, compressed, { contentType: 'image/jpeg' });
        const url = await getDownloadURL(storageRef);
        uploadedUrls.push(url);
      }
      setEditingProduct((prev) =>
        prev
          ? {
              ...prev,
              mainImage: prev.mainImage || uploadedUrls[0] || '',
              galleryImages: Array.from(
                new Set([...(prev.galleryImages || []), ...uploadedUrls])
              ).slice(0, ARTLAB_LIMITS.MAX_GALLERY),
            }
          : prev
      );
      showToast(`Added ${uploadedUrls.length} gallery image(s).`, 'success');
    } catch {
      showToast(
        'Gallery upload failed. Paste hosted https:// URLs or check Firebase Storage settings.',
        'error'
      );
    } finally {
      setUploadingGalleryImage(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url.startsWith('https://') && !url.startsWith('/assets/')) {
      showToast('Gallery URL must start with https:// or /assets/.', 'error');
      return;
    }
    setEditingProduct((prev) =>
      prev
        ? {
            ...prev,
            mainImage: prev.mainImage || url,
            galleryImages: Array.from(new Set([...(prev.galleryImages || []), url])).slice(
              0,
              ARTLAB_LIMITS.MAX_GALLERY
            ),
          }
        : prev
    );
    setGalleryUrlInput('');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !user) return;
    const title = (editingProduct.title || '').trim().slice(0, ARTLAB_LIMITS.TITLE_MAX);
    const slug = slugify(editingProduct.slug || title);
    if (!title || !slug) {
      showToast('Product title and valid slug are required.', 'error');
      return;
    }

    const rawImage = (editingProduct.mainImage || '').trim();
    if (rawImage && !rawImage.startsWith('https://') && !rawImage.startsWith('/assets/')) {
      showToast(
        'Image URL must start with https:// or be uploaded via the Upload button.',
        'error'
      );
      return;
    }
    if ((editingProduct.status || 'published') === 'published' && !rawImage) {
      showToast(
        'Please upload your product artwork image or enter a hosted https:// URL before publishing.',
        'error'
      );
      return;
    }

    const cat = liveCategories.find((c) => c.id === editingProduct.categoryId);
    const col = liveCollections.find((c) => c.id === editingProduct.collectionId);
    const cleanMainImage = rawImage.slice(0, ARTLAB_LIMITS.IMAGE_MAX);
    const cleanGallery = (
      editingProduct.galleryImages?.length
        ? editingProduct.galleryImages.filter(
            (u) => u.startsWith('https://') || u.startsWith('/assets/')
          )
        : cleanMainImage
        ? [cleanMainImage]
        : []
    ).slice(0, ARTLAB_LIMITS.MAX_GALLERY);

    if (cleanMainImage && !cleanGallery.includes(cleanMainImage)) {
      cleanGallery.unshift(cleanMainImage);
    }

    const payload = buildFirestoreProductPayload(
      {
        ...editingProduct,
        title,
        slug,
        artGenre: serializeProductGenres(selectedGenres),
        artGenres: selectedGenres,
      },
      user.uid,
      cleanMainImage,
      cleanGallery.slice(0, ARTLAB_LIMITS.MAX_GALLERY),
      cat ? { id: cat.id, name: cat.name } : undefined,
      col ? { id: col.id, title: col.title } : undefined
    );

    try {
      await setDoc(doc(db, 'products', payload.id), payload);
      await logAdminAction(
        'save_product',
        'product',
        payload.id,
        `Saved product "${title}" (${payload.status}).`
      );
      showToast(`Saved "${title}" to Cloud Firestore.`, 'success');
      await Promise.all([refreshCatalog(), loadAdminData()]);
      setEditingProduct({
        ...payload,
        artGenres: parseProductGenres(payload.artGenre),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${payload.id}`);
    }
  };

  const handleAddMarketplaceLink = async () => {
    if (!editingProduct?.id) return;
    const url = newLinkDraft.productUrl.trim();
    if (!ARTLAB_LIMITS.HTTPS_URL_PATTERN.test(url)) {
      showToast('Marketplace product URL must be a valid direct https:// listing link.', 'error');
      return;
    }
    const mkt = liveMarketplaces.find((m) => m.id === newLinkDraft.marketplaceId);
    if (!mkt) return;
    const linkId = `${mkt.id}_${Date.now()}`;
    const linkDoc: ProductMarketplaceLink = {
      id: linkId,
      productId: editingProduct.id,
      marketplaceId: mkt.id,
      marketplaceName: mkt.name,
      marketplaceType: mkt.marketplaceType,
      productUrl: url.slice(0, ARTLAB_LIMITS.URL_MAX),
      availability: newLinkDraft.availability,
      regionalAvailability: newLinkDraft.regionalAvailability.slice(0, 200),
      ...(newLinkDraft.displayPrice
        ? { displayPrice: Number(newLinkDraft.displayPrice), currency: newLinkDraft.currency }
        : {}),
      ...(newLinkDraft.affiliateUrl.trim().startsWith('https://')
        ? { affiliateUrl: newLinkDraft.affiliateUrl.trim().slice(0, ARTLAB_LIMITS.URL_MAX) }
        : {}),
      isVisible: true,
      lastVerifiedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'products', editingProduct.id, 'marketplace_links', linkId), linkDoc);
      setProductLinks((prev) => [...prev, linkDoc]);
      setNewLinkDraft((prev) => ({
        ...prev,
        productUrl: '',
        displayPrice: '',
        affiliateUrl: '',
      }));
      await logAdminAction(
        'add_marketplace_link',
        'product',
        editingProduct.id,
        `Linked ${mkt.name} listing.`
      );
      showToast(`${mkt.name} listing link added.`, 'success');
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `products/${editingProduct.id}/marketplace_links/${linkId}`
      );
    }
  };

  const handleDeleteMarketplaceLink = async (linkId: string) => {
    if (!editingProduct?.id) return;
    try {
      await deleteDoc(doc(db, 'products', editingProduct.id, 'marketplace_links', linkId));
      setProductLinks((prev) => prev.filter((l) => l.id !== linkId));
      showToast('Marketplace link removed.', 'info');
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `products/${editingProduct.id}/marketplace_links/${linkId}`
      );
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await deleteDoc(doc(db, 'products', product.id));
      await logAdminAction(
        'delete_product',
        'product',
        product.id,
        `Deleted product "${product.title}".`
      );
      showToast(`Deleted "${product.title}".`, 'info');
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${product.id}`);
    }
  };

  const handleDuplicateProduct = async (product: Product) => {
    if (!user) return;
    const copyId = `${product.id}_copy_${Date.now().toString().slice(-4)}`.slice(0, 128);
    const cat = liveCategories.find((c) => c.id === product.categoryId);
    const col = liveCollections.find((c) => c.id === product.collectionId);
    const payload = buildFirestoreProductPayload(
      {
        ...product,
        id: copyId,
        title: `${product.title} (Copy)`.slice(0, 140),
        slug: `${product.slug}-copy-${Date.now().toString().slice(-4)}`.slice(0, 140),
        status: 'draft',
        viewCount: 0,
        clickCount: 0,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      },
      user.uid,
      product.mainImage,
      product.galleryImages || [],
      cat ? { id: cat.id, name: cat.name } : undefined,
      col ? { id: col.id, title: col.title } : undefined
    );
    try {
      await setDoc(doc(db, 'products', copyId), payload);
      showToast('Product duplicated as Draft.', 'success');
      await loadAdminData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${copyId}`);
    }
  };

  const handleBulkAssignCategory = async () => {
    if (!bulkCategoryId || selectedProductIds.length === 0) return;
    const cat = liveCategories.find((c) => c.id === bulkCategoryId);
    if (!cat) return;
    try {
      const batch = writeBatch(db);
      selectedProductIds.forEach((id) => {
        batch.update(doc(db, 'products', id), {
          categoryId: cat.id,
          categoryName: cat.name,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      showToast(`Updated category for ${selectedProductIds.length} products.`, 'success');
      setSelectedProductIds([]);
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'products');
    }
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      showToast('CSV must contain a header row and at least one product row.', 'error');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const batch = writeBatch(db);
    let count = 0;

    for (let i = 1; i < Math.min(lines.length, 51); i++) {
      const cols = lines[i].split(',').map((c) => c.trim());
      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = cols[idx] || '';
      });
      if (!row.title) continue;
      const slug = slugify(row.slug || row.title);
      const id = `csv_${slug.slice(0, 35)}_${Date.now().toString().slice(-4)}_${i}`;
      const csvImg =
        row.mainimage &&
        (row.mainimage.startsWith('https://') || row.mainimage.startsWith('/assets/'))
          ? row.mainimage
          : '';
      batch.set(doc(db, 'products', id), {
        id,
        title: row.title.slice(0, 140),
        slug,
        shortDescription: (row.shortdescription || row.title).slice(0, 280),
        fullDescription: (row.fulldescription || row.shortdescription || row.title).slice(
          0,
          3000
        ),
        mainImage: csvImg,
        galleryImages: csvImg ? [csvImg] : [],
        categoryId: row.categoryid || 'stickers',
        categoryName: row.categoryname || 'Stickers',
        subcategory: row.subcategory || '',
        artGenre: (row.artgenre || 'Fantasy & Mythology').slice(0, 100),
        artStyle: (row.artstyle || 'Studio Art').slice(0, 100),
        colorPalette: ['Obsidian'],
        tags: ['artlab'],
        collectionId: row.collectionid || 'original-artworks',
        collectionName: row.collectionname || 'Original Artworks',
        status: 'draft',
        availability: 'available',
        isFeatured: false,
        isTrending: false,
        isNewArrival: true,
        viewCount: 0,
        clickCount: 0,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count++;
    }

    if (count > 0) {
      await batch.commit();
      await logAdminAction(
        'csv_import',
        'product',
        'batch',
        `Imported ${count} draft products via CSV.`
      );
      showToast(`Imported ${count} products as Draft.`, 'success');
      await loadAdminData();
    }
    e.target.value = '';
  };

  const buildCsvExportString = () => {
    const header =
      'id,title,slug,categoryId,categoryName,subcategory,artGenre,collectionId,status,availability,viewCount,clickCount';
    const rows = adminProducts.map((p) =>
      [
        p.id,
        `"${p.title.replace(/"/g, '""')}"`,
        p.slug,
        p.categoryId,
        `"${p.categoryName}"`,
        `"${p.subcategory}"`,
        `"${(p.artGenre || '').replace(/"/g, '""')}"`,
        p.collectionId,
        p.status,
        p.availability,
        p.viewCount,
        p.clickCount,
      ].join(',')
    );
    return [header, ...rows].join('\n');
  };

  const legacyProductsToMigrate = useMemo(
    () => adminProducts.filter((p) => !OFFICIAL_CATEGORY_IDS.has(p.categoryId)),
    [adminProducts]
  );

  const handleReassignProductCategory = async (
    productId: string,
    officialCategoryId: string
  ) => {
    const cat = liveCategories.find((c) => c.id === officialCategoryId);
    if (!cat) return;
    try {
      await setDoc(
        doc(db, 'products', productId),
        {
          categoryId: cat.id,
          categoryName: cat.name,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await logAdminAction(
        'migrate_product_category',
        'product',
        productId,
        `Assigned product to "${cat.name}".`
      );
      showToast(`Assigned product to "${cat.name}".`, 'success');
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const handleAutoMapClearLegacyProducts = async () => {
    const clearMatches = legacyProductsToMigrate
      .map((p) => ({ product: p, resolved: resolveProductCategory(p) }))
      .filter((item) => item.resolved.isOfficial);

    if (clearMatches.length === 0) {
      showToast(
        'No unambiguous legacy categories found — please review remaining items manually.',
        'info'
      );
      return;
    }

    try {
      const batch = writeBatch(db);
      clearMatches.forEach(({ product, resolved }) => {
        batch.update(doc(db, 'products', product.id), {
          categoryId: resolved.categoryId,
          categoryName: resolved.categoryName,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      await logAdminAction(
        'auto_map_categories',
        'product',
        'batch',
        `Migrated ${clearMatches.length} products into the 9 official categories.`
      );
      showToast(`Migrated ${clearMatches.length} products cleanly without losing data.`, 'success');
      await Promise.all([refreshCatalog(), loadAdminData()]);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'products');
    }
  };

  const handleUploadCategoryCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeCategoryObj) return;
    setUploadingCatImage(true);
    try {
      const compressed = await compressImageToWebpOrJpeg(file);
      const storageRef = ref(
        storage,
        `categories/${activeCategoryObj.id}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      );
      await uploadBytes(storageRef, compressed, { contentType: 'image/jpeg' });
      const downloadUrl = await getDownloadURL(storageRef);
      setCatImageDraft(downloadUrl);
      showToast(
        `Cover image uploaded for ${activeCategoryObj.name}. Click Save Category Changes to publish.`,
        'success'
      );
    } catch {
      showToast(
        'Category image upload failed. Ensure Firebase Storage is available or enter an https:// URL.',
        'error'
      );
    } finally {
      setUploadingCatImage(false);
      e.target.value = '';
    }
  };

  const handleSaveOfficialCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCategoryObj) return;
    const cleanImage = catImageDraft.trim();
    if (cleanImage && !cleanImage.startsWith('https://') && !cleanImage.startsWith('/assets/')) {
      showToast(
        'Category cover image must start with https:// or be uploaded via the Upload button.',
        'error'
      );
      return;
    }

    const updatedCat: Category = {
      id: activeCategoryObj.id,
      name: activeCategoryObj.name,
      slug: activeCategoryObj.slug,
      description: catDescDraft.trim() || activeCategoryObj.description,
      image: cleanImage,
      displayOrder: activeCategoryObj.displayOrder,
      subcategories: catSubsDraft
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, ARTLAB_LIMITS.MAX_SUBCATEGORIES),
      isActive: true,
      createdAt: activeCategoryObj.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'categories', activeCategoryObj.id), updatedCat);
      await logAdminAction(
        'update_official_category',
        'category',
        activeCategoryObj.id,
        `Updated "${activeCategoryObj.name}" description, image, or subcategories.`
      );
      showToast(`Saved official category "${activeCategoryObj.name}".`, 'success');
      await refreshCatalog();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `categories/${activeCategoryObj.id}`);
    }
  };

  const moveSubcategory = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= catSubsDraft.length) return;
    setCatSubsDraft((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const resetCollectionForm = () => {
    setEditingCollectionId(null);
    setEditingCollectionCreatedAt(null);
    setCollectionTitleDraft('');
    setCollectionDescDraft('');
    setCollectionCoverDraft('');
    setCollectionFeaturedDraft(true);
  };

  const startEditCollection = (col: ArtCollection) => {
    setEditingCollectionId(col.id);
    setEditingCollectionCreatedAt(col.createdAt || null);
    setCollectionTitleDraft(col.title);
    setCollectionDescDraft(col.description);
    setCollectionCoverDraft(col.coverImage || '');
    setCollectionFeaturedDraft(col.isFeatured);
  };

  const handleUploadCollectionCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const colKey = editingCollectionId || slugify(collectionTitleDraft) || `col_${Date.now()}`;
    setUploadingCollectionCover(true);
    try {
      const compressed = await compressImageToWebpOrJpeg(file);
      const storageRef = ref(
        storage,
        `collections/${colKey}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      );
      await uploadBytes(storageRef, compressed, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(storageRef);
      setCollectionCoverDraft(url);
      showToast('Collection cover artwork uploaded.', 'success');
    } catch {
      showToast('Cover upload failed. Paste an https:// image URL instead.', 'error');
    } finally {
      setUploadingCollectionCover(false);
      e.target.value = '';
    }
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = collectionTitleDraft.trim();
    if (!title) return;
    const slug = slugify(title);
    const targetId = editingCollectionId || slug;
    const cleanCover = collectionCoverDraft.trim();
    if (cleanCover && !cleanCover.startsWith('https://') && !cleanCover.startsWith('/assets/')) {
      showToast('Collection cover image must start with https:// or /assets/.', 'error');
      return;
    }

    const existingCol = liveCollections.find((c) => c.id === targetId);
    const col: ArtCollection = {
      id: targetId,
      title: title.slice(0, 120),
      slug,
      description: (collectionDescDraft.trim() || `${title} curated studio collection.`).slice(
        0,
        800
      ),
      coverImage: cleanCover.slice(0, ARTLAB_LIMITS.IMAGE_MAX),
      productCount: existingCol?.productCount ?? 0,
      isFeatured: collectionFeaturedDraft,
      displayOrder: existingCol?.displayOrder ?? liveCollections.length + 1,
      createdAt: editingCollectionCreatedAt || existingCol?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'collections', col.id), col);
      await logAdminAction(
        editingCollectionId ? 'update_collection' : 'create_collection',
        'collection',
        col.id,
        `Saved collection "${title}".`
      );
      resetCollectionForm();
      showToast(`Collection "${title}" saved.`, 'success');
      await refreshCatalog();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `collections/${col.id}`);
    }
  };

  const handleSaveMarketplace = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newMktName.trim();
    if (!name || !newMktUrl.startsWith('https://')) {
      showToast('Marketplace name and valid https:// URL are required.', 'error');
      return;
    }
    const slug = slugify(name);
    const mkt: Marketplace = {
      id: slug,
      name,
      slug,
      baseUrl: newMktUrl.trim(),
      marketplaceType: newMktType,
      isEnabled: true,
      displayOrder: liveMarketplaces.length + 1,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'marketplaces', mkt.id), mkt);
      await logAdminAction('save_marketplace', 'marketplace', mkt.id, `Added ${name}.`);
      setNewMktName('');
      setNewMktUrl('https://');
      showToast(`Marketplace "${name}" added.`, 'success');
      await refreshCatalog();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `marketplaces/${mkt.id}`);
    }
  };

  const handleUploadHeroImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHeroImage(true);
    try {
      const compressed = await compressImageToWebpOrJpeg(file);
      const storageRef = ref(
        storage,
        `site_settings/hero_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
      );
      await uploadBytes(storageRef, compressed, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(storageRef);
      setHeroImageDraft(url);
      showToast('Hero artwork uploaded. Click Publish Site Content to save.', 'success');
    } catch {
      showToast('Hero upload failed. Paste an https:// URL or /assets/ path.', 'error');
    } finally {
      setUploadingHeroImage(false);
      e.target.value = '';
    }
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawHero = heroImageDraft.trim();
    if (rawHero && !rawHero.startsWith('https://') && !rawHero.startsWith('/assets/')) {
      showToast('Hero image must start with https:// or /assets/.', 'error');
      return;
    }
    const cleanHeroImg =
      rawHero &&
      !rawHero.startsWith('/src/assets/images/') &&
      !rawHero.startsWith('svg:') &&
      !rawHero.includes('MJSharmii_s_ArtLab_logo_0d936c2c.png')
        ? rawHero.slice(0, ARTLAB_LIMITS.IMAGE_MAX)
        : GALLERY_HERO_ART_IMAGE;
    try {
      await setDoc(doc(db, 'site_settings', 'default'), {
        id: 'default',
        heroHeadline: heroHeadline.trim().slice(0, 160),
        heroSupportingText: heroSupportingText.trim().slice(0, 400),
        heroPrimaryCta: 'Explore Collections',
        heroSecondaryCta: 'Discover New Arrivals',
        heroImage: cleanHeroImg,
        announcementText: announcementText.trim().slice(0, 240),
        announcementActive,
        aboutStory: aboutStory.trim().slice(0, 4000),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction(
        'update_site_content',
        'site_settings',
        'default',
        'Updated homepage hero, exhibition banner, and About ArtLab content.'
      );
      showToast('Website content updated.', 'success');
      await refreshCatalog();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'site_settings/default');
    }
  };

  const stats = useMemo(() => {
    const published = adminProducts.filter((p) => p.status === 'published').length;
    const drafts = adminProducts.filter((p) => p.status === 'draft').length;
    const totalViews = adminProducts.reduce((acc, p) => acc + (p.viewCount || 0), 0);
    const totalClicks = adminProducts.reduce((acc, p) => acc + (p.clickCount || 0), 0);
    return { published, drafts, totalViews, totalClicks };
  }, [adminProducts]);

  const inputCls =
    'w-full min-h-[40px] px-3 rounded-sm text-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] placeholder-[#D5D0CB]/45 focus:outline-none focus:border-[#8D263B] transition-colors';
  const textareaCls =
    'w-full p-3 rounded-sm text-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] placeholder-[#D5D0CB]/45 focus:outline-none focus:border-[#8D263B] transition-colors';
  const labelCls = 'block font-brand text-[11px] uppercase tracking-[0.14em] text-[#D5D0CB]/85 mb-1.5';

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-sm text-[#D5D0CB]/68">
        Verifying studio credentials...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
        <ShieldCheck className="w-10 h-10 mx-auto text-[#8D263B]" strokeWidth={1.5} />
        <h1 className="font-editorial text-4xl font-semibold text-[#D5D0CB]">
          Private Administrator Studio
        </h1>
        <p className="text-sm text-[#D5D0CB]/72 leading-relaxed">
          Sign in with the authorised administrator Google account to manage artworks, genres,
          official categories, collections, marketplace links, and studio analytics.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="btn-3d-primary font-brand min-h-[44px] px-7 py-3 rounded-sm text-xs uppercase tracking-[0.18em]"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 mx-auto text-[#8D263B]" strokeWidth={1.5} />
        <h1 className="font-editorial text-3xl font-semibold text-[#D5D0CB]">
          Administrator Access Restricted
        </h1>
        <p className="text-sm text-[#D5D0CB]/72">
          Signed in as {user.email}. Only authorised ArtLab administrators may access catalogue
          management tools.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#D5D0CB]/15">
        <div>
          <p className="font-brand text-[11px] uppercase tracking-[0.2em] text-[#8D263B] font-semibold">
            Private Owner Console · {user.email}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB] mt-2">
            MJSharmii&apos;s ArtLab Studio
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePublishStarterCatalog}
            className="btn-3d-secondary font-brand min-h-[40px] px-4 py-2 rounded-sm inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em]"
          >
            <Database className="w-3.5 h-3.5 text-[#8D263B]" />
            <span>Sync Studio Structure</span>
          </button>
          <button
            type="button"
            onClick={loadAdminData}
            className="btn-3d-primary font-brand min-h-[40px] px-4 py-2 rounded-sm inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAdminData ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#D5D0CB]/15 pb-4">
        {(
          [
            { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
            { id: 'products', label: `Products (${adminProducts.length})`, icon: FolderKanban },
            { id: 'categories', label: `Categories (${liveCategories.length})`, icon: Layers },
            { id: 'collections', label: `Collections (${liveCollections.length})`, icon: Layers },
            { id: 'marketplaces', label: `Marketplaces (${liveMarketplaces.length})`, icon: Globe },
            { id: 'content', label: `Content & Inbox (${messages.length})`, icon: MessageSquare },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`font-brand min-h-[40px] px-4 py-2 rounded-sm inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] border transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#8D263B] text-[#D5D0CB] border-[#8D263B]'
                  : 'bg-[#172D50]/35 border-[#D5D0CB]/18 text-[#D5D0CB]/85 hover:border-[#8D263B] hover:text-[#D5D0CB]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#D5D0CB]' : 'text-[#8D263B]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview & Analytics */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { label: 'Published Products', value: stats.published },
              { label: 'Draft Products', value: stats.drafts },
              { label: 'Categories', value: liveCategories.length },
              { label: 'Collections', value: liveCollections.length },
              { label: 'Product Views', value: stats.totalViews },
              { label: 'Outbound Clicks', value: stats.totalClicks },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="p-5 rounded-sm card-3d-porcelain"
              >
                <p className="font-brand text-[10px] uppercase tracking-[0.14em] text-[#D5D0CB]/65">
                  {kpi.label}
                </p>
                <p className="mt-3 text-3xl font-editorial font-medium font-mono-tabular text-[#D5D0CB]">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-sm panel-3d-recessed text-xs text-[#D5D0CB]/85 flex flex-wrap items-center justify-between gap-2">
            <span>
              Outbound clicks measure verified redirections to Redbubble, Etsy, Pinterest, and
              partner storefronts. Newsletter subscribers: <strong className="text-[#D5D0CB]">{subscriberCount}</strong>.
            </span>
            <Link
              to="/"
              className="font-brand text-[11px] uppercase tracking-[0.14em] text-[#8D263B] hover:text-[#D5D0CB] underline font-semibold transition-colors"
            >
              View Live Gallery &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="p-6 rounded-sm card-3d-porcelain">
              <h2 className="font-editorial text-2xl font-medium mb-4 text-[#D5D0CB]">
                Recent Outbound Redirections
              </h2>
              {clicks.length === 0 ? (
                <p className="text-sm text-[#D5D0CB]/68">No outbound clicks recorded yet.</p>
              ) : (
                <div className="divide-y divide-[#D5D0CB]/12 text-xs">
                  {clicks.slice(0, 10).map((clk) => (
                    <div key={clk.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium truncate text-[#D5D0CB]">{clk.productTitle}</p>
                        <p className="text-[#D5D0CB]/62 mt-0.5">
                          {clk.marketplaceName} · {clk.platform}
                        </p>
                      </div>
                      <span className="font-mono-tabular text-[#D5D0CB]/62 shrink-0">
                        {formatLocalizedDate(clk.clickedAt, language)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 rounded-sm card-3d-porcelain">
              <h2 className="font-editorial text-2xl font-medium mb-4 text-[#D5D0CB]">
                Recent Admin Activity
              </h2>
              {activityLogs.length === 0 ? (
                <p className="text-sm text-[#D5D0CB]/68">No administrator activity logged yet.</p>
              ) : (
                <div className="divide-y divide-[#D5D0CB]/12 text-xs">
                  {activityLogs.slice(0, 10).map((log) => (
                    <div key={log.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium truncate text-[#D5D0CB]">{log.summary}</p>
                        <p className="text-[#D5D0CB]/62 mt-0.5 font-mono-tabular">{log.action}</p>
                      </div>
                      <span className="font-mono-tabular text-[#D5D0CB]/62 shrink-0">
                        {formatLocalizedDate(log.createdAt, language)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Products Management */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openProductEditor()}
                className="btn-3d-primary font-brand min-h-[42px] px-5 py-2 rounded-sm inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em]"
              >
                <Plus className="w-4 h-4 text-[#D5D0CB]" />
                <span>Add New Product</span>
              </button>

              <label className="btn-3d-secondary font-brand min-h-[42px] px-4 py-2 rounded-sm inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#8D263B]" />
                <span>Import CSV</span>
                <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
              </label>

              <button
                type="button"
                onClick={() => {
                  const csv = buildCsvExportString();
                  setCsvExportPreview(csv);
                  navigator.clipboard?.writeText(csv).catch(() => null);
                  showToast('Catalogue CSV copied to clipboard and opened below.', 'success');
                }}
                className="btn-3d-secondary font-brand min-h-[42px] px-4 py-2 rounded-sm inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em]"
              >
                <Copy className="w-3.5 h-3.5 text-[#8D263B]" />
                <span>Copy Catalogue CSV</span>
              </button>
            </div>

            {selectedProductIds.length > 0 && (
              <div className="flex items-center gap-2">
                <select
                  value={bulkCategoryId}
                  onChange={(e) => setBulkCategoryId(e.target.value)}
                  className="min-h-[38px] px-3 rounded-sm text-xs bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
                >
                  <option value="" className="bg-[#101114] text-[#D5D0CB]">Bulk Assign Category...</option>
                  {liveCategories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#101114] text-[#D5D0CB]">
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleBulkAssignCategory}
                  className="btn-3d-primary font-brand min-h-[38px] px-4 rounded-sm text-[11px] uppercase tracking-[0.14em]"
                >
                  Apply ({selectedProductIds.length})
                </button>
              </div>
            )}
          </div>

          {csvExportPreview && (
            <div className="p-5 rounded-sm card-3d-porcelain space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-brand uppercase tracking-[0.14em] text-[#D5D0CB]">
                  Catalogue CSV Export
                </span>
                <button
                  type="button"
                  onClick={() => setCsvExportPreview(null)}
                  className="underline text-[#D5D0CB]/68 hover:text-[#8D263B] transition-colors"
                >
                  Close
                </button>
              </div>
              <textarea
                readOnly
                rows={5}
                value={csvExportPreview}
                className="w-full p-3 rounded-sm text-xs font-mono-tabular bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none"
              />
            </div>
          )}

          {/* Product Editor Drawer/Panel */}
          {editingProduct && (
            <div className="p-6 sm:p-8 rounded-sm card-3d-obsidian space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D5D0CB]/15">
                <div>
                  <p className="font-brand text-[10px] uppercase tracking-[0.16em] text-[#8D263B] font-semibold">
                    Catalogue Record Editor
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#D5D0CB] mt-1">
                    {editingProduct.title ? editingProduct.title : 'Create New Product'}
                  </h2>
                </div>
                <div className="flex items-center gap-5">
                  {editingProduct.slug &&
                    adminProducts.some((p) => p.id === editingProduct.id) &&
                    editingProduct.status === 'published' && (
                      <Link
                        to={`/products/${editingProduct.slug}`}
                        className="font-brand text-[11px] uppercase tracking-[0.14em] text-[#D5D0CB]/75 hover:text-[#8D263B] underline transition-colors"
                      >
                        View Public Page &rarr;
                      </Link>
                    )}
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="font-brand text-[11px] uppercase tracking-[0.14em] underline text-[#D5D0CB]/75 hover:text-[#8D263B] transition-colors"
                  >
                    Close Editor
                  </button>
                </div>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-6">
                {/* Title / Slug / Status / Availability */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className={labelCls}>Product Title</label>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={editingProduct.title || ''}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({
                          ...prev!,
                          title: e.target.value,
                          slug: slugify(e.target.value),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>URL Slug</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.slug || ''}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({ ...prev!, slug: slugify(e.target.value) }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Publication Status</label>
                    <select
                      value={editingProduct.status || 'published'}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({
                          ...prev!,
                          status: e.target.value as ProductStatus,
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="published" className="bg-[#101114] text-[#D5D0CB]">Published (Public)</option>
                      <option value="draft" className="bg-[#101114] text-[#D5D0CB]">Draft (Hidden)</option>
                      <option value="unavailable" className="bg-[#101114] text-[#D5D0CB]">Unavailable</option>
                      <option value="archived" className="bg-[#101114] text-[#D5D0CB]">Archived</option>
                    </select>
                  </div>
                </div>

                {/* Category / Subcategory / Collection / Availability */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className={labelCls}>Official Category (9 Fixed)</label>
                    <select
                      value={editingProduct.categoryId || ''}
                      onChange={(e) => {
                        const nextCat = liveCategories.find((c) => c.id === e.target.value);
                        setEditingProduct((prev) => ({
                          ...prev!,
                          categoryId: e.target.value,
                          categoryName: nextCat?.name || prev!.categoryName,
                          subcategory:
                            nextCat && !nextCat.subcategories.includes(prev!.subcategory || '')
                              ? nextCat.subcategories[0] || ''
                              : prev!.subcategory,
                        }));
                      }}
                      className={inputCls}
                    >
                      {liveCategories.map((c) => (
                        <option key={c.id} value={c.id} className="bg-[#101114] text-[#D5D0CB]">
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Subcategory</label>
                    <input
                      type="text"
                      list="artlab-subcategory-options"
                      value={editingProduct.subcategory || ''}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({ ...prev!, subcategory: e.target.value }))
                      }
                      placeholder="Select or type subcategory..."
                      className={inputCls}
                    />
                    <datalist id="artlab-subcategory-options">
                      {(
                        liveCategories.find((c) => c.id === editingProduct.categoryId)
                          ?.subcategories || []
                      ).map((sub) => (
                        <option key={sub} value={sub} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className={labelCls}>Collection</label>
                    <select
                      value={editingProduct.collectionId || ''}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({ ...prev!, collectionId: e.target.value }))
                      }
                      className={inputCls}
                    >
                      {liveCollections.map((c) => (
                        <option key={c.id} value={c.id} className="bg-[#101114] text-[#D5D0CB]">
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Availability</label>
                    <select
                      value={editingProduct.availability || 'available'}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({
                          ...prev!,
                          availability: e.target.value as ProductAvailability,
                        }))
                      }
                      className={inputCls}
                    >
                      <option value="available" className="bg-[#101114] text-[#D5D0CB]">Available</option>
                      <option value="limited" className="bg-[#101114] text-[#D5D0CB]">Limited Edition</option>
                      <option value="unavailable" className="bg-[#101114] text-[#D5D0CB]">Unavailable</option>
                    </select>
                  </div>
                </div>

                {/* 7 Official Artwork Genres (Multi-assignable) */}
                <div className="p-4 rounded-sm panel-3d-recessed space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-brand text-[11px] uppercase tracking-[0.14em] text-[#D5D0CB]">
                      Types of Art (Multi-Select from 7 Official Art Types)
                    </label>
                    <span className="text-[11px] text-[#D5D0CB]/68">
                      Selected: {selectedGenres.length > 0 ? selectedGenres.join(', ') : 'None'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {OFFICIAL_ARTWORK_GENRES.map((genre) => {
                      const active = selectedGenres.includes(genre);
                      return (
                        <button
                          key={genre}
                          type="button"
                          onClick={() => toggleProductGenre(genre)}
                          className={`px-3.5 py-1.5 rounded-sm text-xs transition-colors border ${
                            active
                              ? 'bg-[#8D263B] text-[#D5D0CB] border-[#8D263B]'
                              : 'bg-[#101114] text-[#D5D0CB]/82 border-[#D5D0CB]/18 hover:border-[#8D263B] hover:text-[#D5D0CB]'
                          }`}
                        >
                          {genre}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Style / Palette / Tags */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Artwork Style / Medium</label>
                    <input
                      type="text"
                      maxLength={100}
                      value={editingProduct.artStyle || ''}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({ ...prev!, artStyle: e.target.value }))
                      }
                      placeholder="e.g. Digital Gouache, Ink Linework"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Colour Palette (comma separated)</label>
                    <input
                      type="text"
                      value={(editingProduct.colorPalette || []).join(', ')}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({
                          ...prev!,
                          colorPalette: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        }))
                      }
                      placeholder="Obsidian, Midnight Navy, Silver Mist"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tags (comma separated)</label>
                    <input
                      type="text"
                      value={(editingProduct.tags || []).join(', ')}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({
                          ...prev!,
                          tags: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        }))
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* Main Image + Gallery Images */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start p-4 rounded-sm panel-3d-recessed">
                  <div className="md:col-span-8 space-y-4">
                    <div>
                      <label className={labelCls}>
                        Main Product Image (Upload or https:// URL)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Upload image or paste https://..."
                          value={editingProduct.mainImage || ''}
                          onChange={(e) =>
                            setEditingProduct((prev) => ({ ...prev!, mainImage: e.target.value }))
                          }
                          className={inputCls}
                        />
                        <label className="btn-3d-primary font-brand min-h-[40px] px-4 rounded-sm inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5 text-[#D5D0CB]" />
                          <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Additional Gallery Images */}
                    <div className="space-y-2">
                      <label className={labelCls}>
                        Gallery Images ({(editingProduct.galleryImages || []).length}/10)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={galleryUrlInput}
                          onChange={(e) => setGalleryUrlInput(e.target.value)}
                          placeholder="Add extra gallery image https://..."
                          className="flex-1 min-w-[200px] min-h-[38px] px-3 rounded-sm text-xs bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] placeholder-[#D5D0CB]/45 focus:outline-none focus:border-[#8D263B]"
                        />
                        <button
                          type="button"
                          onClick={handleAddGalleryUrl}
                          className="btn-3d-secondary font-brand min-h-[38px] px-3.5 rounded-sm text-[11px] uppercase tracking-[0.14em]"
                        >
                          Add URL
                        </button>
                        <label className="btn-3d-secondary font-brand min-h-[38px] px-3.5 rounded-sm inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer">
                          <Plus className="w-3.5 h-3.5 text-[#8D263B]" />
                          <span>{uploadingGalleryImage ? 'Uploading...' : 'Upload Gallery'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleGalleryUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {(editingProduct.galleryImages || []).length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {(editingProduct.galleryImages || []).map((imgUrl, idx) => (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className={`relative w-16 h-16 rounded-sm overflow-hidden border ${
                                editingProduct.mainImage === imgUrl
                                  ? 'border-[#8D263B] ring-1 ring-[#8D263B]'
                                  : 'border-[#D5D0CB]/20'
                              }`}
                            >
                              <img
                                src={imgUrl}
                                alt={`Gallery ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-[#101114]/88 px-1 py-0.5 text-[9px] text-[#D5D0CB]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingProduct((prev) => ({
                                      ...prev!,
                                      mainImage: imgUrl,
                                    }))
                                  }
                                  className="hover:text-[#8D263B] transition-colors"
                                >
                                  Main
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingProduct((prev) => ({
                                      ...prev!,
                                      galleryImages: (prev?.galleryImages || []).filter(
                                        (_, i) => i !== idx
                                      ),
                                    }))
                                  }
                                  className="hover:text-[#8D263B] transition-colors"
                                >
                                  ×
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <p className={labelCls}>Live Artwork Preview</p>
                    <div className="aspect-[4/3] rounded-sm border border-[#D5D0CB]/18 overflow-hidden bg-[#101114]">
                      <ArtworkVisual
                        src={editingProduct.mainImage}
                        alt={editingProduct.title || 'Preview'}
                        title={editingProduct.title || 'Artwork Preview'}
                        className="w-full h-full rounded-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Descriptions */}
                <div>
                  <label className={labelCls}>Short Editorial Summary</label>
                  <input
                    type="text"
                    required
                    maxLength={280}
                    value={editingProduct.shortDescription || ''}
                    onChange={(e) =>
                      setEditingProduct((prev) => ({ ...prev!, shortDescription: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Full Curatorial Description</label>
                  <textarea
                    rows={4}
                    required
                    maxLength={3000}
                    value={editingProduct.fullDescription || ''}
                    onChange={(e) =>
                      setEditingProduct((prev) => ({ ...prev!, fullDescription: e.target.value }))
                    }
                    className={textareaCls}
                  />
                </div>

                <div className="flex flex-wrap gap-6 text-xs text-[#D5D0CB]/88">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isFeatured)}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({ ...prev!, isFeatured: e.target.checked }))
                      }
                      className="accent-[#8D263B]"
                    />
                    <span>Featured Artwork</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isTrending)}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({ ...prev!, isTrending: e.target.checked }))
                      }
                      className="accent-[#8D263B]"
                    />
                    <span>Trending Creation</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.isNewArrival)}
                      onChange={(e) =>
                        setEditingProduct((prev) => ({
                          ...prev!,
                          isNewArrival: e.target.checked,
                        }))
                      }
                      className="accent-[#8D263B]"
                    />
                    <span>New Arrival</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn-3d-primary font-brand min-h-[44px] px-7 py-2.5 rounded-sm text-xs uppercase tracking-[0.16em]"
                >
                  Save Product Record
                </button>
              </form>

              {/* External Marketplace URLs Manager */}
              <div className="pt-8 border-t border-[#D5D0CB]/15 space-y-5">
                <div>
                  <p className="font-brand text-[10px] uppercase tracking-[0.16em] text-[#8D263B] font-semibold">
                    External Purchase &amp; Discovery Destinations
                  </p>
                  <h3 className="font-editorial text-2xl font-medium text-[#D5D0CB] mt-1">
                    Verified Marketplace Listing Links
                  </h3>
                </div>

                {!adminProducts.some((p) => p.id === editingProduct.id) ? (
                  <p className="text-xs text-[#D5D0CB]/72 p-4 rounded-sm panel-3d-recessed">
                    Click <strong className="text-[#D5D0CB]">Save Product Record</strong> above first, then attach direct
                    Redbubble, Etsy, or Pinterest listing URLs here.
                  </p>
                ) : (
                  <>
                    {productLinks.length > 0 && (
                      <div className="divide-y divide-[#D5D0CB]/12 text-xs border border-[#D5D0CB]/18 rounded-sm px-4 bg-[#101114]">
                        {productLinks.map((lnk) => (
                          <div
                            key={lnk.id}
                            className="py-3 flex flex-wrap items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#D5D0CB]">
                                {lnk.marketplaceName} ·{' '}
                                <span className="capitalize text-[#D5D0CB]/62">{lnk.availability}</span>
                                {lnk.displayPrice
                                  ? ` · ${lnk.currency || 'USD'} ${lnk.displayPrice}`
                                  : ''}
                              </p>
                              <a
                                href={lnk.productUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#D5D0CB]/68 hover:text-[#8D263B] hover:underline truncate block mt-0.5 transition-colors"
                              >
                                {lnk.productUrl}
                              </a>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteMarketplaceLink(lnk.id)}
                              className="text-[#8D263B] hover:text-[#D5D0CB] hover:underline shrink-0 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
                      <div>
                        <label className={labelCls}>Marketplace</label>
                        <select
                          value={newLinkDraft.marketplaceId}
                          onChange={(e) =>
                            setNewLinkDraft((prev) => ({ ...prev, marketplaceId: e.target.value }))
                          }
                          className={inputCls}
                        >
                          {liveMarketplaces.map((m) => (
                            <option key={m.id} value={m.id} className="bg-[#101114] text-[#D5D0CB]">
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className={labelCls}>Direct Listing URL (https://)</label>
                        <input
                          type="url"
                          placeholder="https://www.redbubble.com/i/..."
                          value={newLinkDraft.productUrl}
                          onChange={(e) =>
                            setNewLinkDraft((prev) => ({ ...prev, productUrl: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Availability</label>
                        <select
                          value={newLinkDraft.availability}
                          onChange={(e) =>
                            setNewLinkDraft((prev) => ({
                              ...prev,
                              availability: e.target.value as LinkAvailability,
                            }))
                          }
                          className={inputCls}
                        >
                          <option value="available" className="bg-[#101114] text-[#D5D0CB]">Available</option>
                          <option value="regional" className="bg-[#101114] text-[#D5D0CB]">Regional</option>
                          <option value="unavailable" className="bg-[#101114] text-[#D5D0CB]">Unavailable</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Optional Price (USD)</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="14.99"
                          value={newLinkDraft.displayPrice}
                          onChange={(e) =>
                            setNewLinkDraft((prev) => ({ ...prev, displayPrice: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddMarketplaceLink}
                        className="btn-3d-primary font-brand min-h-[40px] px-4 rounded-sm text-[11px] uppercase tracking-[0.14em] whitespace-nowrap"
                      >
                        Add Listing URL
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Safe Legacy Category Review & Migration Banner */}
          {legacyProductsToMigrate.length > 0 && (
            <div className="p-5 rounded-sm panel-3d-recessed border border-[#8D263B]/45 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-brand text-[10px] uppercase tracking-[0.16em] text-[#8D263B] font-semibold">
                    Category Migration Notice · Preserving All Products &amp; Links
                  </p>
                  <p className="text-sm text-[#D5D0CB] font-medium mt-0.5">
                    {legacyProductsToMigrate.length}{' '}
                    {legacyProductsToMigrate.length === 1 ? 'product uses' : 'products use'} a legacy
                    category and can be mapped cleanly into the 9 official categories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoMapClearLegacyProducts}
                  className="btn-3d-primary font-brand min-h-[38px] px-4 py-2 rounded-sm text-[11px] uppercase tracking-[0.14em] whitespace-nowrap shrink-0"
                >
                  Auto-Map Clear Matches
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                {legacyProductsToMigrate.map((p) => {
                  const res = resolveProductCategory(p);
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-sm bg-[#101114] border border-[#D5D0CB]/18 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#D5D0CB] truncate">{p.title}</p>
                        <p className="text-[#D5D0CB]/62 truncate">
                          Current: {p.categoryName || p.categoryId}
                          {res.isOfficial
                            ? ` → Match: ${res.categoryName}`
                            : ' → Needs manual review'}
                        </p>
                      </div>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) handleReassignProductCategory(p.id, e.target.value);
                        }}
                        aria-label={`Assign official category for ${p.title}`}
                        className="min-h-[34px] px-2.5 rounded-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
                      >
                        <option value="" className="bg-[#101114] text-[#D5D0CB]">Assign Category...</option>
                        {liveCategories.map((c) => (
                          <option key={c.id} value={c.id} className="bg-[#101114] text-[#D5D0CB]">
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Products Table */}
          <div className="overflow-x-auto rounded-sm card-3d-porcelain">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D5D0CB]/15 bg-[#172D50]/38 text-[#D5D0CB]/75 font-brand text-[10px] uppercase tracking-[0.14em]">
                <tr>
                  <th className="p-3.5">Select</th>
                  <th className="p-3.5">Artwork</th>
                  <th className="p-3.5">Category &amp; Genres</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Views</th>
                  <th className="p-3.5">Clicks</th>
                  <th className="p-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5D0CB]/12">
                {adminProducts.map((p) => {
                  const needsReview = !OFFICIAL_CATEGORY_IDS.has(p.categoryId);
                  return (
                    <tr key={p.id} className="hover:bg-[#172D50]/25 transition-colors">
                      <td className="p-3.5">
                        <input
                          type="checkbox"
                          checked={selectedProductIds.includes(p.id)}
                          onChange={(e) =>
                            setSelectedProductIds((prev) =>
                              e.target.checked
                                ? [...prev, p.id]
                                : prev.filter((id) => id !== p.id)
                            )
                          }
                          className="accent-[#8D263B]"
                        />
                      </td>
                      <td className="p-3.5 font-medium text-[#D5D0CB]">{p.title}</td>
                      <td className="p-3.5 text-[#D5D0CB]/68">
                        <span className="text-[#D5D0CB]">{p.categoryName}</span>
                        {p.artGenre && <span className="block text-[11px]">{p.artGenre}</span>}
                        {needsReview && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded-sm bg-[#8D263B]/25 border border-[#8D263B]/55 text-[#D5D0CB] text-[10px] font-semibold">
                            Needs Review
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 capitalize text-[#D5D0CB]">{p.status}</td>
                      <td className="p-3.5 font-mono-tabular text-[#D5D0CB]">{p.viewCount}</td>
                      <td className="p-3.5 font-mono-tabular text-[#D5D0CB]">{p.clickCount}</td>
                      <td className="p-3.5 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openProductEditor(p)}
                          className="text-[#D5D0CB] font-medium hover:text-[#8D263B] hover:underline transition-colors"
                        >
                          Edit &amp; Links
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateProduct(p)}
                          className="text-[#D5D0CB]/68 hover:text-[#D5D0CB] hover:underline transition-colors"
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p)}
                          className="text-[#D5D0CB]/68 hover:text-[#8D263B] hover:underline transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {adminProducts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-[#D5D0CB]/68">
                      No products published yet. Click &ldquo;Add New Product&rdquo; above to upload
                      your first artwork and external marketplace links.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Official 9 Categories Management */}
      {activeTab === 'categories' && activeCategoryObj && (
        <div className="space-y-6">
          <div className="p-5 rounded-sm panel-3d-recessed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-brand text-[10px] uppercase tracking-[0.16em] text-[#8D263B] font-semibold">
                9 Fixed Official Categories · Locked Architecture
              </p>
              <p className="text-xs text-[#D5D0CB]/82 mt-1">
                Primary categories are locked to the 9 official boutique divisions. Edit
                descriptions, upload cover imagery, reorder subcategories, or assign products below.
              </p>
            </div>
            <span className="px-3 py-1 rounded-sm bg-[#8D263B] text-[#D5D0CB] text-xs font-mono-tabular whitespace-nowrap shrink-0">
              {liveCategories.length} / 9 Active
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Fixed 9 Categories Selector */}
            <div className="lg:col-span-5 space-y-2.5">
              {liveCategories.map((cat) => {
                const count = adminProducts.filter(
                  (p) => resolveProductCategory(p).categoryId === cat.id
                ).length;
                const isSelected = activeCategoryObj.id === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`w-full text-left p-4 rounded-sm border transition-all flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#172D50] text-[#D5D0CB] border-[#8D263B]'
                        : 'bg-[#101114] text-[#D5D0CB]/88 border-[#D5D0CB]/18 hover:border-[#8D263B]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`h-10 w-10 rounded-sm inline-flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#8D263B] text-[#D5D0CB]'
                            : 'bg-[#172D50]/45 text-[#D5D0CB]/82'
                        }`}
                      >
                        <CategoryIcon iconKey={cat.iconKey} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">
                          {cat.displayOrder}. {cat.name}
                        </p>
                        <p
                          className={`text-xs truncate ${
                            isSelected ? 'text-[#D5D0CB]/75' : 'text-[#D5D0CB]/58'
                          }`}
                        >
                          {cat.subcategories.length} Subcategories
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-sm text-xs font-mono-tabular shrink-0 ${
                        isSelected
                          ? 'bg-[#8D263B]/85 text-[#D5D0CB]'
                          : 'bg-[#172D50]/40 border border-[#D5D0CB]/18 text-[#D5D0CB]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Studio Category Inspector & Editor */}
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-sm card-3d-porcelain space-y-6 h-fit">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D5D0CB]/15">
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 rounded-sm bg-[#172D50]/55 border border-[#D5D0CB]/18 text-[#D5D0CB] inline-flex items-center justify-center">
                    <CategoryIcon iconKey={activeCategoryObj.iconKey} className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-brand text-[10px] uppercase tracking-[0.16em] text-[#8D263B] font-semibold">
                      Official Category #{activeCategoryObj.displayOrder}
                    </p>
                    <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
                      {activeCategoryObj.name}
                    </h2>
                  </div>
                </div>
                <Link
                  to={`/categories/${activeCategoryObj.slug}`}
                  className="font-brand text-[11px] uppercase tracking-[0.14em] text-[#D5D0CB]/75 hover:text-[#8D263B] underline transition-colors"
                >
                  View Category Page &rarr;
                </Link>
              </div>

              <form onSubmit={handleSaveOfficialCategory} className="space-y-5">
                <div>
                  <label className={labelCls}>Category Description</label>
                  <textarea
                    rows={3}
                    value={catDescDraft}
                    onChange={(e) => setCatDescDraft(e.target.value)}
                    className={textareaCls}
                  />
                </div>

                {/* Cover Image Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-8 space-y-1.5">
                    <label className={labelCls}>
                      Category Cover Image (Upload or https:// URL)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={catImageDraft}
                        onChange={(e) => setCatImageDraft(e.target.value)}
                        placeholder="Upload image or paste https://..."
                        className={inputCls}
                      />
                      <label className="btn-3d-primary font-brand min-h-[40px] px-4 rounded-sm inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5 text-[#D5D0CB]" />
                        <span>{uploadingCatImage ? 'Uploading...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadCategoryCoverImage}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="sm:col-span-4">
                    <div className="aspect-[4/3] rounded-sm border border-[#D5D0CB]/18 overflow-hidden bg-[#101114]">
                      <ArtworkVisual
                        src={catImageDraft}
                        alt={activeCategoryObj.name}
                        title={activeCategoryObj.name}
                        className="w-full h-full rounded-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Subcategory Add / Remove / Reorder */}
                <div className="space-y-3 pt-3 border-t border-[#D5D0CB]/15">
                  <div className="flex items-center justify-between">
                    <label className={labelCls}>Subcategories ({catSubsDraft.length})</label>
                    <span className="text-[11px] text-[#D5D0CB]/62">
                      Reorder or remove subcategories
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSubcategoryInput}
                      onChange={(e) => setNewSubcategoryInput(e.target.value)}
                      placeholder="Add new subcategory..."
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = newSubcategoryInput.trim();
                        if (!clean) return;
                        if (catSubsDraft.some((s) => s.toLowerCase() === clean.toLowerCase())) {
                          showToast('Subcategory already exists in this category.', 'info');
                          return;
                        }
                        setCatSubsDraft((prev) => [...prev, clean]);
                        setNewSubcategoryInput('');
                      }}
                      className="btn-3d-primary font-brand min-h-[40px] px-4 rounded-sm text-[11px] uppercase tracking-[0.14em] whitespace-nowrap"
                    >
                      Add
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                    {catSubsDraft.map((sub, idx) => (
                      <div
                        key={`${sub}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-sm bg-[#101114] border border-[#D5D0CB]/18 text-xs"
                      >
                        <span className="font-medium text-[#D5D0CB] truncate">{sub}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveSubcategory(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move ${sub} up`}
                            className="p-1.5 rounded-sm text-[#D5D0CB]/78 hover:bg-[#172D50]/60 hover:text-[#D5D0CB] disabled:opacity-30 transition-colors"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSubcategory(idx, 1)}
                            disabled={idx === catSubsDraft.length - 1}
                            aria-label={`Move ${sub} down`}
                            className="p-1.5 rounded-sm text-[#D5D0CB]/78 hover:bg-[#172D50]/60 hover:text-[#D5D0CB] disabled:opacity-30 transition-colors"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCatSubsDraft((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label={`Remove ${sub}`}
                            className="p-1.5 rounded-sm text-[#D5D0CB]/68 hover:text-[#8D263B] hover:bg-[#172D50]/60 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-3d-primary font-brand min-h-[42px] px-6 py-2 rounded-sm text-xs uppercase tracking-[0.16em]"
                >
                  Save {activeCategoryObj.name} Changes
                </button>
              </form>

              {/* Quick Product Assignment & Category Product List */}
              <div className="pt-5 border-t border-[#D5D0CB]/15 space-y-3">
                <h3 className="font-editorial text-xl font-medium text-[#D5D0CB]">
                  Products in {activeCategoryObj.name}
                </h3>

                {adminProducts.filter(
                  (p) => resolveProductCategory(p).categoryId !== activeCategoryObj.id
                ).length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={assignProductToCatId}
                      onChange={(e) => setAssignProductToCatId(e.target.value)}
                      aria-label={`Select product to assign to ${activeCategoryObj.name}`}
                      className="flex-1 min-h-[38px] px-3 rounded-sm text-xs bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
                    >
                      <option value="" className="bg-[#101114] text-[#D5D0CB]">
                        Assign another product to {activeCategoryObj.name}...
                      </option>
                      {adminProducts
                        .filter(
                          (p) => resolveProductCategory(p).categoryId !== activeCategoryObj.id
                        )
                        .map((p) => (
                          <option key={p.id} value={p.id} className="bg-[#101114] text-[#D5D0CB]">
                            {p.title} (Currently: {p.categoryName})
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      disabled={!assignProductToCatId}
                      onClick={async () => {
                        if (!assignProductToCatId) return;
                        await handleReassignProductCategory(
                          assignProductToCatId,
                          activeCategoryObj.id
                        );
                        setAssignProductToCatId('');
                      }}
                      className="btn-3d-primary font-brand min-h-[38px] px-4 rounded-sm text-[11px] uppercase tracking-[0.14em] disabled:opacity-40 whitespace-nowrap"
                    >
                      Assign Product
                    </button>
                  </div>
                )}

                {adminProducts.filter(
                  (p) => resolveProductCategory(p).categoryId === activeCategoryObj.id
                ).length === 0 ? (
                  <p className="text-xs text-[#D5D0CB]/65">
                    No products assigned to {activeCategoryObj.name} yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#D5D0CB]/12 text-xs max-h-48 overflow-y-auto">
                    {adminProducts
                      .filter(
                        (p) => resolveProductCategory(p).categoryId === activeCategoryObj.id
                      )
                      .map((p) => (
                        <div
                          key={p.id}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <span className="font-medium text-[#D5D0CB] truncate">
                            {p.title}{' '}
                            <span className="text-[#D5D0CB]/62">· {p.subcategory || 'General'}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('products');
                              openProductEditor(p);
                            }}
                            className="text-[#8D263B] hover:text-[#D5D0CB] hover:underline shrink-0 transition-colors"
                          >
                            Edit Product
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Collections */}
      {activeTab === 'collections' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveCollection}
            className="lg:col-span-5 p-6 rounded-sm card-3d-porcelain space-y-4 h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
                {editingCollectionId ? 'Edit Collection' : 'Add Collection'}
              </h2>
              {editingCollectionId && (
                <button
                  type="button"
                  onClick={resetCollectionForm}
                  className="text-xs underline text-[#D5D0CB]/68 hover:text-[#8D263B] transition-colors"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className={labelCls}>Collection Title</label>
              <input
                type="text"
                required
                value={collectionTitleDraft}
                onChange={(e) => setCollectionTitleDraft(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Curatorial Description</label>
              <textarea
                rows={3}
                value={collectionDescDraft}
                onChange={(e) => setCollectionDescDraft(e.target.value)}
                className={textareaCls}
              />
            </div>

            <div>
              <label className={labelCls}>Cover Artwork (Upload or https:// / /assets/)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={collectionCoverDraft}
                  onChange={(e) => setCollectionCoverDraft(e.target.value)}
                  placeholder="Optional custom cover URL..."
                  className={inputCls}
                />
                <label className="btn-3d-primary font-brand min-h-[40px] px-3.5 rounded-sm inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5 text-[#D5D0CB]" />
                  <span>{uploadingCollectionCover ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadCollectionCover}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#D5D0CB]/88 cursor-pointer">
              <input
                type="checkbox"
                checked={collectionFeaturedDraft}
                onChange={(e) => setCollectionFeaturedDraft(e.target.checked)}
                className="accent-[#8D263B]"
              />
              <span>Feature on Homepage Gallery</span>
            </label>

            <button
              type="submit"
              className="btn-3d-primary font-brand w-full min-h-[42px] px-5 py-2 rounded-sm text-xs uppercase tracking-[0.16em]"
            >
              {editingCollectionId ? 'Update Collection' : 'Save Collection'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {liveCollections.map((col) => {
              const previewCover =
                col.coverImage || DEFAULT_COLLECTION_COVERS[col.slug] || GALLERY_HERO_ART_IMAGE;
              return (
                <div
                  key={col.id}
                  className="p-4 rounded-sm card-3d-porcelain flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-sm overflow-hidden border border-[#D5D0CB]/18 bg-[#101114] shrink-0">
                      <ArtworkVisual
                        src={previewCover}
                        alt={col.title}
                        title={col.title}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-sm text-[#D5D0CB] truncate">{col.title}</h3>
                        {col.isFeatured && (
                          <Star className="w-3.5 h-3.5 text-[#8D263B] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-[#D5D0CB]/68 mt-1 line-clamp-2">{col.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditCollection(col)}
                      aria-label={`Edit ${col.title}`}
                      className="text-[#D5D0CB]/82 hover:text-[#D5D0CB] p-2 hover:bg-[#172D50]/60 rounded-sm transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoc(doc(db, 'collections', col.id));
                        if (editingCollectionId === col.id) resetCollectionForm();
                        showToast(`Removed collection ${col.title}.`, 'info');
                        await refreshCatalog();
                      }}
                      aria-label={`Delete ${col.title}`}
                      className="text-[#D5D0CB]/68 hover:text-[#8D263B] p-2 hover:bg-[#172D50]/60 rounded-sm transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: Marketplaces */}
      {activeTab === 'marketplaces' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveMarketplace}
            className="lg:col-span-4 p-6 rounded-sm card-3d-porcelain space-y-4 h-fit"
          >
            <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
              Add Partner Marketplace
            </h2>
            <div>
              <label className={labelCls}>Marketplace Name</label>
              <input
                type="text"
                required
                value={newMktName}
                onChange={(e) => setNewMktName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Base URL (https://...)</label>
              <input
                type="url"
                required
                value={newMktUrl}
                onChange={(e) => setNewMktUrl(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Destination Role</label>
              <select
                value={newMktType}
                onChange={(e) => setNewMktType(e.target.value as 'storefront' | 'discovery')}
                className={inputCls}
              >
                <option value="storefront" className="bg-[#101114] text-[#D5D0CB]">Storefront (External Checkout)</option>
                <option value="discovery" className="bg-[#101114] text-[#D5D0CB]">Discovery Only (e.g. Pinterest)</option>
              </select>
            </div>
            <button
              type="submit"
              className="btn-3d-primary font-brand w-full min-h-[42px] px-5 py-2 rounded-sm text-xs uppercase tracking-[0.16em]"
            >
              Add Marketplace
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {liveMarketplaces.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-sm card-3d-porcelain flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-medium text-sm text-[#D5D0CB] flex items-center gap-2">
                    <span>{m.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#8D263B]" />
                  </p>
                  <p className="text-xs text-[#D5D0CB]/68 mt-1">
                    {m.baseUrl} ·{' '}
                    {m.marketplaceType === 'discovery'
                      ? 'Discovery Destination'
                      : 'Purchase Storefront'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDoc(doc(db, 'marketplaces', m.id));
                    showToast(`Removed marketplace ${m.name}.`, 'info');
                    await refreshCatalog();
                  }}
                  aria-label={`Remove ${m.name}`}
                  className="text-[#D5D0CB]/68 hover:text-[#8D263B] p-2 hover:bg-[#172D50]/60 rounded-sm transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: Website Content & Inbox */}
      {activeTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveSiteSettings}
            className="lg:col-span-6 p-6 sm:p-8 rounded-sm card-3d-porcelain space-y-5"
          >
            <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
              Homepage &amp; Story Content
            </h2>

            <div>
              <label className={labelCls}>Hero Headline</label>
              <input
                type="text"
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Hero Supporting Text</label>
              <textarea
                rows={2}
                value={heroSupportingText}
                onChange={(e) => setHeroSupportingText(e.target.value)}
                className={textareaCls}
              />
            </div>

            <div className="space-y-2">
              <label className={labelCls}>
                Hero Gallery Banner Artwork (Upload or https:// / /assets/)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={heroImageDraft}
                  onChange={(e) => setHeroImageDraft(e.target.value)}
                  className={inputCls}
                />
                <label className="btn-3d-primary font-brand min-h-[40px] px-4 rounded-sm inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5 text-[#D5D0CB]" />
                  <span>{uploadingHeroImage ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadHeroImage}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#D5D0CB]/65">
                <span>Displayed cleanly in the homepage opening exhibition frame.</span>
                <button
                  type="button"
                  onClick={() => setHeroImageDraft(GALLERY_HERO_ART_IMAGE)}
                  className="underline hover:text-[#8D263B] transition-colors"
                >
                  Use Default Gallery Artwork
                </button>
              </div>
              <div className="aspect-[16/9] rounded-sm overflow-hidden border border-[#D5D0CB]/18 bg-[#101114]">
                <ArtworkVisual
                  src={heroImageDraft || GALLERY_HERO_ART_IMAGE}
                  alt="Hero Artwork Preview"
                  title="Hero Artwork"
                  className="w-full h-full"
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Announcement Banner</label>
              <input
                type="text"
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                className={inputCls}
              />
              <label className="inline-flex items-center gap-2 text-xs text-[#D5D0CB]/88 mt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={announcementActive}
                  onChange={(e) => setAnnouncementActive(e.target.checked)}
                  className="accent-[#8D263B]"
                />
                <span>Show top announcement ribbon</span>
              </label>
            </div>

            <div>
              <label className={labelCls}>About MJSharmii&apos;s ArtLab Narrative</label>
              <textarea
                rows={4}
                value={aboutStory}
                onChange={(e) => setAboutStory(e.target.value)}
                className={textareaCls}
              />
            </div>

            <button
              type="submit"
              className="btn-3d-primary font-brand min-h-[42px] px-6 py-2 rounded-sm text-xs uppercase tracking-[0.16em]"
            >
              Publish Site Content
            </button>
          </form>

          <div className="lg:col-span-6 p-6 sm:p-8 rounded-sm card-3d-porcelain space-y-4 h-fit">
            <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
              Contact Inquiries
            </h2>
            {messages.length === 0 ? (
              <p className="text-sm text-[#D5D0CB]/68">No contact inquiries received yet.</p>
            ) : (
              <div className="divide-y divide-[#D5D0CB]/12 space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className="pt-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#D5D0CB]">
                        {msg.subject} — {msg.name} ({msg.email})
                      </span>
                      {msg.status === 'new' ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await setDoc(
                              doc(db, 'contact_messages', msg.id),
                              { status: 'reviewed' },
                              { merge: true }
                            );
                            setMessages((prev) =>
                              prev.map((m) =>
                                m.id === msg.id ? { ...m, status: 'reviewed' } : m
                              )
                            );
                          }}
                          className="inline-flex items-center gap-1 text-[#8D263B] font-medium hover:text-[#D5D0CB] hover:underline shrink-0 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5 text-[#8D263B]" />
                          <span>Mark Reviewed</span>
                        </button>
                      ) : (
                        <span className="text-[#D5D0CB]/62">Reviewed</span>
                      )}
                    </div>
                    <p className="text-xs text-[#D5D0CB]/72 leading-relaxed">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
