import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  Check,
  ExternalLink,
  GitCompare,
  History,
  Layers,
  Menu,
  Paperclip,
  Plus,
  Send,
  Settings,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ProductVisual } from '../../components/common/ProductVisual';
import { useApp } from '../../context/AppContext';
import { ASSISTANT_PROMPTS, CATEGORIES } from '../../data/products';
import { api } from '../../services/api';
import type { ChatMessage, RecommendedProductItem } from '../../types';
import { formatInr } from '../../utils/catalogEngine';

const LOADING_PHASES = [
  'Understanding your preferences',
  'Searching available products',
  'Evaluating product specifications',
  'Preparing recommendations',
];

export function AssistantPage() {
  const {
    authLoading,
    recentSearches,
    savedProductIds,
    compareProductIds,
    toggleSaveProduct,
    toggleCompareProduct,
    recordSearch,
    showToast,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [attachedContext, setAttachedContext] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPhaseIndex, setLoadingPhaseIndex] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastInitialQueryRef = useRef<string | null>(null);

  useEffect(() => {
    if (!loading) return;
    setLoadingPhaseIndex(0);
    const id = setInterval(() => {
      setLoadingPhaseIndex((prev) => (prev + 1) % LOADING_PHASES.length);
    }, 1100);
    return () => clearInterval(id);
  }, [loading]);

  useEffect(() => {
    if ((messages.length > 0 || loading) && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, loading]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim();
      if (!clean || loading) return;

      const composedPrompt = attachedContext
        ? `${clean} (Focus priority: ${attachedContext})`
        : clean;

      const userMsg: ChatMessage = {
        id: `usr_${Date.now()}`,
        role: 'user',
        text: composedPrompt,
        timestamp: new Date().toISOString(),
      };

      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setAttachedContext(null);
      setLoading(true);
      recordSearch(clean);

      try {
        const res = await api.askAssistant(composedPrompt, historyPayload, sessionId);
        setSessionId(res.sessionId);

        const aiMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          role: 'assistant',
          text: res.message,
          timestamp: new Date().toISOString(),
          requirements: res.requirements,
          recommendations: res.recommendations,
          followUpSuggestions: res.followUpSuggestions,
        };
        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        const errorText = (err as Error).message || 'Could not reach the AI assistant.';
        const errMsg: ChatMessage = {
          id: `err_${Date.now()}`,
          role: 'assistant',
          text: errorText,
          timestamp: new Date().toISOString(),
          error: errorText,
        };
        setMessages((prev) => [...prev, errMsg]);
      } finally {
        setLoading(false);
      }
    },
    [attachedContext, loading, messages, recordSearch, sessionId]
  );

  useEffect(() => {
    if (authLoading) return;
    const q = searchParams.get('q');
    if (q && q.trim() && lastInitialQueryRef.current !== q) {
      lastInitialQueryRef.current = q;
      setSearchParams({}, { replace: true });
      sendMessage(q);
    }
  }, [authLoading, searchParams, sendMessage, setSearchParams]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleFollowUp = async (
    suggestion: string,
    recommendations?: RecommendedProductItem[]
  ) => {
    if (suggestion.toLowerCase().includes('compare') && recommendations && recommendations.length >= 2) {
      for (const rec of recommendations.slice(0, 3)) {
        if (!compareProductIds.includes(rec.product.id) && compareProductIds.length < 4) {
          await toggleCompareProduct(rec.product.id);
        }
      }
      navigate('/compare');
      return;
    }
    sendMessage(suggestion);
  };

  const startNewSearch = () => {
    setMessages([]);
    setSessionId(undefined);
    setInput('');
    setSidebarOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 space-y-6">
      <div className="space-y-6">
        <button
          type="button"
          onClick={startNewSearch}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E85D36] hover:bg-[#d4502b] text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Search</span>
        </button>

        <div className="space-y-1">
          <p className="px-2 text-xs font-semibold uppercase tracking-wider text-[#817970] mb-2">
            Workspace
          </p>
          <Link
            to="/dashboard"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[#302B28] hover:bg-[#F0EDE6] transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <Bookmark className="w-4 h-4 text-[#817970]" />
              Saved Products
            </span>
            <span className="font-mono text-xs text-[#817970] tabular-nums">
              {savedProductIds.length}
            </span>
          </Link>
          <Link
            to="/compare"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[#302B28] hover:bg-[#F0EDE6] transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <GitCompare className="w-4 h-4 text-[#817970]" />
              Compare Products
            </span>
            <span className="font-mono text-xs text-[#817970] tabular-nums">
              {compareProductIds.length}
            </span>
          </Link>
          <Link
            to="/explore"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[#302B28] hover:bg-[#F0EDE6] transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-[#817970]" />
              All Categories
            </span>
            <span className="font-mono text-xs text-[#817970] tabular-nums">
              {CATEGORIES.length}
            </span>
          </Link>
        </div>

        <div>
          <p className="px-2 text-xs font-semibold uppercase tracking-wider text-[#817970] mb-2 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            <span>Recent Searches</span>
          </p>
          <div className="space-y-1">
            {recentSearches.slice(0, 5).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  sendMessage(q);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-[#302B28] hover:bg-[#F0EDE6] truncate transition-colors cursor-pointer"
                title={q}
              >
                {q}
              </button>
            ))}
            {recentSearches.length === 0 && (
              <p className="px-3 py-1 text-xs text-[#817970]">No searches yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E8E5DE]">
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#817970] hover:text-[#302B28] hover:bg-[#F0EDE6] transition-colors"
        >
          <Settings className="w-4 h-4" />
          <span>Shopping Preferences</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6">
      <div className="bg-white border border-[#E8E5DE] rounded-2xl overflow-hidden h-[calc(100vh-7.5rem)] min-h-[560px] flex flex-col lg:flex-row shadow-[0_8px_32px_rgba(48,43,40,0.04)]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 bg-[#F7F5F0]/70 border-r border-[#E8E5DE]">
          {SidebarContent}
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-[#302B28]/40"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.22 }}
                className="relative z-10 w-72 bg-[#F7F5F0] h-full border-r border-[#E8E5DE]"
              >
                <div className="flex items-center justify-between px-4 pt-4">
                  <span className="font-display text-sm font-semibold text-[#302B28]">
                    Assistant Menu
                  </span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close sidebar"
                    className="p-1.5 rounded-lg hover:bg-[#E8E5DE]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {SidebarContent}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Conversational Shopping Surface */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar inside Assistant */}
          <div className="px-5 py-3.5 border-b border-[#E8E5DE] flex items-center justify-between gap-3 bg-[#F7F5F0]/40">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open assistant sidebar"
                className="lg:hidden p-2 rounded-lg border border-[#E8E5DE] bg-white text-[#302B28]"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div>
                <h1 className="font-display text-base font-semibold text-[#302B28]">
                  Findora Shopping Assistant
                </h1>
                <p className="text-xs text-[#817970]">
                  Grounded in verified catalog specs &amp; review sentiment
                </p>
              </div>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={startNewSearch}
                className="text-xs font-medium text-[#817970] hover:text-[#302B28] px-3 py-1.5 rounded-lg border border-[#E8E5DE] bg-white cursor-pointer"
              >
                Clear chat
              </button>
            )}
          </div>

          {/* Conversation Scroll Area */}
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-5 md:px-8 py-6 space-y-8">
            {messages.length === 0 && !loading && (
              <div className="max-w-2xl mx-auto py-8 md:py-14 space-y-8">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#E85D36]">
                    <Sparkles className="w-4 h-4" />
                    <span>Personal Research Assistant</span>
                  </div>
                  <h2 className="font-display text-3xl md:text-4xl font-bold text-[#302B28] tracking-tight">
                    Let&apos;s find something perfect for you.
                  </h2>
                  <p className="text-base text-[#817970] leading-relaxed">
                    Describe what you&apos;re shopping for. I&apos;ll take care of the research,
                    filter by your budget, and highlight the real trade-offs.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ASSISTANT_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="group text-left p-4 rounded-xl border border-[#E8E5DE] bg-[#F7F5F0]/65 hover:bg-[#F3D8CB]/45 hover:border-[#E85D36]/35 transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#302B28]">{prompt}</span>
                        <ArrowRight className="w-4 h-4 text-[#817970] group-hover:text-[#E85D36] shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg.id} className="max-w-4xl mx-auto space-y-4">
                {msg.role === 'user' ? (
                  <div className="flex justify-end">
                    <div className="bg-[#302B28] text-white px-5 py-3 rounded-2xl rounded-tr-sm max-w-xl text-sm md:text-base leading-relaxed">
                      {msg.text}
                    </div>
                  </div>
                ) : msg.error ? (
                  <div className="p-5 rounded-2xl bg-[#F3D8CB]/40 border border-[#E85D36]/30 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-[#E85D36] shrink-0 mt-0.5" />
                    <div className="space-y-2 text-sm text-[#302B28]">
                      <p className="font-semibold">Assistant unavailable</p>
                      <p className="text-[#817970]">{msg.error}</p>
                      <Link
                        to="/explore"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E85D36] hover:underline"
                      >
                        Browse catalog filters directly <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* AI Conversational Summary */}
                    <div className="p-5 rounded-2xl bg-[#F3D8CB]/35 border border-[#E8E5DE] space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#817970]">
                        <span className="inline-flex items-center gap-1.5 text-[#E85D36] font-semibold">
                          <Sparkles className="w-3.5 h-3.5" /> Findora AI Analysis
                        </span>
                        {msg.requirements?.maxPriceInr && (
                          <span className="font-mono tabular-nums">
                            Budget cap: {formatInr(msg.requirements.maxPriceInr)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm md:text-base text-[#302B28] leading-relaxed">
                        {msg.text}
                      </p>
                    </div>

                    {/* Product Recommendation Cards */}
                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {msg.recommendations.map(({ product, matchScore, reason }) => {
                          const isSaved = savedProductIds.includes(product.id);
                          const isCompared = compareProductIds.includes(product.id);
                          return (
                            <motion.div
                              key={product.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="bg-white border border-[#E8E5DE] rounded-xl overflow-hidden flex flex-col justify-between shadow-[0_4px_16px_rgba(48,43,40,0.03)]"
                            >
                              <div>
                                <div className="grid grid-cols-12 gap-4 p-4">
                                  <Link
                                    to={`/product/${product.id}`}
                                    className="col-span-4 aspect-[4/3] rounded-lg overflow-hidden bg-[#F0EDE6] border border-[#E8E5DE]"
                                  >
                                    <ProductVisual
                                      image={product.image}
                                      alt={product.name}
                                      variant={product.visualVariant}
                                    />
                                  </Link>

                                  <div className="col-span-8 flex flex-col justify-between min-w-0">
                                    <div>
                                      <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="text-[#817970] font-medium truncate">
                                          {product.brand} · {product.category}
                                        </span>
                                        <span className="font-mono font-semibold text-[#E85D36] tabular-nums shrink-0">
                                          {matchScore}% match
                                        </span>
                                      </div>
                                      <Link
                                        to={`/product/${product.id}`}
                                        className="mt-1 block font-display text-base font-semibold text-[#302B28] hover:text-[#E85D36] truncate"
                                      >
                                        {product.name}
                                      </Link>
                                      <p className="mt-0.5 text-xs text-[#817970] truncate">
                                        {product.shortSpec}
                                      </p>
                                    </div>

                                    <div className="mt-2 flex items-center justify-between gap-2">
                                      <span className="font-mono text-sm font-bold text-[#302B28] tabular-nums">
                                        {formatInr(product.priceInr)}
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#302B28] tabular-nums">
                                        <Star className="w-3.5 h-3.5 fill-[#D99A36] text-[#D99A36]" />
                                        {product.rating.toFixed(1)}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="px-4 pb-3">
                                  <p className="text-xs text-[#302B28]/85 bg-[#F7F5F0] rounded-lg p-3 leading-relaxed">
                                    <span className="font-semibold text-[#302B28]">Why it fits: </span>
                                    {reason}
                                  </p>
                                </div>
                              </div>

                              <div className="px-4 py-3 border-t border-[#E8E5DE] flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleCompareProduct(product.id)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                                    isCompared
                                      ? 'bg-[#F3D8CB]/65 border-[#E85D36]/40 text-[#302B28]'
                                      : 'bg-white border-[#E8E5DE] text-[#302B28] hover:bg-[#F7F5F0]'
                                  }`}
                                >
                                  {isCompared ? (
                                    <Check className="w-3.5 h-3.5 text-[#E85D36]" />
                                  ) : (
                                    <GitCompare className="w-3.5 h-3.5" />
                                  )}
                                  <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => toggleSaveProduct(product.id)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                                    isSaved
                                      ? 'bg-[#302B28] border-[#302B28] text-white'
                                      : 'bg-white border-[#E8E5DE] text-[#302B28] hover:bg-[#F7F5F0]'
                                  }`}
                                >
                                  <Bookmark className="w-3.5 h-3.5" />
                                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                                </button>

                                <Link
                                  to={`/product/${product.id}`}
                                  className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#302B28] text-white text-xs font-medium hover:bg-[#47403c] transition-colors"
                                >
                                  <span>Details</span>
                                </Link>

                                <a
                                  href={product.externalUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`Visit ${product.retailerName}`}
                                  className="p-1.5 rounded-lg border border-[#E8E5DE] text-[#817970] hover:text-[#302B28]"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}

                    {/* Follow-up Suggestions */}
                    {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs text-[#817970]">Follow-up:</span>
                        {msg.followUpSuggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleFollowUp(s, msg.recommendations)}
                            className="px-3 py-1.5 rounded-lg border border-[#E8E5DE] bg-[#F7F5F0] hover:bg-[#F3D8CB]/60 text-xs font-medium text-[#302B28] transition-colors cursor-pointer"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Realistic AI Processing Loading State */}
            {loading && (
              <div className="max-w-4xl mx-auto">
                <div className="p-5 rounded-2xl bg-[#F7F5F0] border border-[#E8E5DE] flex items-center gap-4">
                  <div className="w-9 h-9 rounded-xl bg-[#E85D36] text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#302B28]">
                      {LOADING_PHASES[loadingPhaseIndex]}...
                    </p>
                    <p className="text-xs text-[#817970]">
                      Querying verified catalog specs and matching against your budget
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Conversation Input Bar */}
          <div className="p-4 md:p-5 border-t border-[#E8E5DE] bg-[#F7F5F0]/50">
            <div className="max-w-4xl mx-auto space-y-2.5">
              {attachedContext && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#F3D8CB]/65 text-xs font-medium text-[#302B28]">
                  <span>Focus: {attachedContext}</span>
                  <button
                    type="button"
                    onClick={() => setAttachedContext(null)}
                    aria-label="Remove focus priority"
                    className="cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <form
                onSubmit={handleFormSubmit}
                className="flex items-center gap-2 bg-white border border-[#E8E5DE] focus-within:border-[#E85D36] rounded-xl p-2 shadow-sm transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    const next =
                      attachedContext === 'Battery & Portability'
                        ? 'Camera & Display Quality'
                        : 'Battery & Portability';
                    setAttachedContext(next);
                    showToast(`Added priority filter: ${next}`);
                  }}
                  aria-label="Attach priority preference"
                  title="Attach a shopping priority"
                  className="p-2 rounded-lg text-[#817970] hover:text-[#302B28] hover:bg-[#F7F5F0] cursor-pointer shrink-0"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe your budget, use case, or preferred features..."
                  aria-label="Ask Findora AI"
                  className="flex-1 bg-transparent text-sm text-[#302B28] placeholder:text-[#817970] focus:outline-none min-w-0"
                />

                {input.trim() && (
                  <button
                    type="button"
                    onClick={() => setInput('')}
                    aria-label="Clear input"
                    className="p-1.5 rounded-lg text-[#817970] hover:text-[#302B28] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E85D36] hover:bg-[#d4502b] text-white text-sm font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
