import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  BookOpen,
  Bookmark,
  Box,
  BriefcaseBusiness,
  ChevronDown,
  Code2,
  ExternalLink,
  FileText,
  Flame,
  GraduationCap,
  Grid2X2,
  MessageSquareText,
  MoreVertical,
  Rocket,
  Search,
  Star,
  Video,
} from 'lucide-react';
import { apiClient } from '../api/client';
<<<<<<< HEAD
import { StudentStudyMaterialsSection } from '../components/materials/StudentStudyMaterialsSection';
=======
import { StudentAssignedMaterials } from '../components/StudentAssignedMaterials';
>>>>>>> divya/main
import type { LearningCatalog, LearningResource } from '../types/learning';

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; detail?: string }>(error)) {
    return error.response?.data?.detail || error.response?.data?.message || 'Could not load learning resources.';
  }
  return error instanceof Error ? error.message : 'Could not load learning resources.';
}

function getResourceIcon(type: LearningResource['resourceType']) {
  if (type === 'VIDEO') return Video;
  return type === 'PDF' || type === 'NOTE' ? FileText : ExternalLink;
}

export const NotesPage: React.FC = () => {
  const [catalog, setCatalog] = useState<LearningCatalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | LearningResource['resourceType']>('ALL');
  const [sort, setSort] = useState<'newest' | 'title'>('newest');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<Set<number>>(new Set());

  const loadCatalog = async () => {
    try {
      const response = await apiClient.get<LearningCatalog>('/learning/catalog');
      setCatalog(response.data);
      setError(null);
    } catch (requestError: unknown) {
      console.error('Failed to load the learning catalog', requestError);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  const allResources = useMemo(
    () => (catalog?.categories ?? []).flatMap((category) =>
      category.topics.flatMap((topic) =>
        topic.resources.map((resource) => ({ ...resource, categoryName: category.name }))
      )
    ),
    [catalog]
  );

  const visibleResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return allResources
      .filter((resource) => activeCategory === 'all' ||
        catalog?.categories.find((category) => category.id === activeCategory)?.name === resource.categoryName)
      .filter((resource) => typeFilter === 'ALL' || resource.resourceType === typeFilter)
      .filter((resource) => !bookmarksOnly || bookmarks.has(resource.id))
      .filter((resource) => !normalizedQuery || [
        resource.title,
        resource.sourceName,
        resource.description,
        resource.topicName,
        resource.categoryName,
      ].some((value) => value?.toLowerCase().includes(normalizedQuery)))
      .sort((a, b) => sort === 'title'
        ? a.title.localeCompare(b.title)
        : (b.createdAt || '').localeCompare(a.createdAt || '') || b.id - a.id);
  }, [activeCategory, allResources, bookmarks, bookmarksOnly, catalog, query, sort, typeFilter]);

  const toggleBookmark = (id: number) => {
    setBookmarks((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const recentResources = [...visibleResources].sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '') || b.id - a.id
  ).slice(0, 3);
<<<<<<< HEAD
  const trendingResource = useMemo(
    () => [...allResources].sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '') || b.id - a.id
    )[0],
    [allResources]
  );
=======
  const trendingResource = allResources[0];
>>>>>>> divya/main

  const subjectCards = [
    { id: 'all' as const, name: 'All Resources', icon: Grid2X2, tone: 'purple' },
    { id: 'dsa' as const, name: 'DSA', icon: Code2, tone: 'purple' },
    { id: 'aptitude' as const, name: 'Aptitude', icon: BriefcaseBusiness, tone: 'green' },
    { id: 'verbal' as const, name: 'Verbal Ability', icon: MessageSquareText, tone: 'orange' },
    { id: 'core' as const, name: 'Core Subjects', icon: Box, tone: 'blue' },
    { id: 'others' as const, name: 'Others', icon: Star, tone: 'violet' },
  ];

  const quickLinks = [
    { name: 'GeeksforGeeks', detail: 'DSA & Aptitude', url: 'https://www.geeksforgeeks.org/', tone: 'green' },
    { name: 'LeetCode', detail: 'Practice Problems', url: 'https://leetcode.com/', tone: 'orange' },
    { name: 'TutorialsPoint', detail: 'Study Materials', url: 'https://www.tutorialspoint.com/', tone: 'blue' },
    { name: 'YouTube', detail: 'Video Lectures', url: 'https://www.youtube.com/', tone: 'red' },
    { name: 'Coursera', detail: 'Courses & Learning', url: 'https://www.coursera.org/', tone: 'blue' },
  ];

  const selectCategoryByCard = (cardId: 'all' | 'dsa' | 'aptitude' | 'verbal' | 'core' | 'others') => {
    if (cardId === 'all') {
      setActiveCategory('all');
      return;
    }
    const category = catalog?.categories.find((item) => item.slug === cardId ||
      item.name.toLowerCase().includes(cardId));
    setActiveCategory(category?.id ?? 'all');
  };

  const getCategoryBySlug = (slug: string) =>
    catalog?.categories.find((category) => category.slug === slug);

  return (
    <div className="study-page">
<<<<<<< HEAD
      <header className="study-page-heading">
        <BookOpen size={30} aria-hidden="true" />
        <div>
          <h1>Study Materials</h1>
          <p>Access structured learning resources, notes, and practice material for your preparation.</p>
        </div>
      </header>
=======
>>>>>>> divya/main
      <section className="study-hero">
        <div className="study-hero-art" aria-hidden="true">
          <div className="study-stack">
            <span className="study-book study-book-one" />
            <span className="study-book study-book-two" />
            <span className="study-cap"><span /></span>
          </div>
        </div>
        <div className="study-hero-copy">
<<<<<<< HEAD
          <h2>Learn · Revise · Practice · Get Placed</h2>
          <p>Curated study materials for DSA, Aptitude, Core Subjects and more.</p>
          <a className="study-hero-browse" href="#published-study-materials">Browse Resources <span aria-hidden="true">→</span></a>
=======
          <h1>Study Materials</h1>
          <p>Access curated notes, tutorials and resources to boost your preparation! <span aria-hidden="true">💜</span></p>
>>>>>>> divya/main
        </div>
        <div className="study-hero-quote" aria-label="Motivational quote">
          <span>Learn Today.</span>
          <strong>Lead Tomorrow</strong>
        </div>
        <Rocket className="study-hero-rocket" size={42} aria-hidden="true" />
      </section>

<<<<<<< HEAD
      <section className="subject-grid" aria-label="Explore subjects">
        {subjectCards.map(({ id, name, icon: Icon, tone }) => (
          <button
            key={name}
            type="button"
            className={`subject-card subject-card-${tone}`}
            onClick={() => selectCategoryByCard(id)}
          >
            <span className="subject-card-icon"><Icon size={23} aria-hidden="true" /></span>
            <span className="subject-card-copy">
              <strong>{name}</strong>
              <small>
                {id === 'dsa' ? 'Data Structures & Algorithms'
                  : id === 'aptitude' ? 'Quantitative & Logical Reasoning'
                  : id === 'verbal' ? 'Grammar & Communication'
                  : id === 'core' ? 'DBMS, OS, CN, etc.'
                  : id === 'others' ? 'General Resources'
                  : 'Browse every resource'}
              </small>
            </span>
            <span className="subject-card-action">Explore <span aria-hidden="true">→</span></span>
          </button>
        ))}
      </section>

=======
>>>>>>> divya/main
      <nav className="study-tabs" aria-label="Study material categories">
        {[
          { id: 'all' as const, label: 'All Resources', icon: Grid2X2 },
          { id: getCategoryBySlug('dsa')?.id ?? -1, label: 'DSA', icon: Code2 },
          { id: getCategoryBySlug('aptitude')?.id ?? -2, label: 'Aptitude', icon: BriefcaseBusiness },
          { id: getCategoryBySlug('verbal')?.id ?? -3, label: 'Verbal Ability', icon: MessageSquareText },
          { id: -4, label: 'Core Subjects', icon: Box },
          { id: -5, label: 'Others', icon: Star },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className="study-tab"
            aria-pressed={id === -4 || id === -5 ? false : activeCategory === (id === 'all' ? 'all' : id)}
            onClick={() => setActiveCategory(id === 'all' ? 'all' : id > 0 ? id : 'all')}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      <section className="study-toolbar" aria-label="Search and sort study materials">
        <label className="study-search">
          <Search size={17} aria-hidden="true" />
          <span className="cp-sr-only">Search resources</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search resources..."
          />
        </label>
        <label className="study-select">
          <span className="cp-sr-only">Subject</span>
          <select
            value={activeCategory}
            onChange={(event) => setActiveCategory(event.target.value === 'all' ? 'all' : Number(event.target.value))}
          >
            <option value="all">All Subjects</option>
            {catalog?.categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
        <label className="study-select">
          <span className="cp-sr-only">Resource type</span>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}>
            <option value="ALL">All Types</option>
            <option value="LINK">Links</option>
            <option value="VIDEO">Videos</option>
            <option value="PDF">PDFs</option>
            <option value="NOTE">Notes</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
        <label className="study-select">
          <span className="cp-sr-only">Sort resources</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="newest">Newest First</option>
            <option value="title">Title A-Z</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
        <button
          type="button"
          className={`study-bookmarks ${bookmarksOnly ? 'is-active' : ''}`}
          aria-pressed={bookmarksOnly}
          onClick={() => setBookmarksOnly((current) => !current)}
        >
          <Bookmark size={17} fill={bookmarksOnly ? 'currentColor' : 'none'} />
          My Bookmarks
        </button>
      </section>

<<<<<<< HEAD
      <div id="published-study-materials">
        <StudentStudyMaterialsSection />
      </div>
=======
      <section className="subject-grid" aria-label="Explore subjects">
        {subjectCards.map(({ id, name, icon: Icon, tone }) => (
          <button
            key={name}
            type="button"
            className={`subject-card subject-card-${tone}`}
            onClick={() => selectCategoryByCard(id)}
          >
            <span className="subject-card-icon"><Icon size={23} aria-hidden="true" /></span>
            <span className="subject-card-copy">
              <strong>{name}</strong>
              <small>
                {id === 'dsa' ? 'Data Structures & Algorithms'
                  : id === 'aptitude' ? 'Quantitative & Logical Reasoning'
                  : id === 'verbal' ? 'Grammar & Communication'
                  : id === 'core' ? 'DBMS, OS, CN, etc.'
                  : id === 'others' ? 'General Resources'
                  : 'Browse every resource'}
              </small>
            </span>
            <span className="subject-card-action">Explore <span aria-hidden="true">→</span></span>
          </button>
        ))}
      </section>

      <StudentAssignedMaterials />
>>>>>>> divya/main

      {loading ? (
        <section className="study-status" role="status">Loading your learning resources…</section>
      ) : error ? (
        <section className="study-status study-status-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => { setLoading(true); void loadCatalog(); }}>Try again</button>
        </section>
      ) : (
        <>
          {visibleResources.length > 0 ? (
            <div className="study-content-grid">
              <section className="study-panel study-recent">
                <div className="study-panel-heading">
                  <h2><Bookmark size={18} aria-hidden="true" /> Your Study Resources</h2>
                  <button type="button" onClick={() => { setActiveCategory('all'); setQuery(''); setBookmarksOnly(false); }}>
                    View All <span aria-hidden="true">→</span>
                  </button>
                </div>
                <div className="recent-list">
                  {recentResources.map((resource) => (
                    <ResourceRow
                      key={resource.id}
                      resource={resource}
                      bookmarked={bookmarks.has(resource.id)}
                      onBookmark={() => toggleBookmark(resource.id)}
                    />
                  ))}
                </div>
              </section>

              <section className="study-panel study-trending">
                <div className="study-panel-heading">
<<<<<<< HEAD
                  <h2><Flame size={18} aria-hidden="true" /> Recently Added</h2>
=======
                  <h2><Flame size={18} aria-hidden="true" /> Trending Resources</h2>
>>>>>>> divya/main
                  <button type="button" onClick={() => setSort('title')}>View All <span aria-hidden="true">→</span></button>
                </div>
                {trendingResource && (
                  <article className="trending-card">
                    <div className="trending-art" aria-hidden="true">
                      <div className="trending-laptop"><Code2 size={40} /></div>
<<<<<<< HEAD
                      <span className="trending-badge"><Star size={12} fill="currentColor" /> Recently Added</span>
=======
                      <span className="trending-badge"><Star size={12} fill="currentColor" /> Most Viewed</span>
>>>>>>> divya/main
                    </div>
                    <div className="trending-copy">
                      <h3>{trendingResource.title}</h3>
                      <p>{trendingResource.description || 'A focused step-by-step guide for placement preparation.'}</p>
                      <div className="trending-meta">
<<<<<<< HEAD
                        <span><GraduationCap size={14} /> {trendingResource.categoryName}</span>
                        {trendingResource.createdAt && (
                          <span>{new Date(trendingResource.createdAt).toLocaleDateString()}</span>
                        )}
=======
                        <span><GraduationCap size={14} /> 12.5K views</span>
                        <span>15 min read</span>
>>>>>>> divya/main
                      </div>
                      <a href={trendingResource.url} target="_blank" rel="noopener noreferrer">
                        Read Now <ExternalLink size={15} />
                      </a>
                    </div>
                  </article>
                )}
              </section>
            </div>
          ) : (
            <section className="study-empty">
              <BookOpen size={28} aria-hidden="true" />
              <h2>{query ? 'No matching resources' : bookmarksOnly ? 'No bookmarked resources' : 'No learning resources available'}</h2>
              <p>{query ? 'Try another search or filter.' : 'New resources will appear here when staff publishes them.'}</p>
            </section>
          )}
        </>
      )}

      <section className="quick-links" aria-labelledby="quick-links-title">
        <h2 id="quick-links-title"><span aria-hidden="true">⚡</span> Quick Links</h2>
        <div className="quick-links-grid">
          {quickLinks.map((link) => (
            <a
              key={link.name}
              className={`quick-link quick-link-${link.tone}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="quick-link-mark">{link.name.slice(0, 1)}</span>
              <span><strong>{link.name}</strong><small>{link.detail}</small></span>
            </a>
          ))}
        </div>
        <div className="quick-links-rocket" aria-hidden="true"><Rocket size={48} /></div>
      </section>

      <style>{`
        .study-page { max-width: 1120px; margin: 0 auto; color: #20233f; }
<<<<<<< HEAD
        .study-page-heading { display:flex; align-items:center; gap:.75rem; margin-bottom:.8rem; color:var(--color-primary-700,#4338CA); }
        .study-page-heading h1 { margin:0; color:#18181B; font-size:clamp(1.5rem,3vw,2rem); line-height:1.2; }
        .study-page-heading p { margin:.2rem 0 0; color:var(--color-neutral-600,#52525B); font-size:.875rem; }
        .study-hero { position: relative; min-height: 164px; overflow: hidden; display: flex; align-items: center; gap: 1rem; padding: 1rem 11rem 1rem 1.25rem; border: 1px solid #5b21b6; border-radius: 18px; background: var(--cp-brand-gradient, linear-gradient(108deg, #342074 0%, #5B21B6 58%, #7C3AED 100%)); box-shadow: 0 8px 20px rgba(76, 67, 155, .16); }
=======
        .study-hero { position: relative; min-height: 116px; overflow: hidden; display: flex; align-items: center; gap: 1rem; padding: 1rem 11rem 1rem 1.25rem; border: 1px solid #edeafa; border-radius: 18px; background: linear-gradient(100deg, #e6e3ff 0%, #edeaff 58%, #ebeaf9 100%); box-shadow: 0 5px 18px rgba(76, 67, 155, .05); }
>>>>>>> divya/main
        .study-hero-art { width: 150px; height: 98px; display: grid; place-items: center; flex-shrink: 0; }
        .study-stack { position: relative; width: 120px; height: 88px; }
        .study-book { position: absolute; left: 18px; width: 86px; height: 16px; border-radius: 4px 4px 8px 8px; transform: skewX(-8deg); }
        .study-book-one { bottom: 8px; background: #5864d8; box-shadow: 0 7px 0 #cfd4ff inset, 0 12px 14px rgba(67,56,202,.16); }
        .study-book-two { bottom: 34px; left: 26px; background: #d9a85a; box-shadow: 0 5px 0 #f0c9e7 inset; }
        .study-cap { position: absolute; left: 24px; top: 4px; width: 82px; height: 38px; background: #34308f; clip-path: polygon(50% 0,100% 25%,50% 55%,0 25%); }
        .study-cap:after { content: ''; position: absolute; width: 58px; height: 32px; left: 12px; top: 18px; background: #5047bb; clip-path: polygon(0 0,100% 0,85% 100%,15% 100%); }
        .study-cap span { position:absolute; width: 2px; height: 46px; right: -4px; top: 15px; background:#ef8b62; transform: rotate(-8deg); }
<<<<<<< HEAD
        .study-hero-copy h2 { margin: 0 0 .25rem; font-size: clamp(1.15rem, 2.5vw, 1.8rem); color: #fff; letter-spacing: -.03em; }
        .study-hero-copy p { margin: 0 0 .75rem; color: rgba(255,255,255,.88); font-weight: 500; font-size: .9rem; }
        .study-hero-browse { min-height:42px; display:inline-flex; align-items:center; gap:.45rem; padding:.55rem .9rem; border-radius:999px; background:#fff; color:#4c1d95; text-decoration:none; font-size:.82rem; font-weight:800; }
        .study-hero-browse:focus-visible { outline:3px solid #f0abfc; outline-offset:3px; }
        .study-hero-quote { position: absolute; right: 5.3rem; top: 24px; width: 135px; color: #fff; font-family: Georgia, serif; font-style: italic; font-size: 1.05rem; line-height: 1.05; transform: rotate(-4deg); }
        .study-hero-quote span, .study-hero-quote strong { display: block; }
        .study-hero-rocket { position: absolute; right: 1.25rem; bottom: 12px; color: #ddd6fe; transform: rotate(-35deg); opacity: .9; }
=======
        .study-hero-copy h1 { margin: 0 0 .2rem; font-size: clamp(1.45rem, 3vw, 2rem); color: #292180; letter-spacing: -.03em; }
        .study-hero-copy p { margin: 0; color: #5149aa; font-weight: 600; font-size: .9rem; }
        .study-hero-quote { position: absolute; right: 5.3rem; top: 24px; width: 135px; color: #3c358d; font-family: Georgia, serif; font-style: italic; font-size: 1.05rem; line-height: 1.05; transform: rotate(-4deg); }
        .study-hero-quote span, .study-hero-quote strong { display: block; }
        .study-hero-rocket { position: absolute; right: 1.25rem; bottom: 12px; color: #8a82d8; transform: rotate(-35deg); opacity: .8; }
>>>>>>> divya/main
        .study-tabs { display: flex; gap: .55rem; align-items: center; margin: 1rem 0 .75rem; overflow-x: auto; scrollbar-width: none; }
        .study-tab { min-height: 42px; flex: 0 0 auto; display: inline-flex; align-items: center; gap: .45rem; padding: .55rem .85rem; border: 1px solid #ececf3; border-radius: 11px; background: #fff; color: #373a78; font: inherit; font-size: .82rem; font-weight: 700; cursor: pointer; box-shadow: 0 2px 8px rgba(31,35,64,.03); }
        .study-tab[aria-pressed="true"] { border-color: transparent; color: #fff; background: #4c45d8; box-shadow: 0 7px 16px rgba(76,69,216,.24); }
        .study-toolbar { display: grid; grid-template-columns: minmax(220px, 1fr) 140px 130px 130px 150px; gap: .65rem; margin-bottom: .9rem; }
        .study-search, .study-select { min-height: 44px; display: flex; align-items: center; position: relative; border: 1px solid #e8e9f1; border-radius: 10px; background: #fff; color: #6472a0; }
        .study-search { gap: .45rem; padding: 0 .75rem; }
        .study-search input { width: 100%; border: 0; outline: 0; background: transparent; color: #252b50; font: inherit; }
        .study-select select { width: 100%; height: 42px; appearance: none; border: 0; outline: 0; background: transparent; color: #45458e; padding: 0 2rem 0 .75rem; font: inherit; font-size: .78rem; font-weight: 700; cursor: pointer; }
        .study-select svg { position: absolute; right: .7rem; pointer-events: none; }
        .study-bookmarks { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: .45rem; border: 0; border-radius: 10px; background: #5147cc; color: #fff; font: inherit; font-size: .78rem; font-weight: 700; cursor: pointer; }
        .study-bookmarks.is-active { background: #312e81; box-shadow: inset 0 0 0 2px #a7a0ff; }
        .subject-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: .65rem; margin-bottom: 1.15rem; }
        .subject-card { min-height: 118px; display: grid; grid-template-columns: 42px 1fr; grid-template-rows: 1fr auto; gap: .55rem; text-align: left; padding: .8rem; border: 1px solid #ededf3; border-radius: 12px; background: #fff; color: #30336f; font: inherit; cursor: pointer; box-shadow: 0 3px 12px rgba(42,43,92,.04); }
        .subject-card:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(42,43,92,.09); }
        .subject-card-icon { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 9px; background: #efedff; color: #554bd1; }
        .subject-card-green .subject-card-icon { background: #dff8ee; color: #1aa26c; }
        .subject-card-orange .subject-card-icon { background: #fff0df; color: #dd7d45; }
        .subject-card-blue .subject-card-icon { background: #e4efff; color: #3977cc; }
        .subject-card-violet .subject-card-icon { background: #f1eaff; color: #7451c9; }
        .subject-card-copy { min-width: 0; padding-top: .15rem; }
        .subject-card-copy strong, .subject-card-copy small { display: block; }
        .subject-card-copy strong { font-size: .85rem; line-height: 1.15; }
        .subject-card-copy small { margin-top: .3rem; color: #767c96; font-size: .69rem; line-height: 1.25; }
        .subject-card-action { grid-column: 1 / -1; justify-self: center; color: #4f46c8; font-size: .72rem; font-weight: 800; }
        .study-content-grid { display: grid; grid-template-columns: 48% 52%; gap: .75rem; }
        .study-panel { min-width: 0; border: 1px solid #e9eaf2; border-radius: 13px; background: #fff; box-shadow: 0 4px 14px rgba(41,44,91,.035); }
        .study-panel-heading { height: 52px; display: flex; align-items: center; justify-content: space-between; padding: 0 .9rem; }
        .study-panel-heading h2 { display: flex; align-items: center; gap: .45rem; margin: 0; color: #30306e; font-size: .91rem; }
        .study-panel-heading h2 svg { color: #4d45d0; }
        .study-panel-heading button { border: 0; background: transparent; color: #5147cb; font: inherit; font-size: .72rem; font-weight: 800; cursor: pointer; }
        .recent-list { padding: 0 .7rem .65rem; display: grid; gap: .42rem; }
        .recent-row { min-height: 54px; display: grid; grid-template-columns: 62px minmax(0,1fr) 96px 28px; align-items: center; gap: .5rem; border-bottom: 1px solid #f0f1f6; }
        .recent-row:last-child { border-bottom: 0; }
        .resource-category { justify-self: start; border-radius: 999px; background: #eeeefe; color: #4f4bc1; padding: .32rem .55rem; font-size: .65rem; font-weight: 800; }
        .resource-category.apitude { background: #e7f7ef; color: #1e9266; }
        .resource-category.verbal { background: #fff0e6; color: #c96b3e; }
        .recent-resource-copy { min-width: 0; }
        .recent-resource-copy strong { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:.72rem; }
        .recent-resource-copy small { display:flex; align-items:center; gap:.25rem; color:#8a8fa3; font-size:.62rem; }
        .recent-row-actions { display:flex; align-items:center; justify-content:flex-end; gap:.25rem; }
        .recent-row-actions a { min-height:36px; display:inline-flex; align-items:center; padding:.35rem .55rem; border-radius:8px; background:#5147d1; color:#fff; text-decoration:none; font-size:.68rem; font-weight:800; }
        .bookmark-icon, .more-icon { width:32px; height:36px; display:grid; place-items:center; border:0; border-radius:8px; background:transparent; color:#777c97; cursor:pointer; }
        .bookmark-icon.is-active { color:#5147d1; }
        .trending-card { min-height: 198px; display:grid; grid-template-columns: 42% 58%; align-items:center; gap:.4rem; margin:0 .7rem .7rem; overflow:hidden; border-radius:10px; background:linear-gradient(100deg,#f7f6ff,#fff); }
        .trending-art { position:relative; min-height:190px; display:grid; place-items:center; }
        .trending-laptop { width:104px; height:74px; display:grid; place-items:center; border:8px solid #4a3ca8; border-radius:8px; background:#ddd9ff; color:#fff; box-shadow:0 12px 18px rgba(74,60,168,.22); transform:rotate(-4deg); }
        .trending-badge { position:absolute; left:.55rem; top:.45rem; display:inline-flex; align-items:center; gap:.25rem; border-radius:999px; background:#fff3ca; color:#c19025; padding:.28rem .45rem; font-size:.62rem; font-weight:800; }
        .trending-copy { padding:.6rem .7rem .6rem .2rem; }
        .trending-copy h3 { margin:0 0 .35rem; color:#302f73; font-size:.82rem; line-height:1.25; }
        .trending-copy p { margin:0 0 .5rem; color:#62678a; font-size:.72rem; line-height:1.4; }
        .trending-meta { display:flex; gap:.65rem; color:#777d96; font-size:.62rem; margin-bottom:.55rem; }
        .trending-meta span { display:inline-flex; align-items:center; gap:.2rem; }
        .trending-copy a { min-height:36px; display:inline-flex; align-items:center; gap:.35rem; float:right; padding:.4rem .7rem; border-radius:9px; background:#5147d1; color:#fff; text-decoration:none; font-size:.72rem; font-weight:800; }
        .study-status, .study-empty { min-height:150px; display:grid; place-items:center; align-content:center; border:1px solid #e9eaf2; border-radius:13px; background:#fff; color:#71778f; }
        .study-status-error p { color:#b42318; }
        .study-status-error button { min-height:44px; border:0; border-radius:9px; background:#5147d1; color:#fff; padding:.5rem .8rem; }
        .study-empty h2 { margin:.55rem 0 .25rem; color:#30336f; font-size:1rem; }
        .study-empty p { margin:0; font-size:.82rem; }
        .quick-links { position:relative; min-height:98px; display:grid; grid-template-columns:110px 1fr 110px; align-items:center; gap:.6rem; margin-top:.9rem; padding:.7rem .8rem; border:1px solid #e9eaf2; border-radius:13px; background:#fff; overflow:hidden; }
        .quick-links h2 { margin:0; color:#30336f; font-size:.85rem; }
        .quick-links-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:.45rem; }
        .quick-link { min-height:52px; display:flex; align-items:center; gap:.45rem; padding:.45rem; border:1px solid #f0f1f5; border-radius:9px; color:#30336f; text-decoration:none; background:#fff; }
        .quick-link:hover { border-color:#dcdafa; box-shadow:0 5px 12px rgba(44,43,113,.08); }
        .quick-link-mark { width:34px; height:34px; display:grid; place-items:center; border-radius:50%; background:#dff7ea; color:#159263; font-weight:900; flex-shrink:0; }
        .quick-link-orange .quick-link-mark { background:#fff0df; color:#ce7638; }
        .quick-link-blue .quick-link-mark { background:#e2efff; color:#3e72ba; }
        .quick-link-red .quick-link-mark { background:#fee8e8; color:#cf3d3d; }
        .quick-link strong, .quick-link small { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .quick-link strong { font-size:.68rem; }
        .quick-link small { margin-top:.12rem; color:#777d98; font-size:.58rem; }
        .quick-links-rocket { justify-self:end; color:#5147c8; transform:rotate(-35deg); }
        .cp-sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
        @media (max-width: 1000px) {
          .study-toolbar { grid-template-columns:minmax(220px,1fr) repeat(3,130px); }
          .study-bookmarks { grid-column:4; }
          .subject-grid { grid-template-columns:repeat(3,1fr); }
          .study-content-grid { grid-template-columns:1fr; }
          .quick-links { grid-template-columns:100px 1fr; }
          .quick-links-rocket { display:none; }
          .quick-links-grid { grid-template-columns:repeat(3,1fr); }
        }
        @media (max-width: 640px) {
<<<<<<< HEAD
          .study-page-heading { align-items:flex-start; }
          .study-page-heading svg { flex-shrink:0; }
          .study-hero { min-height:150px; padding:.75rem 3.5rem .75rem .5rem; }
          .study-hero-art { width:82px; }
          .study-stack { transform:scale(.68); transform-origin:left center; }
          .study-hero-copy h2 { font-size:1.1rem; }
          .study-hero-copy p { max-width:220px; font-size:.75rem; }
          .study-hero-browse { min-height:40px; }
=======
          .study-hero { min-height:118px; padding:.75rem 3.5rem .75rem .5rem; }
          .study-hero-art { width:82px; }
          .study-stack { transform:scale(.68); transform-origin:left center; }
          .study-hero-copy p { max-width:190px; font-size:.75rem; }
>>>>>>> divya/main
          .study-hero-quote { display:none; }
          .study-hero-rocket { right:.5rem; bottom:.7rem; width:32px; }
          .study-toolbar { grid-template-columns:1fr 1fr; }
          .study-search { grid-column:1/-1; }
          .study-bookmarks { grid-column:1/-1; }
          .subject-grid { display:flex; overflow-x:auto; padding-bottom:.25rem; }
          .subject-card { min-width:170px; }
          .recent-row { grid-template-columns:58px minmax(0,1fr) 78px 32px; }
          .trending-card { grid-template-columns:38% 62%; }
          .trending-laptop { width:82px; height:62px; }
          .quick-links { grid-template-columns:1fr; }
          .quick-links h2 { margin-bottom:.2rem; }
          .quick-links-grid { display:flex; overflow-x:auto; }
          .quick-link { min-width:150px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .subject-card { transition:none; }
        }
      `}</style>
    </div>
  );
};

interface ResourceRowProps {
  resource: LearningResource & { categoryName: string };
  bookmarked: boolean;
  onBookmark: () => void;
}

const ResourceRow: React.FC<ResourceRowProps> = ({ resource, bookmarked, onBookmark }) => {
  const Icon = getResourceIcon(resource.resourceType);
  const categoryClass = resource.categoryName.toLowerCase().includes('aptitude') ? 'apitude'
    : resource.categoryName.toLowerCase().includes('verbal') ? 'verbal' : '';
  return (
    <article className="recent-row">
      <span className={`resource-category ${categoryClass}`}>
        {resource.categoryName.includes('&') ? 'DSA' : resource.categoryName.split(' ')[0]}
      </span>
      <div className="recent-resource-copy">
        <strong title={resource.title}>{resource.title}</strong>
        <small><Icon size={11} /> {resource.sourceName} · {resource.resourceType}</small>
      </div>
      <div className="recent-row-actions">
        <a href={resource.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${resource.title}`}>
          Download
        </a>
      </div>
      <button type="button" className={`bookmark-icon ${bookmarked ? 'is-active' : ''}`} onClick={onBookmark} aria-label={bookmarked ? 'Remove bookmark' : 'Add bookmark'}>
        {bookmarked ? <Bookmark size={16} fill="currentColor" /> : <MoreVertical size={16} />}
      </button>
    </article>
  );
};
