import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileVideo,
  Heart,
  Image as ImageIcon,
  Link2,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Send,
  X,
} from 'lucide-react';

import { getStoredUserName } from '../../lib/userProfile';

/* ── Types ─────────────────────────────────────────────────────────── */

type SocialUser = {
  id: number;
  name: string;
  role?: string;
  avatar: string;
};

type SocialComment = {
  id: number;
  user: SocialUser;
  text: string;
  date: Date;
};

type SocialPost = {
  id: number;
  user: SocialUser;
  date: Date;
  content: string;
  image?: string;
  imageLink?: string;
  video?: string;
  fileName?: string;
  likes: number;
  liked: boolean;
  comments: SocialComment[];
};

type DateRange = { from: Date | null; to: Date | null };

/* ── Constants ─────────────────────────────────────────────────────── */

const SHELL = 'max-w-[1920px] w-full mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16';

const FEEDS = [
  { id: 'geral', label: 'Geral' },
  { id: 'rh', label: 'Recursos Humanos' },
  { id: 'tecnologia', label: 'Tecnologia' },
  { id: 'lideranca', label: 'Liderança' },
  { id: 'comercial', label: 'Comercial' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'inovacao', label: 'Inovação' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'financeiro', label: 'Financeiro' },
  { id: 'operacoes', label: 'Operações' },
  { id: 'qualidade', label: 'Qualidade' },
  { id: 'atendimento', label: 'Atendimento' },
  { id: 'dados', label: 'Dados e Analytics' },
  { id: 'juridico', label: 'Jurídico e Compliance' },
  { id: 'seguranca', label: 'Segurança' },
  { id: 'cultura', label: 'Cultura e Pessoas' },
  { id: 'produtos', label: 'Produtos' },
  { id: 'onboarding', label: 'Onboarding' },
  { id: 'bemestar', label: 'Saúde e Bem-estar' },
  { id: 'eventos', label: 'Eventos' },
] as const;

const BANNER_SLIDES = [
  { text: 'Bem-vindo à sua plataforma de aprendizagem', sub: 'Cresça junto com sua equipe todos os dias' },
  { text: 'Compartilhe conquistas e ideias', sub: 'Celebre cada avanço com quem importa' },
  { text: 'Desenvolva novas habilidades', sub: 'Seu próximo nível começa aqui' },
  { text: 'Conecte-se com sua organização', sub: 'Troca de conhecimento que transforma' },
] as const;

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const MONTHS_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const storedName = getStoredUserName();
const CURRENT_USER: SocialUser = {
  id: 0,
  name: storedName,
  avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(storedName)}&background=FF7A1A&color=fff`,
};

const USERS: SocialUser[] = [
  { id: 1, name: 'Lia do RH', role: 'Recursos Humanos', avatar: 'https://ui-avatars.com/api/?name=Lia+RH&background=F3E8FF&color=9333EA' },
  { id: 2, name: 'Patrick', role: 'Engenharia de Software', avatar: 'https://ui-avatars.com/api/?name=Patrick&background=DBEAFE&color=2563EB' },
  { id: 3, name: 'Carla', role: 'Marketing', avatar: 'https://ui-avatars.com/api/?name=Carla&background=FCE7F3&color=DB2777' },
  { id: 4, name: 'Serginho', role: 'Vendas', avatar: 'https://ui-avatars.com/api/?name=Serginho&background=FEF3C7&color=D97706' },
];

/* ── Helpers ───────────────────────────────────────────────────────── */

const startOfToday = () => {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
};

const daysAgo = (n: number) => {
  const d = startOfToday();
  d.setDate(d.getDate() - n);
  return d;
};

const formatDate = (d: Date) =>
  `${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}`;

const formatDateShort = (d: Date) => {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const normalizeUrl = (raw: string) =>
  /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

/** Formato de postagem: 4:5 (retrato suave — nem paisagem nem quadrado “duro”) */
const POST_IMAGE_W = 1080;
const POST_IMAGE_H = 1350;

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

/** Recorta e redimensiona a imagem para o formato de postagem 1080×1350 */
const processPostImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = POST_IMAGE_W;
        canvas.height = POST_IMAGE_H;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const targetRatio = POST_IMAGE_W / POST_IMAGE_H;
        const srcRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, POST_IMAGE_W, POST_IMAGE_H);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

function ImageLightbox({
  src,
  link,
  onClose,
}: {
  src: string;
  link?: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Imagem em tela cheia"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
        title="Fechar"
        aria-label="Fechar"
      >
        <X className="h-6 w-6" />
      </button>

      <motion.img
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.2 }}
        src={src}
        alt=""
        className="max-h-[min(90dvh,900px)] max-w-[min(100%,720px)] rounded-lg object-contain shadow-2xl"
        style={{ aspectRatio: `${POST_IMAGE_W} / ${POST_IMAGE_H}` }}
        onClick={e => e.stopPropagation()}
      />

      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
        >
          <Link2 className="h-4 w-4" />
          Abrir link
        </a>
      )}

      <p className="mt-3 text-xs text-white/40">Clique fora ou pressione Esc para fechar</p>
    </motion.div>
  );
}

const PostImage = ({
  src,
  alt = '',
  href,
  className = '',
  size = 'feed',
}: {
  src: string;
  alt?: string;
  href?: string;
  className?: string;
  /** feed = card do post | preview = rascunho | thumb = modal de link */
  size?: 'feed' | 'preview' | 'thumb';
}) => {
  const [fullscreen, setFullscreen] = useState(false);
  const canExpand = size === 'feed';

  const sizeCls =
    size === 'thumb'
      ? 'w-full'
      : size === 'preview'
        ? 'w-full max-w-[320px] sm:max-w-[360px]'
        : 'w-full max-w-[420px] sm:max-w-[480px]';

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (canExpand) setFullscreen(true);
        }}
        className={`relative mx-auto block overflow-hidden rounded-xl border border-gray-100 bg-gray-100 ${sizeCls} ${className} ${
          canExpand ? 'cursor-zoom-in transition hover:opacity-95' : 'cursor-default'
        }`}
        style={{ aspectRatio: `${POST_IMAGE_W} / ${POST_IMAGE_H}` }}
        title={canExpand ? 'Ver em tela cheia' : undefined}
      >
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover pointer-events-none" />
      </button>

      <AnimatePresence>
        {fullscreen && (
          <ImageLightbox src={src} link={href} onClose={() => setFullscreen(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

const matchesDateRange = (date: Date, range: DateRange) => {
  if (!range.from && !range.to) return true;
  const day = startOfDay(date).getTime();
  if (range.from && day < startOfDay(range.from).getTime()) return false;
  if (range.to && day > startOfDay(range.to).getTime()) return false;
  return true;
};

const INITIAL_POSTS: SocialPost[] = [
  {
    id: 1,
    user: USERS[0],
    date: startOfToday(),
    content: 'Não esqueça de preencher nossa pesquisa do GPTW! Sua opinião é fundamental para construirmos um ambiente cada vez melhor.',
    image: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=1080&h=1350',
    imageLink: 'https://www.greatplacetowork.com.br/',
    likes: 45,
    liked: false,
    comments: [
      { id: 101, user: USERS[2], text: 'Já respondi a minha! 🚀', date: new Date() },
    ],
  },
  {
    id: 2,
    user: USERS[1],
    date: daysAgo(2),
    content: 'Acabamos de liberar a nova versão do aplicativo com foco em acessibilidade e melhorias no leitor de tela! 🎉 Confiram lá.',
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&q=80&w=1080&h=1350',
    imageLink: 'https://lector.com.br',
    likes: 128,
    liked: false,
    comments: [
      { id: 102, user: USERS[0], text: 'Ficou incrível, time! O pessoal aqui do RH amou a novidade.', date: daysAgo(1) },
      { id: 103, user: USERS[3], text: 'Isso aí, baita entrega.', date: daysAgo(1) },
    ],
  },
  {
    id: 3,
    user: USERS[2],
    date: daysAgo(12),
    content: 'A campanha de Marketing de Q3 foi um absoluto sucesso! Muito obrigada a todos os times envolvidos, principalmente ao pessoal de Dados por fornecer os insumos.',
    likes: 89,
    liked: false,
    comments: [],
  },
  {
    id: 4,
    user: USERS[3],
    date: daysAgo(40),
    content: 'Compartilhando o material de onboarding da equipe comercial. Qualquer dúvida, estou à disposição!',
    image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=1080&h=1350',
    imageLink: 'https://unsplash.com',
    likes: 34,
    liked: false,
    comments: [],
  },
];

/* ── Small UI pieces ───────────────────────────────────────────────── */

function Avatar({
  user,
  size = 'md',
  onClick,
}: {
  user: SocialUser;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}) {
  const sizeCls = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-20 h-20' : 'w-11 h-11';
  const img = (
    <img
      src={user.avatar}
      alt={user.name}
      className={`${sizeCls} rounded-full object-cover shadow-sm ${onClick ? 'hover:ring-2 hover:ring-brand-primary hover:ring-offset-2 transition' : ''}`}
    />
  );
  if (!onClick) return img;
  return (
    <button type="button" onClick={onClick} className="flex-shrink-0">
      {img}
    </button>
  );
}

function ActionChip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-colors ${
        active
          ? 'bg-brand-primary/10 text-brand-primary'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  );
}

/* ── Compose card ──────────────────────────────────────────────────── */

type ComposeState = {
  text: string;
  image: string | null;
  imageLink: string;
  video: string | null;
  fileName: string | null;
};

function ComposeCard({
  onPublish,
}: {
  onPublish: (payload: Omit<SocialPost, 'id' | 'user' | 'date' | 'likes' | 'liked' | 'comments'>) => void;
}) {
  const [draft, setDraft] = useState<ComposeState>({
    text: '',
    image: null,
    imageLink: '',
    video: null,
    fileName: null,
  });
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkInput, setLinkInput] = useState('');

  const imageRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const canPublish = Boolean(draft.text.trim() || draft.image || draft.video || draft.fileName);

  const publish = () => {
    if (!canPublish) return;
    onPublish({
      content: draft.text.trim(),
      image: draft.image || undefined,
      imageLink: draft.imageLink || undefined,
      video: draft.video || undefined,
      fileName: draft.fileName || undefined,
    });
    setDraft({ text: '', image: null, imageLink: '', video: null, fileName: null });
    setLinkInput('');
  };

  const onImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await processPostImage(file);
    // Upload primeiro — limpa link ao trocar a imagem
    setDraft(d => ({ ...d, image: url, imageLink: '', video: null }));
  };

  const onVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setDraft(d => ({ ...d, video: url, image: null, imageLink: '' }));
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setDraft(d => ({ ...d, fileName: file.name }));
  };

  const openLinkStep = () => {
    if (!draft.image) return;
    setLinkInput(draft.imageLink || '');
    setLinkModalOpen(true);
  };

  const applyLink = () => {
    if (!draft.image) return;
    const raw = linkInput.trim();
    if (!raw) return;
    setDraft(d => ({ ...d, imageLink: normalizeUrl(raw) }));
    setLinkModalOpen(false);
  };

  const removeLink = () => {
    setDraft(d => ({ ...d, imageLink: '' }));
    setLinkInput('');
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-5">
        <div className="flex gap-4 mb-4">
          <Avatar user={CURRENT_USER} />
          <input
            type="text"
            placeholder="Compartilhe algo com a rede..."
            value={draft.text}
            onChange={e => setDraft(d => ({ ...d, text: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && publish()}
            className="flex-grow bg-gray-50 border border-gray-200 rounded-full px-5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition"
          />
        </div>

        {(draft.image || draft.video || draft.fileName) && (
          <div className="mb-4 space-y-2">
            {draft.image && (
              <div className="overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                <div className="relative">
                  <PostImage src={draft.image} alt="Prévia" size="preview" className="rounded-none border-0" />
                  <button
                    type="button"
                    onClick={() => setDraft(d => ({ ...d, image: null, imageLink: '' }))}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70"
                    title="Remover imagem"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 bg-white px-3 py-2.5">
                  {draft.imageLink ? (
                    <>
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <Link2 className="h-4 w-4 flex-shrink-0 text-brand-primary" />
                        <span className="truncate text-xs font-medium text-gray-600" title={draft.imageLink}>
                          {draft.imageLink}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={openLinkStep}
                        className="text-xs font-bold text-brand-primary hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={removeLink}
                        className="text-xs font-bold text-gray-400 hover:text-red-500"
                      >
                        Remover
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={openLinkStep}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary/10 px-3 py-1.5 text-xs font-bold text-brand-primary transition hover:bg-brand-primary/15"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Adicionar link
                    </button>
                  )}
                </div>
              </div>
            )}
            {draft.video && (
              <div className="relative rounded-xl overflow-hidden border border-gray-100 bg-black">
                <video src={draft.video} controls className="w-full max-h-56" />
                <button
                  type="button"
                  onClick={() => setDraft(d => ({ ...d, video: null }))}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {draft.fileName && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Paperclip className="w-4 h-4 text-brand-primary flex-shrink-0" />
                  <span className="text-sm text-gray-700 truncate font-medium">{draft.fileName}</span>
                </div>
                <button type="button" onClick={() => setDraft(d => ({ ...d, fileName: null }))} className="p-1 text-gray-400 hover:text-gray-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <ActionChip active={!!draft.image} onClick={() => imageRef.current?.click()}>
              <ImageIcon className="w-4 h-4" />
              Adicionar imagem
            </ActionChip>
            <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={onImageFile} />

            <ActionChip active={!!draft.video} onClick={() => videoRef.current?.click()}>
              <FileVideo className="w-4 h-4" />
              Adicionar vídeo
            </ActionChip>
            <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={onVideoFile} />

            <ActionChip active={!!draft.fileName} onClick={() => fileRef.current?.click()}>
              <Paperclip className="w-4 h-4" />
              Adicionar documento
            </ActionChip>
            <input ref={fileRef} type="file" className="hidden" onChange={onFile} />
          </div>

          <button
            type="button"
            onClick={publish}
            disabled={!canPublish}
            className="bg-brand-primary text-white font-semibold text-sm px-6 py-2 rounded-full hover:opacity-90 shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed self-end sm:self-auto"
          >
            Publicar
          </button>
        </div>
      </div>

      <AnimatePresence>
        {linkModalOpen && draft.image && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4"
            onClick={() => setLinkModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    Adicionar link
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Link aberto ao clicar na imagem
                  </p>
                </div>
                <button type="button" onClick={() => setLinkModalOpen(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mb-3 mx-auto w-24 overflow-hidden rounded-xl border border-gray-100">
                <PostImage src={draft.image} alt="Imagem selecionada" size="thumb" className="rounded-xl border-0" />
              </div>

              <input
                type="url"
                autoFocus
                value={linkInput}
                onChange={e => setLinkInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && applyLink()}
                placeholder="https://exemplo.com/pagina"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/20"
              />
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setLinkModalOpen(false)}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={applyLink}
                  disabled={!linkInput.trim()}
                  className="flex-1 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-40"
                >
                  Confirmar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Post card ─────────────────────────────────────────────────────── */

type PostCardProps = {
  post: SocialPost;
  onLike: (id: number) => void;
  onComment: (id: number, text: string) => void;
  onOpenProfile: (user: SocialUser) => void;
};

const PostCard: React.FC<PostCardProps> = ({
  post,
  onLike,
  onComment,
  onOpenProfile,
}) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const send = () => {
    const value = text.trim();
    if (!value) return;
    onComment(post.id, value);
    setText('');
    setOpen(true);
  };

  return (
    <article className="bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
      <div className="p-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar user={post.user} onClick={() => onOpenProfile(post.user)} />
          <div>
            <button
              type="button"
              onClick={() => onOpenProfile(post.user)}
              className="font-bold text-gray-900 hover:text-brand-primary transition text-[15px] leading-tight"
            >
              {post.user.name}
            </button>
            <p className="text-xs text-gray-400 mt-0.5">{formatDate(post.date)}</p>
          </div>
        </div>
        <button type="button" className="text-gray-400 hover:bg-gray-100 p-2 rounded-full transition" title="Mais opções">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 pb-4">
        {post.content && <p className="text-gray-700 leading-relaxed text-[15px] mb-4">{post.content}</p>}
        {post.image && (
          <PostImage src={post.image} href={post.imageLink} />
        )}
        {post.video && (
          <div className="rounded-xl overflow-hidden border border-gray-100 bg-black mt-2">
            <video src={post.video} controls className="w-full max-h-[28rem]" />
          </div>
        )}
        {post.fileName && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
            <Paperclip className="w-4 h-4 text-brand-primary" />
            <span className="text-sm font-medium text-gray-700 truncate">{post.fileName}</span>
          </div>
        )}
      </div>

      <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-6">
        <button
          type="button"
          onClick={() => onLike(post.id)}
          className={`flex items-center gap-2 font-semibold text-sm transition ${
            post.liked ? 'text-brand-primary' : 'text-gray-500 hover:text-gray-800'
          }`}
          aria-pressed={post.liked}
        >
          <Heart className="w-5 h-5" fill={post.liked ? 'currentColor' : 'none'} />
          <span>{post.liked ? 'Curtido' : 'Curtir'}</span>
          <span className="text-gray-400 font-medium">· {post.likes}</span>
        </button>

        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className={`flex items-center gap-2 font-semibold text-sm transition ${
            open ? 'text-brand-primary' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          Comentários
          <span className="text-gray-400 font-medium">· {post.comments.length}</span>
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-100 bg-gray-50/40 px-5 py-4 space-y-4">
          {post.comments.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-2">Seja o primeiro a comentar</p>
          )}
          {post.comments.map(c => (
            <div key={c.id} className="flex gap-3 text-sm">
              <Avatar user={c.user} size="sm" />
              <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 flex-grow shadow-sm">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <span className="font-bold text-gray-900">{c.user.name}</span>
                  <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">{formatDate(c.date)}</span>
                </div>
                <p className="text-gray-700 leading-relaxed">{c.text}</p>
              </div>
            </div>
          ))}

          <div className="flex gap-3 pt-3 border-t border-gray-100">
            <Avatar user={CURRENT_USER} size="sm" />
            <div className="flex-grow relative">
              <input
                type="text"
                placeholder="Escreva um comentário..."
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                className="w-full bg-white border border-gray-200 rounded-full pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary shadow-sm"
              />
              <button
                type="button"
                onClick={send}
                disabled={!text.trim()}
                className={`absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition ${
                  text.trim() ? 'bg-brand-primary text-white' : 'text-gray-400 bg-gray-100'
                }`}
                title="Enviar"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

/* ── Profile drawer ────────────────────────────────────────────────── */

function ProfileDrawer({ user, onClose }: { user: SocialUser; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-gray-900/40 z-[60]"
        onClick={onClose}
      />
      <motion.aside
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        className="fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-[70] flex flex-col"
      >
        <div className="relative h-28" style={{ background: 'linear-gradient(135deg, #041433 0%, #0a2254 100%)' }}>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 -mt-10 mb-4">
          <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full border-4 border-white shadow-lg mb-3 bg-white object-cover" />
          <h2 className="text-xl font-bold text-gray-900 mb-0.5" style={{ fontFamily: 'Outfit, sans-serif' }}>
            {user.name}
          </h2>
          {user.role && <p className="text-brand-primary font-medium text-sm">{user.role}</p>}
        </div>
        <div className="px-6 flex items-center gap-8 mb-5 pb-5 border-b border-gray-100">
          {[['45', 'Posts'], ['12', 'Grupos'], ['2.4k', 'Likes']].map(([val, label]) => (
            <div key={label} className="text-center">
              <span className="block text-xl font-bold text-gray-900">{val}</span>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{label}</span>
            </div>
          ))}
        </div>
        <div className="flex-grow overflow-y-auto px-6 pb-8">
          <h3 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wider">Últimas Publicações</h3>
          <div className="space-y-3">
            {[
              'Estou muito feliz de anunciar a nova turma do treinamento de liderança!',
              'Agradecimentos ao time pelo empenho na entrega de sexta-feira.',
            ].map((t, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <p className="text-sm text-gray-600 line-clamp-3">{t}</p>
                <span className="text-xs text-gray-400 mt-2 block">{i === 0 ? 'Há 2 dias' : 'Semana passada'}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}

/* ── Mini calendar ─────────────────────────────────────────────────── */

function MiniCalendar({
  value,
  onSelect,
  maxDate,
  minDate,
}: {
  value: Date | null;
  onSelect: (d: Date) => void;
  maxDate?: Date | null;
  minDate?: Date | null;
}) {
  const initial = value ?? startOfToday();
  const [cursor, setCursor] = useState(() => new Date(initial.getFullYear(), initial.getMonth(), 1));

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = startOfToday();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const isDisabled = (d: Date) => {
    const t = startOfDay(d).getTime();
    if (minDate && t < startOfDay(minDate).getTime()) return true;
    if (maxDate && t > startOfDay(maxDate).getTime()) return true;
    return false;
  };

  return (
    <div className="w-[260px] rounded-xl border border-gray-200 bg-white p-3 shadow-xl">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
          aria-label="Mês anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-bold text-gray-800">
          {MONTHS_SHORT[month]} {year}
        </span>
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
          aria-label="Próximo mês"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-0.5">
        {WEEKDAYS.map((d, i) => (
          <div key={`${d}-${i}`} className="py-1 text-center text-[10px] font-bold text-gray-400">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} className="h-8" />;
          const selected = value ? isSameDay(day, value) : false;
          const isToday = isSameDay(day, today);
          const disabled = isDisabled(day);
          return (
            <button
              key={day.toISOString()}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(day)}
              className={`h-8 rounded-lg text-xs font-semibold transition ${
                selected
                  ? 'bg-brand-primary text-white shadow-sm'
                  : isToday
                    ? 'bg-brand-primary/10 text-brand-primary'
                    : disabled
                      ? 'cursor-not-allowed text-gray-300'
                      : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Date range filter ─────────────────────────────────────────────── */

function DateRangeFilter({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState<Date | null>(value.from);
  const [draftTo, setDraftTo] = useState<Date | null>(value.to);
  const [activePicker, setActivePicker] = useState<'from' | 'to' | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraftFrom(value.from);
    setDraftTo(value.to);
    setActivePicker(null);
  }, [open, value.from, value.to]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setActivePicker(null);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const label = (() => {
    if (value.from && value.to) return `${formatDateShort(value.from)} – ${formatDateShort(value.to)}`;
    if (value.from) return `A partir de ${formatDateShort(value.from)}`;
    if (value.to) return `Até ${formatDateShort(value.to)}`;
    return 'Filtrar por data';
  })();

  const hasActiveFilter = Boolean(value.from || value.to);

  const confirm = () => {
    let from = draftFrom;
    let to = draftTo;
    if (from && to && startOfDay(from).getTime() > startOfDay(to).getTime()) {
      [from, to] = [to, from];
    }
    onChange({ from, to });
    setOpen(false);
    setActivePicker(null);
  };

  const cancel = () => {
    setDraftFrom(value.from);
    setDraftTo(value.to);
    setOpen(false);
    setActivePicker(null);
  };

  const clear = () => {
    onChange({ from: null, to: null });
    setDraftFrom(null);
    setDraftTo(null);
    setOpen(false);
    setActivePicker(null);
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={`inline-flex min-w-[200px] items-center gap-2 rounded-xl border bg-white px-3 py-2 text-left text-sm font-medium shadow-sm transition hover:border-brand-primary/40 ${
          hasActiveFilter || open
            ? 'border-brand-primary/40 text-gray-900'
            : 'border-gray-200 text-gray-600'
        }`}
      >
        <Calendar className="h-4 w-4 flex-shrink-0 text-brand-primary" />
        <span className="flex-1 truncate">{label}</span>
        {hasActiveFilter ? (
          <span
            role="button"
            tabIndex={0}
            onClick={e => {
              e.stopPropagation();
              clear();
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                clear();
              }
            }}
            className="rounded-md p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            title="Limpar filtro"
          >
            <X className="h-3.5 w-3.5" />
          </span>
        ) : (
          <ChevronDown className={`h-4 w-4 text-gray-400 transition ${open ? 'rotate-180' : ''}`} />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-30 mt-2 w-[min(100vw-2rem,320px)] rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl"
          >
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
              Período de publicação
            </p>

            <div className="space-y-3">
              {/* Data inicial */}
              <div className="relative">
                <label className="mb-1 block text-xs font-bold text-gray-600">Data inicial</label>
                <button
                  type="button"
                  onClick={() => setActivePicker(p => (p === 'from' ? null : 'from'))}
                  className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                    activePicker === 'from'
                      ? 'border-brand-primary bg-brand-primary/5 ring-2 ring-brand-primary/15'
                      : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className={draftFrom ? 'font-medium text-gray-900' : 'text-gray-400'}>
                    {draftFrom ? formatDateShort(draftFrom) : 'Selecionar'}
                  </span>
                </button>
                {activePicker === 'from' && (
                  <div className="absolute left-0 top-full z-40 mt-1.5">
                    <MiniCalendar
                      value={draftFrom}
                      maxDate={draftTo}
                      onSelect={d => {
                        setDraftFrom(d);
                        setActivePicker(null);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Data final */}
              <div className="relative">
                <label className="mb-1 block text-xs font-bold text-gray-600">Data final</label>
                <button
                  type="button"
                  onClick={() => setActivePicker(p => (p === 'to' ? null : 'to'))}
                  className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                    activePicker === 'to'
                      ? 'border-brand-primary bg-brand-primary/5 ring-2 ring-brand-primary/15'
                      : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className={draftTo ? 'font-medium text-gray-900' : 'text-gray-400'}>
                    {draftTo ? formatDateShort(draftTo) : 'Selecionar'}
                  </span>
                </button>
                {activePicker === 'to' && (
                  <div className="absolute left-0 top-full z-40 mt-1.5">
                    <MiniCalendar
                      value={draftTo}
                      minDate={draftFrom}
                      onSelect={d => {
                        setDraftTo(d);
                        setActivePicker(null);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={cancel}
                className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirm}
                className="flex-1 rounded-xl bg-brand-primary px-3 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
              >
                Confirmar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Main view ─────────────────────────────────────────────────────── */

/** Banner isolado — o timer não re-renderiza o feed inteiro (inputs, posts, etc.) */
function SocialBanner() {
  const [bannerIdx, setBannerIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setBannerIdx(i => (i + 1) % BANNER_SLIDES.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #041433 0%, #0a2254 100%)' }}>
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 50%, #FF7A1A 0%, transparent 50%), radial-gradient(circle at 80% 20%, #2563EB 0%, transparent 40%)',
        }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative flex flex-col items-center text-center">
        <div className="relative h-20 w-full flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={bannerIdx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="absolute text-center px-4"
            >
              <p className="text-white text-xl sm:text-2xl font-bold leading-snug">
                {BANNER_SLIDES[bannerIdx].text}
              </p>
              <p className="text-white/55 text-sm mt-1.5">{BANNER_SLIDES[bannerIdx].sub}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-1.5 mt-4">
          {BANNER_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setBannerIdx(i)}
              className={`rounded-full transition-all duration-300 ${
                i === bannerIdx ? 'w-5 h-1.5 bg-brand-primary' : 'w-1.5 h-1.5 bg-white/25 hover:bg-white/50'
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function SocialView() {
  const [activeFeed, setActiveFeed] = useState<string>('geral');
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [posts, setPosts] = useState<SocialPost[]>(INITIAL_POSTS);
  const [profile, setProfile] = useState<SocialUser | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  const scrollFeed = (dir: 'left' | 'right') =>
    feedRef.current?.scrollBy({ left: dir === 'right' ? 180 : -180, behavior: 'smooth' });

  const visiblePosts = useMemo(
    () => posts.filter(p => matchesDateRange(p.date, dateRange)),
    [posts, dateRange],
  );

  const handlePublish = (
    payload: Omit<SocialPost, 'id' | 'user' | 'date' | 'likes' | 'liked' | 'comments'>,
  ) => {
    setPosts(prev => [
      {
        id: Date.now(),
        user: CURRENT_USER,
        date: new Date(),
        likes: 0,
        liked: false,
        comments: [],
        ...payload,
      },
      ...prev,
    ]);
  };

  const handleLike = (id: number) => {
    setPosts(prev =>
      prev.map(p =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: Math.max(0, p.likes + (p.liked ? -1 : 1)) }
          : p,
      ),
    );
  };

  const handleComment = (id: number, text: string) => {
    setPosts(prev =>
      prev.map(p =>
        p.id === id
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: Date.now(), user: CURRENT_USER, text, date: new Date() },
              ],
            }
          : p,
      ),
    );
  };

  return (
    <div className="bg-[#F7F9FC] min-h-[calc(100vh-64px)] relative">
      <SocialBanner />

      {/* Fóruns */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-10">
        <div className={`${SHELL} py-2 flex items-center gap-1`}>
          <button type="button" onClick={() => scrollFeed('left')} className="flex-shrink-0 text-gray-300 hover:text-gray-600 p-1">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div ref={feedRef} className="flex items-center gap-2 overflow-x-auto flex-1 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
            {FEEDS.map(feed => (
              <button
                key={feed.id}
                type="button"
                onClick={() => setActiveFeed(feed.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition ${
                  activeFeed === feed.id
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                }`}
              >
                {feed.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => scrollFeed('right')} className="flex-shrink-0 text-gray-300 hover:text-gray-600 p-1">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Feed */}
      <div className={`${SHELL} py-8 space-y-5`}>
        <ComposeCard onPublish={handlePublish} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 rounded-full bg-brand-primary" />
            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Publicações</h3>
          </div>
          <DateRangeFilter value={dateRange} onChange={setDateRange} />
        </div>

        {visiblePosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200/80 py-16 text-center">
            <Calendar className="w-10 h-10 mx-auto text-gray-200 mb-3" />
            <p className="text-sm font-semibold text-gray-500">Nenhuma publicação neste período</p>
            <p className="text-xs text-gray-400 mt-1">Tente outro filtro de data</p>
          </div>
        ) : (
          visiblePosts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onLike={handleLike}
              onComment={handleComment}
              onOpenProfile={setProfile}
            />
          ))
        )}
      </div>

      {profile && <ProfileDrawer user={profile} onClose={() => setProfile(null)} />}
    </div>
  );
}

export default SocialView;
