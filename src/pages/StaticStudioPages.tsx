import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowUpRight, Briefcase, Heart, Mail, ShieldCheck, Trash2, User as UserIcon } from 'lucide-react';
import { useArtLab } from '../context/ArtLabContext';
import {
  APP_ICON_IMAGE,
  FAQ_ITEMS,
  FEATURED_HALL_ART_IMAGE,
  GALLERY_HERO_ART_IMAGE,
} from '../data/catalogShowcase';
import { ProductCard } from '../components/ProductCard';
import { ArtworkVisual } from '../components/ArtworkVisual';
import {
  RuleDraw,
  ScrollReveal,
  ScrollStaggerGroup,
  ScrollStaggerItem,
} from '../components/MotionPrimitives';
import { db } from '../lib/firebase';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';
import { usePageSeo } from '../lib/seo';
import { LanguageCode } from '../types/artlab';

export const AboutPage: React.FC = () => {
  const { siteSettings } = useArtLab();
  usePageSeo({
    title: "About the Artist — MJSharmii's ArtLab",
    description:
      "Learn about founder M.J. Mujesh Dharshan, Tamil Nadu creative director, studio philosophy, and original artwork behind MJSharmii's ArtLab.",
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-14">
      <ScrollReveal className="pb-8 border-b border-[#D5D0CB]/18 relative">
        <p className="font-brand text-[11px] uppercase tracking-[0.22em] text-[#8D263B] font-semibold mb-2">
          Studio Monograph
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
          About MJSharmii&apos;s ArtLab
        </h1>
        <p className="mt-3 text-xl font-quote text-[#D5D0CB]/80">
          Where Imagination Becomes Art.
        </p>
        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      <ScrollReveal>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-5 p-8 card-3d-porcelain rounded-sm flex flex-col items-center justify-center gap-4 text-center relative overflow-hidden">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#172D50] via-[#8D263B] to-[#172D50] absolute top-0 left-0 right-0" />
          <div className="p-2 rounded-sm border border-[#D5D0CB]/25 bg-[#101114] shadow-md">
            <img
              src={APP_ICON_IMAGE}
              alt="MJSharmii's ArtLab Crest"
              className="h-28 w-28 rounded-sm object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <p className="font-brand text-lg font-bold text-[#D5D0CB]">M.J. Mujesh Dharshan</p>
            <p className="text-xs text-[#D5D0CB]/65 mt-0.5">Founder &amp; Creative Director · Tamil Nadu, India</p>
          </div>
        </div>
        <div className="md:col-span-7 space-y-5 text-base text-[#D5D0CB]/80 leading-relaxed">
          <p>{siteSettings.aboutStory}</p>
          <p>
            Operating strictly as an independent creative showcase and curated product-discovery platform, MJSharmii&apos;s ArtLab connects original artwork across nine merchandise disciplines with verified listings hosted on international partner storefronts such as Redbubble and Etsy.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#D5D0CB]/18">
            <div className="p-4 panel-3d-recessed rounded-sm">
              <h2 className="font-brand text-xs uppercase tracking-[0.16em] text-[#8D263B] font-semibold">
                Artistic Disciplines
              </h2>
              <p className="text-sm text-[#D5D0CB]/85 mt-1.5">
                Fantasy realms, anime storytelling, classical studies, editorial typography &amp; expressive illustrations.
              </p>
            </div>
            <div className="p-4 panel-3d-recessed rounded-sm">
              <h2 className="font-brand text-xs uppercase tracking-[0.16em] text-[#8D263B] font-semibold">
                Studio Vision
              </h2>
              <p className="text-sm text-[#D5D0CB]/85 mt-1.5">
                Translating intimate studio artwork onto lasting everyday craft—wearable textiles, paper keepsakes, and gallery prints.
              </p>
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>

      <ScrollReveal>
      <div className="card-3d-porcelain rounded-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-6 aspect-[16/10] overflow-hidden bg-[#101114]">
          <img
            src={GALLERY_HERO_ART_IMAGE}
            alt="MJSharmii's ArtLab Studio Painting"
            className="w-full h-full object-cover object-[center_26%]"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="md:col-span-6 p-8 flex flex-col justify-center space-y-4">
          <p className="font-quote text-2xl sm:text-3xl text-[#D5D0CB]">
            &ldquo;Crafted independently to bring imaginative worlds into quiet, enduring spaces.&rdquo;
          </p>
          <p className="text-sm text-[#D5D0CB]/70 leading-relaxed">
            Explore curated collections across fine prints, apparel, stickers, and accessories.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/collections"
              className="btn-3d-primary px-6 py-3 rounded-sm font-brand text-xs font-semibold whitespace-nowrap"
            >
              Explore Collections &rarr;
            </Link>
            <Link
              to="/marketplaces"
              className="btn-3d-secondary px-5 py-3 rounded-sm font-brand text-xs font-semibold whitespace-nowrap"
            >
              Marketplace Directory
            </Link>
          </div>
        </div>
      </div>
      </ScrollReveal>

      <ScrollReveal>
      <div className="frame-3d-museum rounded-sm p-3">
        <div className="aspect-[21/9] overflow-hidden bg-[#101114] border border-[#D5D0CB]/20">
          <img
            src={FEATURED_HALL_ART_IMAGE}
            alt="Museum Gallery Hall Inspiration"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
      </ScrollReveal>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { marketplaces, showToast } = useArtLab();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  usePageSeo({
    title: "Contact & Enquiries — MJSharmii's ArtLab",
    description: "Get in touch with MJSharmii's ArtLab for collaborations, business inquiries, and studio correspondence.",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      showToast('Please write at least 10 characters in your message.', 'error');
      return;
    }
    setSending(true);
    try {
      const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await setDoc(doc(db, 'contact_messages', msgId), {
        id: msgId,
        name: name.trim().slice(0, 120),
        email: email.trim().toLowerCase().slice(0, 200),
        subject: subject.trim().slice(0, 180),
        message: message.trim().slice(0, 3000),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Your message has been received by the ArtLab studio.', 'success');
    } catch {
      showToast('Unable to send message right now. Please check your details.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
      <ScrollReveal className="pb-8 border-b border-[#D5D0CB]/18 relative">
        <p className="font-brand text-[11px] uppercase tracking-[0.22em] text-[#8D263B] font-semibold mb-2">
          Studio Correspondence
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
          Contact MJSharmii&apos;s ArtLab
        </h1>
        <p className="mt-3 text-base text-[#D5D0CB]/75 max-w-2xl">
          Reach out for creative collaborations, business licensing inquiries, or questions regarding marketplace listings.
        </p>
        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      <ScrollReveal>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          {sent ? (
            <div className="p-8 card-3d-porcelain rounded-sm space-y-4">
              <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">Thank you for reaching out</h2>
              <p className="text-sm text-[#D5D0CB]/75 leading-relaxed">
                Your correspondence has been logged for review by M.J. Mujesh Dharshan. Order shipping or return inquiries should be handled through the customer support desk of Redbubble or Etsy where you placed your order.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn-3d-primary px-5 py-2.5 rounded-sm font-brand text-xs font-semibold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 card-3d-porcelain rounded-sm p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-brand text-xs font-semibold text-[#D5D0CB] mb-2">Your Name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-sm text-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] placeholder:text-[#D5D0CB]/45 focus:outline-none focus:border-[#8D263B]"
                  />
                </div>
                <div>
                  <label className="block font-brand text-xs font-semibold text-[#D5D0CB] mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    maxLength={200}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-sm text-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] placeholder:text-[#D5D0CB]/45 focus:outline-none focus:border-[#8D263B]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-brand text-xs font-semibold text-[#D5D0CB] mb-2">Subject</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Collaboration, licensing, collection inquiry..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-sm text-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] placeholder:text-[#D5D0CB]/45 focus:outline-none focus:border-[#8D263B]"
                />
              </div>

              <div>
                <label className="block font-brand text-xs font-semibold text-[#D5D0CB] mb-2">Message</label>
                <textarea
                  required
                  rows={5}
                  minLength={10}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3.5 rounded-sm text-sm bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] placeholder:text-[#D5D0CB]/45 focus:outline-none focus:border-[#8D263B]"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="btn-3d-primary min-h-[44px] px-7 py-2.5 rounded-sm inline-flex items-center gap-2 font-brand text-xs sm:text-sm font-semibold disabled:opacity-50"
              >
                <Mail className="w-4 h-4 text-[#D5D0CB]" />
                <span>{sending ? 'Sending...' : 'Send Enquiry'}</span>
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="card-3d-porcelain rounded-sm p-6 space-y-3 relative overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-[#172D50] via-[#8D263B] to-[#172D50] absolute top-0 left-0 right-0" />
            <p className="font-brand text-xs uppercase tracking-[0.18em] text-[#8D263B] font-semibold flex items-center gap-2 pt-1">
              <Briefcase className="w-4 h-4 text-[#8D263B]" aria-hidden="true" />
              <span>Business &amp; Collaborations</span>
            </p>
            <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
              Exhibitions, Editorial &amp; Custom Artwork
            </h2>
            <p className="text-sm text-[#D5D0CB]/75 leading-relaxed">
              For creative brand partnerships, bespoke series commissions, or gallery curations based in Tamil Nadu, India or internationally, submit a correspondence note with your project scope.
            </p>
          </div>

          <div className="card-3d-porcelain rounded-sm p-6 space-y-3">
            <p className="font-brand text-xs uppercase tracking-[0.18em] text-[#8D263B] font-semibold">
              Official Channels &amp; Destinations
            </p>
            <ul className="divide-y divide-[#D5D0CB]/15 text-sm">
              {marketplaces.map((m) => (
                <li key={m.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="font-brand font-medium text-[#D5D0CB]">{m.name}</span>
                  <a
                    href={m.baseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-brand text-xs font-semibold text-[#D5D0CB]/75 hover:text-[#8D263B] transition-colors"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#8D263B]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      </ScrollReveal>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  usePageSeo({
    title: 'Frequently Asked Questions',
    description: "Answers on external marketplace ordering, visual-only showcases, and customer accounts at MJSharmii's ArtLab.",
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <ScrollReveal className="pb-8 border-b border-[#D5D0CB]/18 relative">
        <p className="font-brand text-[11px] uppercase tracking-[0.22em] text-[#8D263B] font-semibold mb-2">
          Help &amp; Guidance
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
          Frequently Asked Questions
        </h1>
        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      <ScrollStaggerGroup className="mt-10 space-y-4">
        {FAQ_ITEMS.map((item) => (
          <ScrollStaggerItem key={item.question}>
            <div className="p-6 card-3d-porcelain rounded-sm">
              <h2 className="font-editorial text-2xl font-medium mb-2 text-[#D5D0CB]">
                {item.question}
              </h2>
              <p className="text-sm text-[#D5D0CB]/75 leading-relaxed">{item.answer}</p>
            </div>
          </ScrollStaggerItem>
        ))}
      </ScrollStaggerGroup>
    </div>
  );
};

export const FavouritesPage: React.FC = () => {
  const { favourites, recentlyViewed, products } = useArtLab();

  usePageSeo({
    title: 'Saved Favourites & Recently Viewed',
    description: "Revisit your saved artwork favourites and recently viewed designs at MJSharmii's ArtLab.",
  });

  const favouriteProducts = products.filter((p) => favourites.some((f) => f.productId === p.id));

  const recommended = (() => {
    if (favouriteProducts.length === 0) return [];
    const favCatIds = new Set(favouriteProducts.map((p) => p.categoryId));
    const favColIds = new Set(favouriteProducts.map((p) => p.collectionId));
    const favIds = new Set(favouriteProducts.map((p) => p.id));
    return products
      .filter((p) => !favIds.has(p.id) && (favCatIds.has(p.categoryId) || favColIds.has(p.collectionId)))
      .slice(0, 3);
  })();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <div>
        <ScrollReveal className="pb-8 border-b border-[#D5D0CB]/15 relative">
          <p className="font-brand text-[11px] uppercase tracking-[0.22em] text-[#8D263B] font-semibold mb-2">
            Personal Curation
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
            Saved Favourites
          </h1>
          <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
        </ScrollReveal>

        {favouriteProducts.length === 0 ? (
          <ScrollReveal className="mt-10 p-12 text-center card-3d-porcelain max-w-2xl mx-auto">
            <div className="medallion-3d medallion-crimson w-12 h-12 mx-auto mb-4">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">No favourites saved yet</h2>
            <p className="mt-2 text-sm text-[#D5D0CB]/75">
              Tap the heart icon on any creation to assemble your personal shortlist.
            </p>
            <Link
              to="/explore"
              className="btn-3d-primary mt-6 inline-block px-6 py-3 rounded-sm font-brand text-xs font-semibold"
            >
              Explore All Designs
            </Link>
          </ScrollReveal>
        ) : (
          <ScrollStaggerGroup className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {favouriteProducts.map((p) => (
              <ScrollStaggerItem key={p.id}>
                <ProductCard product={p} />
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        )}
      </div>

      {recommended.length > 0 && (
        <ScrollReveal>
          <h2 className="font-editorial text-3xl font-medium mb-6 text-[#D5D0CB]">Recommended For You</h2>
          <ScrollStaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {recommended.map((p) => (
              <ScrollStaggerItem key={p.id}>
                <ProductCard product={p} />
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        </ScrollReveal>
      )}

      {recentlyViewed.length > 0 && (
        <ScrollReveal>
          <h2 className="font-editorial text-3xl font-medium mb-6 text-[#D5D0CB]">Recently Viewed</h2>
          <ScrollStaggerGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {recentlyViewed.slice(0, 6).map((item) => (
              <ScrollStaggerItem key={item.productId}>
                <Link
                  to={`/products/${item.productSlug}`}
                  className="group card-3d-porcelain p-2 overflow-hidden block h-full"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#101114] border border-[#D5D0CB]/12 rounded-xs">
                    <ArtworkVisual src={item.mainImage} alt={item.productTitle} title={item.productTitle} className="w-full h-full" />
                  </div>
                  <p className="px-1 pt-2.5 pb-1 font-brand text-xs font-medium text-[#D5D0CB] truncate group-hover:text-[#8D263B] transition-colors">
                    {item.productTitle}
                  </p>
                </Link>
              </ScrollStaggerItem>
            ))}
          </ScrollStaggerGroup>
        </ScrollReveal>
      )}
    </div>
  );
};

export const AccountPage: React.FC = () => {
  const { user, isAdmin, signInWithGoogle, signOutUser, deleteAccountData, language, setLanguage } =
    useArtLab();
  const [confirmDelete, setConfirmDelete] = useState(false);

  usePageSeo({
    title: 'Account & Preferences',
    description: "Manage your MJSharmii's ArtLab preferences, Google sign-in, and privacy controls.",
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <ScrollReveal className="pb-6 border-b border-[#D5D0CB]/15">
        <h1 className="font-editorial text-4xl font-medium text-[#D5D0CB]">
          Account &amp; Studio Preferences
        </h1>
        <p className="mt-2 text-sm text-[#D5D0CB]/72">
          Public browsing never requires an account. Sign in optionally with Google to synchronise saved favourites across devices.
        </p>
      </ScrollReveal>

      <ScrollReveal className="p-6 card-3d-porcelain space-y-5">
        {user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-brand text-lg font-semibold text-[#D5D0CB]">{user.displayName || 'ArtLab Visitor'}</p>
              <p className="text-sm text-[#D5D0CB]/68">{user.email}</p>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 mt-2 font-brand text-xs font-semibold text-[#D5D0CB] hover:text-[#8D263B] hover:underline transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#8D263B]" />
                  <span>Open Private Administrator Studio &rarr;</span>
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={signOutUser}
              className="btn-3d-secondary min-h-[42px] px-5 py-2 rounded-sm font-brand text-xs font-semibold"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-brand font-semibold text-[#D5D0CB]">Guest Discovery Mode</p>
              <p className="text-xs text-[#D5D0CB]/68 mt-1">
                Sign in with Google to store favourites in Cloud Firestore.
              </p>
            </div>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-3d-primary min-h-[44px] px-5 py-2.5 rounded-sm inline-flex items-center gap-2 font-brand text-xs font-semibold"
            >
              <UserIcon className="w-4 h-4 text-[#D5D0CB]" />
              <span>Sign in with Google</span>
            </button>
          </div>
        )}
      </ScrollReveal>

      <ScrollReveal delay={0.06} className="p-6 card-3d-porcelain flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-brand font-medium text-[#D5D0CB]">Interface Language</p>
          <p className="text-xs text-[#D5D0CB]/68">English, Tamil, Hindi, Japanese, and Korean support.</p>
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as LanguageCode)}
          className="min-h-[42px] px-3 py-2 rounded-sm text-xs bg-[#101114] border border-[#D5D0CB]/20 text-[#D5D0CB] focus:outline-none focus:border-[#8D263B]"
        >
          {SUPPORTED_LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} className="bg-[#101114] text-[#D5D0CB]">
              {l.nativeLabel} — {l.label}
            </option>
          ))}
        </select>
      </ScrollReveal>

      {user && (
        <ScrollReveal delay={0.1} className="p-6 panel-3d-recessed space-y-3">
          <p className="font-brand font-semibold text-sm text-[#D5D0CB]">Account Deletion</p>
          <p className="text-xs text-[#D5D0CB]/68">
            Permanently remove your saved profile data and sign-in record from MJSharmii&apos;s ArtLab.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="btn-3d-secondary min-h-[40px] px-4 py-2 rounded-sm inline-flex items-center gap-2 font-brand text-xs font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#8D263B]" />
              <span>Delete Account Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={deleteAccountData}
                className="btn-3d-primary min-h-[40px] px-4 py-2 rounded-sm font-brand text-xs font-semibold"
              >
                Confirm Permanent Deletion
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="btn-3d-secondary min-h-[40px] px-4 py-2 rounded-sm font-brand text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          )}
        </ScrollReveal>
      )}
    </div>
  );
};

export const LegalPage: React.FC<{ docType: 'privacy' | 'terms' | 'copyright' | 'affiliate' }> = ({ docType }) => {
  const contentMap = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'Effective December 2026',
      sections: [
        {
          heading: '1. Public Browsing & Optional Accounts',
          body: "You may browse all public artwork, categories, and collections on MJSharmii's ArtLab without creating an account. If you choose to sign in via Google Authentication, we store your public display preferences and isolated account email solely to synchronise favourites and recently viewed history.",
        },
        {
          heading: '2. Outbound Redirection Analytics',
          body: 'We record anonymous product detail view counts and outbound marketplace button clicks to understand design popularity. Outbound clicks reflect redirection interest only and do not track completed transactions on third-party websites.',
        },
        {
          heading: '3. Data Deletion & Contact',
          body: 'Signed-in visitors may delete their ArtLab account data at any time from the Account & Preferences page or by writing through Contact MJSharmii’s ArtLab.',
        },
      ],
    },
    terms: {
      title: 'Terms of Service',
      updated: 'Effective December 2026',
      sections: [
        {
          heading: '1. Independent Showcase & Discovery Model',
          body: "MJSharmii's ArtLab is strictly a creative product showcase and discovery platform. We do not process payments, operate an internal shopping cart, collect shipping addresses, or fulfil orders directly.",
        },
        {
          heading: '2. Independent Third-Party Marketplaces',
          body: 'Redbubble, Etsy, Pinterest, and linked external storefronts operate independently. Selecting an external marketplace button opens that third-party destination under its own pricing, regional shipping, and return policies.',
        },
        {
          heading: '3. Prohibited Conduct',
          body: 'Visitors may not scrape catalogue records, harvest displayed artwork images for redistribution, or attempt to bypass platform security controls.',
        },
      ],
    },
    copyright: {
      title: 'Copyright & Artwork Policy',
      updated: 'Effective December 2026',
      sections: [
        {
          heading: '1. Intellectual Property Ownership',
          body: "All original illustrations, character worlds, typographic compositions, and brand assets showcased on MJSharmii's ArtLab are the exclusive intellectual property of MJSharmii's ArtLab and founder M.J. Mujesh Dharshan.",
        },
        {
          heading: '2. Strictly No Digital Artwork Downloads',
          body: "Images displayed on MJSharmii's ArtLab are presented solely for gallery inspection and merchandise discovery. No digital artwork downloads, raw files, or redistribution licenses are granted.",
        },
      ],
    },
    affiliate: {
      title: 'Marketplace & Affiliate Disclosure',
      updated: 'Effective December 2026',
      sections: [
        {
          heading: '1. Independent Storefront Relationships',
          body: "MJSharmii's ArtLab showcases original artwork merchandise hosted on independent marketplaces such as Redbubble and Etsy, alongside visual discovery pins on Pinterest.",
        },
        {
          heading: '2. Referral Attribution',
          body: 'Certain outbound marketplace links may carry creator commission attribution at zero additional cost to visitors.',
        },
      ],
    },
  };

  const docData = contentMap[docType];
  usePageSeo({ title: docData.title, description: `${docData.title} for MJSharmii's ArtLab.` });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
      <ScrollReveal className="pb-6 border-b border-[#D5D0CB]/15 relative">
        <p className="font-brand text-[11px] uppercase tracking-[0.22em] text-[#8D263B] font-semibold mb-2">
          {docData.updated}
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#D5D0CB]">
          {docData.title}
        </h1>
        <RuleDraw className="absolute bottom-[-1px] left-0 h-[1.5px] w-36 bg-gradient-to-r from-[#8D263B] to-transparent" />
      </ScrollReveal>

      <ScrollStaggerGroup className="space-y-8">
        {docData.sections.map((sec) => (
          <ScrollStaggerItem key={sec.heading}>
            <section className="space-y-2 p-6 card-3d-porcelain">
              <h2 className="font-editorial text-2xl font-medium text-[#D5D0CB]">
                {sec.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#D5D0CB]/78 leading-relaxed">
                {sec.body}
              </p>
            </section>
          </ScrollStaggerItem>
        ))}
      </ScrollStaggerGroup>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  usePageSeo({ title: 'Page Not Found', description: "The requested page could not be found on MJSharmii's ArtLab." });
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-5">
      <p className="font-brand text-[11px] uppercase tracking-[0.22em] text-[#8D263B] font-semibold">
        404 · Gallery Notice
      </p>
      <h1 className="font-editorial text-5xl font-medium text-[#D5D0CB]">
        This Studio Wing Does Not Exist
      </h1>
      <p className="text-sm text-[#D5D0CB]/72">
        The artwork or collection link may have moved. Return to the main exhibition or browse all designs.
      </p>
      <div className="pt-2 flex items-center justify-center gap-4">
        <Link
          to="/"
          className="btn-3d-primary px-6 py-3 rounded-sm font-brand text-xs font-semibold"
        >
          Return Home
        </Link>
        <Link
          to="/explore"
          className="btn-3d-secondary px-6 py-3 rounded-sm font-brand text-xs font-semibold"
        >
          Explore All Designs
        </Link>
      </div>
    </div>
  );
};
