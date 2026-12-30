import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FolderOpen,
  GitFork,
  Github,
  ImagePlus,
  Link2,
  Loader2,
  LogOut,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Repeat1,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Star,
  Trash2,
  Upload,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Language, MotionPreference, UserState } from '../types/app';
import { LANGUAGE_LABELS, type TranslationDict } from '../i18n/translations';
import { buildSafeBackupJson, parseBackupJson } from '../utils/storage';
import { MUSIC_TRACKS } from '../utils/musicEngine';
import {
  deleteAudioTrack,
  formatBytes,
  getAudioTrackBlob,
  listAudioTrackMeta,
  saveAudioTrack,
  type StoredAudioMeta,
} from '../utils/musicLibraryDb';
import {
  deleteBackgroundMedia,
  deleteCustomAvatarBlob,
  listBackgroundMeta,
  resizeAvatarImage,
  saveBackgroundMedia,
  saveCustomAvatarBlob,
  type StoredBackgroundMeta,
} from '../utils/mediaDb';
import { renderLibraryTrackToWav } from '../utils/wavRenderer';
import { BUILT_IN_BACKGROUNDS } from './EmberBackground';
import { signInWithGooglePopup } from '../firebase';

interface GitHubProfileData {
  login: string;
  name: string;
  bio: string;
  avatarUrl: string;
  htmlUrl: string;
  company: string;
  location: string;
  followers: number;
  following: number;
  publicRepos: number;
  totalStars: number;
}

interface GitHubRepoItem {
  id: number;
  name: string;
  fullName: string;
  description: string;
  htmlUrl: string;
  language: string;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  isPrivate: boolean;
}

interface SettingsViewProps {
  t: TranslationDict;
  state: UserState;
  customAvatarUrl: string | null;
  musicPlaying: boolean;
  musicWaitingForGesture: boolean;
  examActive: boolean;
  onToggleMusic: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectTrack: (trackId: string) => void;
  onToggleShuffle: () => void;
  onToggleLoopMode: () => void;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
  onLibraryChanged: (customTrackIds: string[]) => void;
  onUpdatePrefs: (
    patch: Partial<
      Pick<
        UserState,
        'language' | 'motionPreference' | 'dailyGoalMinutes' | 'musicAutoPlay' | 'backgroundId'
      >
    >
  ) => void;
  onAvatarChanged: (hasCustom: boolean) => void;
  onGitHubConnected?: (user: {
    email: string;
    firstName: string;
    lastName: string;
    githubLogin?: string;
    avatarUrl?: string;
  }) => void;
  onImportState: (next: UserState) => void;
  onResetState: () => void;
  onSignOut: () => void;
  onOpenProfile?: () => void;
}

const UPCOMING_STAGES = [
  'Stage 2 · Dedicated code editor workspace, daily challenge, mistake notebook, spaced review',
  'Stage 3 · GitHub OAuth & private repos, Codeforces handle tracker, more projects',
  'Stage 4 · Full AI mentor panel, placement test, mock interviews',
  'Stage 5 · Accounts, leaderboard, study groups, portfolio, certificates',
  'Stage 6 · Offline mode (PWA), full Tajik/Russian lessons, remaining courses & 200 projects',
];

function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || filename;
}

export function SettingsView({
  t,
  state,
  customAvatarUrl,
  musicPlaying,
  musicWaitingForGesture,
  examActive,
  onToggleMusic,
  onPrevTrack,
  onNextTrack,
  onSelectTrack,
  onToggleShuffle,
  onToggleLoopMode,
  onToggleMute,
  onVolumeChange,
  onLibraryChanged,
  onUpdatePrefs,
  onAvatarChanged,
  onGitHubConnected,
  onImportState,
  onResetState,
  onSignOut,
  onOpenProfile,
}: SettingsViewProps) {
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);
  const audioFolderInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const bgInputRef = useRef<HTMLInputElement | null>(null);

  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);

  // Avatar state
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Custom backgrounds state (IndexedDB)
  const [customBgs, setCustomBgs] = useState<StoredBackgroundMeta[]>([]);
  const [bgMsg, setBgMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [bgUploading, setBgUploading] = useState(false);

  // GitHub live account sync state
  const [ghLoading, setGhLoading] = useState(false);
  const [ghConnecting, setGhConnecting] = useState(false);
  const [ghConfigured, setGhConfigured] = useState<boolean | null>(null);
  const [ghCallbackUrl, setGhCallbackUrl] = useState<string>('');
  const [ghMissingEnv, setGhMissingEnv] = useState<string[]>([]);
  const [ghProfile, setGhProfile] = useState<GitHubProfileData | null>(null);
  const [ghRepos, setGhRepos] = useState<GitHubRepoItem[]>([]);
  const [ghError, setGhError] = useState<string | null>(null);
  const [copiedCb, setCopiedCb] = useState(false);

  // Music library state (IndexedDB)
  const [storedTracks, setStoredTracks] = useState<StoredAudioMeta[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [audioMsg, setAudioMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlLoading, setUrlLoading] = useState(false);
  const [musicCategory, setMusicCategory] = useState<'all' | 'phonk' | 'motivational' | 'remix'>(
    'all'
  );

  const refreshLibrary = async () => {
    try {
      const list = await listAudioTrackMeta();
      setStoredTracks(list);
      onLibraryChanged(list.filter((tr) => tr.source !== 'library').map((tr) => tr.id));
    } catch {
      // IndexedDB unavailable in restricted environments
    }
  };

  const refreshBackgrounds = async () => {
    try {
      const list = await listBackgroundMeta();
      setCustomBgs(list);
    } catch {
      // Ignore unavailable IndexedDB
    }
  };

  const loadGitHubData = async () => {
    setGhLoading(true);
    setGhError(null);
    try {
      const statusResp = await fetch('/api/auth/status', { credentials: 'include' });
      const statusData = (await statusResp.json().catch(() => ({}))) as {
        connected?: boolean;
        githubConfigured?: boolean;
        missingEnv?: string[];
        callbackUrl?: string;
        user?: {
          provider?: string;
          email?: string;
          firstName?: string;
          lastName?: string;
          githubLogin?: string;
          avatarUrl?: string;
        } | null;
      };
      setGhConfigured(Boolean(statusData.githubConfigured));
      setGhMissingEnv(Array.isArray(statusData.missingEnv) ? statusData.missingEnv : []);
      if (statusData.callbackUrl) setGhCallbackUrl(statusData.callbackUrl);

      if (statusData.connected && statusData.user?.provider === 'github') {
        const [pResp, rResp] = await Promise.all([
          fetch('/api/github/profile', { credentials: 'include' }),
          fetch('/api/github/repos', { credentials: 'include' }),
        ]);
        if (pResp.ok) {
          const pData = (await pResp.json()) as GitHubProfileData;
          setGhProfile(pData);
        } else {
          const errBody = (await pResp.json().catch(() => ({}))) as { error?: string };
          setGhError(errBody.error || 'Could not load GitHub profile.');
        }
        if (rResp.ok) {
          const rData = (await rResp.json()) as { repos?: GitHubRepoItem[] };
          setGhRepos(Array.isArray(rData.repos) ? rData.repos : []);
        }
      } else {
        setGhProfile(null);
        setGhRepos([]);
      }
    } catch {
      setGhError('Could not check GitHub connection right now.');
    } finally {
      setGhLoading(false);
    }
  };

  useEffect(() => {
    void refreshLibrary();
    void refreshBackgrounds();
    void loadGitHubData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarBusy(true);
    setAvatarMsg(null);
    try {
      if (!file.type.startsWith('image/')) {
        setAvatarMsg({ kind: 'err', text: 'Please select a PNG, JPG, or WebP image.' });
        return;
      }
      const blob = await resizeAvatarImage(file);
      await saveCustomAvatarBlob(blob);
      onAvatarChanged(true);
      setAvatarMsg({ kind: 'ok', text: 'Profile picture updated and saved locally.' });
    } catch {
      setAvatarMsg({ kind: 'err', text: 'Could not process that image file.' });
    } finally {
      setAvatarBusy(false);
      e.target.value = '';
    }
  };

  const handleAvatarRemove = async () => {
    setAvatarBusy(true);
    setAvatarMsg(null);
    try {
      await deleteCustomAvatarBlob();
      onAvatarChanged(false);
      setAvatarMsg({ kind: 'ok', text: 'Custom profile picture removed.' });
    } catch {
      setAvatarMsg({ kind: 'err', text: 'Could not remove profile picture.' });
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/') || /\.(mp4|webm)$/i.test(file.name);
    const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    if (!isVideo && !isImage) {
      setBgMsg({ kind: 'err', text: 'Choose an image (PNG, JPG, WebP, GIF) or video (MP4, WebM).' });
      e.target.value = '';
      return;
    }
    if (file.size > 40 * 1024 * 1024) {
      setBgMsg({ kind: 'err', text: 'Please choose a background file smaller than 40 MB.' });
      e.target.value = '';
      return;
    }

    setBgUploading(true);
    setBgMsg(null);
    try {
      const id = `bg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await saveBackgroundMedia({
        id,
        name: stripExtension(file.name),
        mimeType: file.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
        kind: isVideo ? 'video' : 'image',
        sizeBytes: file.size,
        blob: file,
        addedAt: new Date().toISOString(),
      });
      await refreshBackgrounds();
      onUpdatePrefs({ backgroundId: id });
      setBgMsg({
        kind: 'ok',
        text: `Added "${stripExtension(file.name)}" to your background gallery and applied it.`,
      });
    } catch {
      setBgMsg({ kind: 'err', text: 'Could not save background locally (storage may be full).' });
    } finally {
      setBgUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteBackground = async (id: string, name: string) => {
    try {
      await deleteBackgroundMedia(id);
      await refreshBackgrounds();
      if (state.backgroundId === id) {
        onUpdatePrefs({ backgroundId: 'embers' });
      }
      setBgMsg({ kind: 'ok', text: `Removed background "${name}".` });
    } catch {
      setBgMsg({ kind: 'err', text: 'Could not delete background.' });
    }
  };

  const handleConnectGitHub = async () => {
    setGhConnecting(true);
    setGhError(null);
    try {
      const resp = await fetch('/api/auth/url', { credentials: 'include' });
      const data = (await resp.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
        missingEnv?: string[];
        callbackUrl?: string;
      };
      if (!resp.ok || !data.url) {
        if (Array.isArray(data.missingEnv)) setGhMissingEnv(data.missingEnv);
        if (data.callbackUrl) setGhCallbackUrl(data.callbackUrl);
        setGhError(data.error || 'GitHub OAuth is not configured yet.');
        setGhConnecting(false);
        return;
      }

      const w = 520;
      const h = 680;
      const left = Math.max(0, window.screenX + (window.outerWidth - w) / 2);
      const top = Math.max(0, window.screenY + (window.outerHeight - h) / 2);
      const popup = window.open(
        data.url,
        'github_oauth_settings',
        `width=${w},height=${h},left=${left},top=${top},noopener=no`
      );

      if (!popup) {
        setGhError('Popup was blocked by your browser. Allow popups for this site and try again.');
        setGhConnecting(false);
        return;
      }

      const onMsg = async (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (event.source !== popup) return;
        const payload = event.data as { type?: string; error?: string } | null;
        if (!payload) return;
        if (payload.type === 'OAUTH_AUTH_ERROR') {
          window.removeEventListener('message', onMsg);
          window.clearInterval(poll);
          setGhConnecting(false);
          setGhError(payload.error || 'GitHub sign-in was cancelled or failed.');
          return;
        }
        if (payload.type !== 'OAUTH_AUTH_SUCCESS') return;
        window.removeEventListener('message', onMsg);
        window.clearInterval(poll);
        setGhConnecting(false);
        await loadGitHubData();
        const st = await fetch('/api/auth/status', { credentials: 'include' })
          .then((r) => r.json())
          .catch(() => null);
        if (st?.user && onGitHubConnected) {
          onGitHubConnected(st.user);
        }
      };

      window.addEventListener('message', onMsg);

      const poll = window.setInterval(() => {
        if (popup.closed) {
          window.clearInterval(poll);
          window.setTimeout(() => {
            window.removeEventListener('message', onMsg);
            setGhConnecting(false);
          }, 600);
        }
      }, 450);
    } catch {
      setGhError('Could not start GitHub connection right now.');
      setGhConnecting(false);
    }
  };

  const handleCopyCallback = async () => {
    if (!ghCallbackUrl) return;
    try {
      await navigator.clipboard.writeText(ghCallbackUrl);
      setCopiedCb(true);
      window.setTimeout(() => setCopiedCb(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const storedMap = new Map(storedTracks.map((tr) => [tr.id, tr]));
  const customTracks = storedTracks.filter((tr) => tr.source !== 'library');
  const totalBytes = storedTracks.reduce((sum, tr) => sum + tr.sizeBytes, 0);

  const currentTrackName =
    MUSIC_TRACKS.find((tr) => tr.id === state.musicTrackId)?.name ??
    storedMap.get(state.musicTrackId)?.name ??
    MUSIC_TRACKS[0].name;

  const handleDownloadLibraryTrack = async (trackId: string) => {
    const meta = MUSIC_TRACKS.find((tr) => tr.id === trackId);
    if (!meta) return;
    setDownloadingId(trackId);
    setAudioMsg(null);
    try {
      const blob = await renderLibraryTrackToWav(trackId, 8);
      await saveAudioTrack({
        id: trackId,
        name: meta.name,
        subtitle: `${meta.mood} · ${meta.bpm} BPM`,
        source: 'library',
        mimeType: 'audio/wav',
        sizeBytes: blob.size,
        blob,
        addedAt: new Date().toISOString(),
      });
      await refreshLibrary();
      setAudioMsg({
        kind: 'ok',
        text: `Downloaded "${meta.name}" (${formatBytes(blob.size)}) for offline playback.`,
      });
    } catch {
      setAudioMsg({
        kind: 'err',
        text: 'Could not download track to local storage. Please try again.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSaveWavToDevice = async (trackId: string, name: string) => {
    try {
      const blob = await getAudioTrackBlob(trackId);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const ext = blob.type.includes('wav')
        ? 'wav'
        : blob.type.includes('ogg')
        ? 'ogg'
        : blob.type.includes('mp4') || blob.type.includes('m4a')
        ? 'm4a'
        : 'mp3';
      a.download = `${safeName || 'track'}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setAudioMsg({ kind: 'err', text: 'Could not save file to device.' });
    }
  };

  const handleDeleteStored = async (id: string, name: string) => {
    try {
      await deleteAudioTrack(id);
      await refreshLibrary();
      setAudioMsg({ kind: 'ok', text: `Removed "${name}" from local library.` });
    } catch {
      setAudioMsg({ kind: 'err', text: 'Could not remove track.' });
    }
  };

  const handleImportAudioFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const audioFiles = files.filter(
      (f) => f.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac|aac|webm)$/i.test(f.name)
    );

    if (audioFiles.length === 0) {
      setAudioMsg({ kind: 'err', text: 'No audio files found in your selection.' });
      e.target.value = '';
      return;
    }

    let added = 0;
    try {
      for (const file of audioFiles) {
        const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        await saveAudioTrack({
          id,
          name: stripExtension(file.name),
          subtitle: 'Local file (private)',
          source: 'local',
          mimeType: file.type || 'audio/mpeg',
          sizeBytes: file.size,
          blob: file,
          addedAt: new Date().toISOString(),
        });
        added += 1;
      }
      await refreshLibrary();
      setAudioMsg({
        kind: 'ok',
        text: `Imported ${added} audio file${added === 1 ? '' : 's'} into your private local music library.`,
      });
    } catch {
      setAudioMsg({
        kind: 'err',
        text: 'Some files could not be saved locally (browser storage may be full).',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadFromUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = urlInput.trim();
    if (!raw) return;

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(raw);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        throw new Error('bad protocol');
      }
    } catch {
      setAudioMsg({ kind: 'err', text: 'Please enter a valid http:// or https:// direct audio URL.' });
      return;
    }

    setUrlLoading(true);
    setAudioMsg(null);
    try {
      const res = await fetch(parsedUrl.toString());
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const contentType = res.headers.get('content-type') || '';
      const blob = await res.blob();
      if (!contentType.startsWith('audio/') && !blob.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|flac|aac)(\?|$)/i.test(raw)) {
        setAudioMsg({
          kind: 'err',
          text: 'That link does not appear to be a direct audio file (.mp3, .wav, .m4a, .ogg).',
        });
        return;
      }
      const fallbackName = decodeURIComponent(
        parsedUrl.pathname.split('/').filter(Boolean).pop() || 'Imported Track'
      );
      const id = `url-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const title = urlTitle.trim() || stripExtension(fallbackName);
      await saveAudioTrack({
        id,
        name: title,
        subtitle: 'Downloaded from URL',
        source: 'url',
        mimeType: blob.type || contentType || 'audio/mpeg',
        sizeBytes: blob.size,
        blob,
        addedAt: new Date().toISOString(),
      });
      await refreshLibrary();
      setUrlInput('');
      setUrlTitle('');
      setAudioMsg({
        kind: 'ok',
        text: `Downloaded "${title}" (${formatBytes(blob.size)}) to your local library.`,
      });
    } catch {
      setAudioMsg({
        kind: 'err',
        text: 'Could not download from that URL (the remote server may block direct downloads). You can download it on your device and import it with Add Files instead.',
      });
    } finally {
      setUrlLoading(false);
    }
  };

  const handleExport = () => {
    const json = buildSafeBackupJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itguide-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ kind: 'ok', text: 'Backup exported successfully (no tokens or secrets included).' });
  };

  const handleDownloadAppZip = async () => {
    setZipBusy(true);
    setStatusMsg(null);
    try {
      const resp = await fetch('/api/export/app-zip');
      if (!resp.ok) {
        const errData = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Could not generate ZIP file.');
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'itguide-app.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg({
        kind: 'ok',
        text: 'ITGuide source code ZIP downloaded (secrets and node_modules excluded).',
      });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not download app ZIP file.',
      });
    } finally {
      setZipBusy(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      if (!parsed.ok) {
        setStatusMsg({ kind: 'err', text: parsed.error });
      } else {
        onImportState(parsed.state);
        setStatusMsg({
          kind: 'ok',
          text: `Backup restored: ${parsed.state.points} points and ${parsed.state.streakDays}-day streak loaded.`,
        });
      }
    } catch {
      setStatusMsg({ kind: 'err', text: 'Failed to read selected file.' });
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8 anim-view-in">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#f4efe8]">
          {t.settingsTitle}
        </h1>
        <p className="mt-2 text-sm text-[#a69c91] sm:text-base">{t.settingsSubtitle}</p>
      </div>

      {/* Learner Profile Summary + Custom Avatar Upload */}
      {state.profile && (
        <section className="space-y-4 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                {customAvatarUrl || state.profile.avatarUrl ? (
                  <img
                    src={customAvatarUrl || state.profile.avatarUrl}
                    alt={state.profile.firstName}
                    className="h-16 w-16 rounded-2xl border border-[#2f2720] object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
                    <User className="h-7 w-7" />
                  </div>
                )}
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={() => avatarInputRef.current?.click()}
                  title="Upload profile picture from computer"
                  className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-lg border border-[#3a3129] bg-[#1e1a16] text-orange-300 transition-colors hover:bg-orange-500 hover:text-[#0c0b0a] disabled:opacity-50"
                >
                  {avatarBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5" />
                  )}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void handleAvatarUpload(e)}
                  className="hidden"
                />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-display text-lg font-semibold text-[#f4efe8]">
                  <span>
                    {state.profile.firstName} {state.profile.lastName}
                  </span>
                  {state.profile.authProvider === 'github' && state.profile.githubLogin && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#3a3129] bg-[#1e1a16] px-2 py-0.5 text-[11px] font-medium text-[#d6ccc2]">
                      <Github className="h-3 w-3" />@{state.profile.githubLogin}
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#a69c91]">
                  {state.profile.email} ·{' '}
                  {state.profile.studyPath === 'backend'
                    ? 'Backend Developer'
                    : state.profile.studyPath === 'frontend'
                      ? 'Frontend Developer'
                      : state.profile.studyPath === 'cpp'
                        ? 'C++ Programming Language'
                        : 'Full-Stack Developer'}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => avatarInputRef.current?.click()}
                    className="text-[11px] font-medium text-orange-400 hover:text-orange-300"
                  >
                    Upload photo from computer
                  </button>
                  {customAvatarUrl && (
                    <>
                      <span className="text-[#5c534b]">·</span>
                      <button
                        type="button"
                        disabled={avatarBusy}
                        onClick={() => void handleAvatarRemove()}
                        className="text-[11px] font-medium text-[#8c8277] hover:text-red-300"
                      >
                        Remove photo
                      </button>
                    </>
                  )}
                  {onOpenProfile && (
                    <>
                      <span className="text-[#5c534b]">·</span>
                      <button
                        type="button"
                        onClick={onOpenProfile}
                        className="text-[11px] font-medium text-[#f4efe8] hover:text-orange-300"
                      >
                        Open Profile Page
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {state.profile.authProvider !== 'google' && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const fbUser = await signInWithGooglePopup();
                      setAvatarMsg({
                        kind: 'ok',
                        text: `Google cloud sync connected (${fbUser.email || fbUser.displayName || 'account'}).`,
                      });
                    } catch (err) {
                      const code = (err as { code?: string })?.code ?? '';
                      setAvatarMsg({
                        kind: 'err',
                        text:
                          code === 'auth/popup-closed-by-user'
                            ? 'Google sign-in popup was closed before completing.'
                            : 'Could not connect Google account right now.',
                      });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e6ddd2]/25 bg-[#f4efe8] px-4 py-2 text-xs font-semibold text-[#141210] transition-colors hover:bg-white"
                >
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Connect Google
                </button>
              )}

              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2 text-xs font-medium text-[#f4efe8] transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out & edit profile
              </button>
            </div>
          </div>
          {avatarMsg && (
            <div
              className={`rounded-xl border px-3.5 py-2 text-xs ${
                avatarMsg.kind === 'ok'
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-500/35 bg-red-500/10 text-red-200'
              }`}
            >
              {avatarMsg.text}
            </div>
          )}
        </section>
      )}

      {/* Connected GitHub Account Sync */}
      <section className="space-y-5 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-semibold text-[#f4efe8]">
              <Github className="h-5 w-5 text-orange-400" />
              GitHub Account & Live Repositories
            </div>
            <p className="mt-1 text-xs text-[#8c8277]">
              Sync your real GitHub account to view followers, stars, and recently updated
              repositories directly inside ITGuide.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {ghProfile ? (
              <button
                type="button"
                disabled={ghLoading}
                onClick={() => void loadGitHubData()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-3.5 py-2 text-xs font-medium text-[#f4efe8] hover:bg-[#25201b] disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${ghLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            ) : (
              <button
                type="button"
                disabled={ghConnecting || ghLoading}
                onClick={() => void handleConnectGitHub()}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-50"
              >
                {ghConnecting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Github className="h-3.5 w-3.5" />
                )}
                Connect GitHub Account
              </button>
            )}
          </div>
        </div>

        {ghError && (
          <div className="space-y-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-200">
            <div>{ghError}</div>
            {ghCallbackUrl && ghMissingEnv.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <code className="rounded bg-[#0e0c0b] px-2 py-1 text-[11px] text-[#f4efe8]">
                  {ghCallbackUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyCallback()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#3a3129] bg-[#1b1815] px-2.5 py-1 text-[11px] text-[#f4efe8] hover:bg-[#28221c]"
                >
                  {copiedCb ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedCb ? 'Copied' : 'Copy Callback URL'}
                </button>
              </div>
            )}
          </div>
        )}

        {!ghProfile && !ghLoading && ghConfigured === false && !ghError && (
          <div className="space-y-2 rounded-xl border border-[#2d2620] bg-[#181512] p-4 text-xs text-[#a69c91]">
            <p className="font-medium text-[#f4efe8]">
              Waiting for GitHub OAuth credentials in Settings &gt; Secrets
            </p>
            <p>
              Add <code className="text-orange-300">GITHUB_CLIENT_ID</code> and{' '}
              <code className="text-orange-300">GITHUB_CLIENT_SECRET</code> in your app secrets,
              using this exact Authorization Callback URL:
            </p>
            {ghCallbackUrl && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <code className="break-all rounded bg-[#0e0c0b] px-2.5 py-1 text-[11px] text-[#f4efe8]">
                  {ghCallbackUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyCallback()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#3a3129] bg-[#1b1815] px-2.5 py-1 text-[11px] text-[#f4efe8] hover:bg-[#28221c]"
                >
                  {copiedCb ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedCb ? 'Copied' : 'Copy URL'}
                </button>
              </div>
            )}
          </div>
        )}

        {ghProfile && (
          <div className="space-y-5">
            <div className="flex flex-col gap-4 rounded-xl border border-[#241f1b] bg-[#181512] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={ghProfile.avatarUrl}
                  alt={ghProfile.login}
                  className="h-12 w-12 shrink-0 rounded-xl border border-[#332a22] object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-display text-sm font-bold text-[#f4efe8]">
                      {ghProfile.name}
                    </span>
                    <a
                      href={ghProfile.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300"
                    >
                      @{ghProfile.login}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  {ghProfile.bio && (
                    <p className="mt-0.5 truncate text-xs text-[#a69c91]">{ghProfile.bio}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                <div className="text-center">
                  <div className="font-display text-base font-bold text-[#f4efe8]">
                    {ghProfile.publicRepos}
                  </div>
                  <div className="text-[11px] text-[#8c8277]">Repos</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 font-display text-base font-bold text-orange-300">
                    <Star className="h-3.5 w-3.5" />
                    {ghProfile.totalStars}
                  </div>
                  <div className="text-[11px] text-[#8c8277]">Stars</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 font-display text-base font-bold text-[#f4efe8]">
                    <Users className="h-3.5 w-3.5 text-[#8c8277]" />
                    {ghProfile.followers}
                  </div>
                  <div className="text-[11px] text-[#8c8277]">Followers</div>
                </div>
              </div>
            </div>

            {ghRepos.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#f4efe8]">
                  Recent Repositories ({ghRepos.length})
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ghRepos.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group rounded-xl border border-[#241f1b] bg-[#181512] p-3.5 transition-colors hover:border-orange-500/45 hover:bg-[#1e1a16]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#f4efe8] group-hover:text-orange-300">
                          {repo.name}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0 text-[#736a60] group-hover:text-orange-300" />
                      </div>
                      {repo.description && (
                        <p className="mt-1 line-clamp-2 text-[11px] text-[#8c8277]">
                          {repo.description}
                        </p>
                      )}
                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-[#a69c91] tabular-nums">
                        {repo.language && <span>{repo.language}</span>}
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3 w-3 text-orange-400" />
                          {repo.stargazersCount}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3 w-3 text-[#736a60]" />
                          {repo.forksCount}
                        </span>
                        {repo.isPrivate && (
                          <span className="text-[#736a60]">Private</span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Animated & Custom Background Gallery */}
      <section className="space-y-5 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-semibold text-[#f4efe8]">
              <ImagePlus className="h-5 w-5 text-orange-400" />
              Animated & Custom Backgrounds
            </div>
            <p className="mt-1 text-xs text-[#8c8277]">
              Choose a smooth animated scene, high-contrast artwork, or upload any image/GIF/video
              from your computer. Uploaded backgrounds save locally and stay in your gallery.
            </p>
          </div>
          <button
            type="button"
            disabled={bgUploading}
            onClick={() => bgInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-50"
          >
            {bgUploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            Add from Computer
          </button>
          <input
            ref={bgInputRef}
            type="file"
            accept="image/*,video/mp4,video/webm,.gif"
            onChange={(e) => void handleBackgroundUpload(e)}
            className="hidden"
          />
        </div>

        {bgMsg && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs ${
              bgMsg.kind === 'ok'
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/35 bg-red-500/10 text-red-200'
            }`}
          >
            {bgMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BUILT_IN_BACKGROUNDS.map((bg) => {
            const active = (state.backgroundId || 'embers') === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => onUpdatePrefs({ backgroundId: bg.id })}
                className={`group overflow-hidden rounded-xl border text-left transition-all ${
                  active
                    ? 'border-orange-500 ring-1 ring-orange-500/40'
                    : 'border-[#26201b] hover:border-[#3d332a]'
                }`}
              >
                <div className="relative h-24 w-full overflow-hidden">
                  {bg.imageUrl ? (
                    <img
                      src={bg.imageUrl}
                      alt={bg.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className={`h-full w-full bg-gradient-to-br ${bg.previewStyle}`} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b0a]/85 via-transparent to-transparent" />
                  {active && (
                    <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-[#0c0b0a]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="absolute bottom-2 left-3 text-xs font-semibold text-[#f4efe8]">
                    {bg.name}
                  </span>
                </div>
                <div className="bg-[#181512] px-3 py-2 text-[11px] text-[#8c8277]">
                  {bg.description}
                </div>
              </button>
            );
          })}

          {customBgs.map((bg) => {
            const active = state.backgroundId === bg.id;
            return (
              <div
                key={bg.id}
                className={`flex flex-col justify-between rounded-xl border bg-[#181512] p-3.5 ${
                  active
                    ? 'border-orange-500 ring-1 ring-orange-500/40'
                    : 'border-[#26201b]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ backgroundId: bg.id })}
                  className="text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[#f4efe8]">{bg.name}</span>
                    {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-orange-400" />}
                  </div>
                  <div className="mt-1 text-[11px] text-[#8c8277] tabular-nums">
                    Custom {bg.kind} · {formatBytes(bg.sizeBytes)}
                  </div>
                </button>
                <div className="mt-3 flex items-center justify-between border-t border-[#241f1b] pt-2.5">
                  <button
                    type="button"
                    onClick={() => onUpdatePrefs({ backgroundId: bg.id })}
                    className="text-[11px] font-medium text-orange-400 hover:text-orange-300"
                  >
                    {active ? 'Active background' : 'Apply'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteBackground(bg.id, bg.name)}
                    className="rounded-lg p-1 text-[#8c8277] hover:bg-red-500/15 hover:text-red-400"
                    title="Delete background"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Music Library & Local Audio Picker */}
      <section className="space-y-6 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-semibold text-[#f4efe8]">
              <Music2 className="h-5 w-5 text-orange-400" />
              Music Library & Local Files
            </div>
            <p className="mt-1 text-xs text-[#8c8277]">
              Plays invisibly in the background across ITGuide. Download built-in remix tracks
              for offline playback, fetch permitted direct audio URLs, or import your own private
              music files/folder.
            </p>
          </div>
          <div className="text-right text-xs text-[#a69c91]">
            <div>
              {examActive
                ? 'Paused for exam'
                : musicPlaying
                ? `Playing · ${currentTrackName}`
                : musicWaitingForGesture
                ? t.musicTapToStart
                : 'Paused'}
            </div>
            <div className="mt-0.5 text-[11px] text-[#736a60] tabular-nums">
              Local storage used: {formatBytes(totalBytes)}
            </div>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPrevTrack}
            aria-label={t.musicPrev}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2a241f] bg-[#1b1815] text-[#f4efe8] transition-colors hover:bg-[#26201a]"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            data-music-control="true"
            onClick={onToggleMusic}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400"
          >
            {musicPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {musicPlaying ? t.pauseTimer : t.startTimer}
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            aria-label={t.musicNext}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2a241f] bg-[#1b1815] text-[#f4efe8] transition-colors hover:bg-[#26201a]"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleShuffle}
            aria-pressed={state.musicShuffle}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors ${
              state.musicShuffle
                ? 'border-orange-500 bg-orange-500/15 text-orange-300'
                : 'border-[#2a241f] bg-[#1b1815] text-[#a69c91] hover:text-[#f4efe8]'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>

          <button
            type="button"
            onClick={onToggleLoopMode}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors ${
              state.musicLoopMode === 'endless'
                ? 'border-orange-500 bg-orange-500/15 text-orange-300'
                : 'border-[#2a241f] bg-[#1b1815] text-[#f4efe8]'
            }`}
          >
            {state.musicLoopMode === 'endless' ? (
              <Repeat className="h-3.5 w-3.5" />
            ) : (
              <Repeat1 className="h-3.5 w-3.5" />
            )}
            {state.musicLoopMode === 'endless' ? t.musicEndless : t.musicLoopOne}
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-[#2a241f] bg-[#1b1815] px-3 py-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={state.musicMuted ? t.musicUnmute : t.musicMute}
              className="text-[#a69c91] hover:text-[#f4efe8]"
            >
              {state.musicMuted || state.musicVolume === 0 ? (
                <VolumeX className="h-4 w-4 text-red-400" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={state.musicMuted ? 0 : state.musicVolume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="h-1.5 w-24 cursor-pointer appearance-none rounded-full bg-[#2a241f] accent-orange-500"
            />
            <span className="w-8 text-right text-[11px] text-[#8c8277] tabular-nums">
              {Math.round((state.musicMuted ? 0 : state.musicVolume) * 100)}%
            </span>
          </div>
        </div>

        {/* Local Music Folder / Add Files Picker + Direct Audio URL */}
        <div className="grid grid-cols-1 gap-4 border-t border-[#241f1b] pt-5 lg:grid-cols-2">
          <div className="rounded-xl border border-[#241f1b] bg-[#181512] p-4 space-y-3">
            <div className="text-sm font-semibold text-[#f4efe8]">
              Local Music Folder / Add Files
            </div>
            <p className="text-xs text-[#8c8277]">
              Import MP3, M4A, WAV, OGG, or FLAC files directly from your device. Stored privately
              in your browser and never uploaded.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => audioFileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-semibold text-[#0c0b0a] hover:bg-orange-400"
              >
                <Upload className="h-3.5 w-3.5" />
                Add Audio Files
              </button>
              <button
                type="button"
                onClick={() => audioFolderInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#332a22] bg-[#211c18] px-3.5 py-2 text-xs font-medium text-[#f4efe8] hover:bg-[#2a241f]"
              >
                <FolderOpen className="h-3.5 w-3.5 text-orange-300" />
                Add Music Folder
              </button>
            </div>
            <input
              ref={audioFileInputRef}
              type="file"
              multiple
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac,.aac"
              onChange={(e) => void handleImportAudioFiles(e)}
              className="hidden"
            />
            <input
              ref={audioFolderInputRef}
              type="file"
              multiple
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac,.aac"
              onChange={(e) => void handleImportAudioFiles(e)}
              className="hidden"
              {...({ webkitdirectory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          </div>

          <form
            onSubmit={(e) => void handleDownloadFromUrl(e)}
            className="rounded-xl border border-[#241f1b] bg-[#181512] p-4 space-y-2.5"
          >
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#f4efe8]">
              <Link2 className="h-4 w-4 text-orange-400" />
              Download from Direct Audio URL
            </div>
            <p className="text-xs text-[#8c8277]">
              Paste a direct link to an audio file you have permission to use (.mp3, .wav, .m4a).
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/track.mp3"
                className="min-w-0 flex-1 rounded-lg border border-[#2d2620] bg-[#0e0c0b] px-3 py-1.5 text-xs text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none"
              />
              <input
                type="text"
                value={urlTitle}
                onChange={(e) => setUrlTitle(e.target.value)}
                placeholder="Track name (optional)"
                className="w-full rounded-lg border border-[#2d2620] bg-[#0e0c0b] px-3 py-1.5 text-xs text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none sm:w-36"
              />
              <button
                type="submit"
                disabled={urlLoading || !urlInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2a241f] px-3.5 py-1.5 text-xs font-semibold text-[#f4efe8] hover:bg-[#383028] disabled:opacity-45 whitespace-nowrap"
              >
                {urlLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                Download
              </button>
            </div>
          </form>
        </div>

        {audioMsg && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              audioMsg.kind === 'ok'
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/35 bg-red-500/10 text-red-200'
            }`}
          >
            {audioMsg.kind === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
            {audioMsg.text}
          </div>
        )}

        {/* My Imported / URL-Downloaded Tracks */}
        {customTracks.length > 0 && (
          <div className="border-t border-[#241f1b] pt-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#f4efe8]">
                My Imported & Downloaded Tracks ({customTracks.length})
              </span>
              <span className="text-[#8c8277]">Included in endless playlist</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {customTracks.map((tr) => {
                const active = state.musicTrackId === tr.id;
                return (
                  <div
                    key={tr.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                      active
                        ? 'border-orange-500 bg-orange-500/12'
                        : 'border-[#241f1b] bg-[#191613]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectTrack(tr.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-semibold text-[#f4efe8]">
                        {tr.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#8c8277] tabular-nums">
                        {tr.subtitle} · {formatBytes(tr.sizeBytes)}
                      </div>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleSaveWavToDevice(tr.id, tr.name)}
                        title="Save copy to device"
                        className="rounded-lg p-1.5 text-[#a69c91] hover:bg-[#2a241f] hover:text-[#f4efe8]"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteStored(tr.id, tr.name)}
                        title="Remove track"
                        className="rounded-lg p-1.5 text-[#a69c91] hover:bg-red-500/15 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Downloadable Built-In Phonk, Motivational & Remix Library */}
        <div className="border-t border-[#241f1b] pt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-[#f4efe8]">
              Downloadable Music Library ({MUSIC_TRACKS.length})
            </span>
            <div className="inline-flex flex-wrap rounded-xl border border-[#2a241f] bg-[#181512] p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'phonk', label: 'Phonk' },
                  { id: 'motivational', label: 'Motivational' },
                  { id: 'remix', label: 'Remix' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setMusicCategory(cat.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    musicCategory === cat.id
                      ? 'bg-[#2a241f] text-orange-300'
                      : 'text-[#8c8277] hover:text-[#f4efe8]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {MUSIC_TRACKS.filter(
              (tr) => musicCategory === 'all' || (tr.category ?? 'remix') === musicCategory
            ).map((track) => {
              const active = track.id === state.musicTrackId;
              const stored = storedMap.get(track.id);
              const isDownloading = downloadingId === track.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                    active
                      ? 'border-orange-500 bg-orange-500/12'
                      : 'border-[#241f1b] bg-[#191613]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-semibold text-[#f4efe8]">
                      {track.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8c8277] tabular-nums">
                      {track.mood} · {track.bpm} BPM
                      {stored ? ` · Downloaded (${formatBytes(stored.sizeBytes)})` : ' · Not downloaded'}
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {stored ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleSaveWavToDevice(track.id, track.name)}
                          title="Save .wav file to device"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          WAV
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteStored(track.id, track.name)}
                          title="Remove downloaded copy"
                          className="rounded-lg p-1.5 text-[#a69c91] hover:bg-red-500/15 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={isDownloading}
                        onClick={() => void handleDownloadLibraryTrack(track.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#332a22] bg-[#241f1b] px-2.5 py-1.5 text-[11px] font-medium text-[#f4efe8] hover:border-orange-500/50 hover:text-orange-200 disabled:opacity-50"
                      >
                        {isDownloading ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Download className="h-3 w-3" />
                        )}
                        {isDownloading ? 'Saving...' : 'Download'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#241f1b] pt-4">
          <div>
            <div className="text-sm font-semibold text-[#f4efe8]">{t.autoPlayLabel}</div>
            <p className="mt-0.5 text-xs text-[#8c8277]">
              Automatically starts on load (or first click/tap) and pauses during timed exams.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.musicAutoPlay}
            onClick={() => onUpdatePrefs({ musicAutoPlay: !state.musicAutoPlay })}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
              state.musicAutoPlay ? 'bg-orange-500' : 'bg-[#2a241f]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-[#f4efe8] transition-transform ${
                state.musicAutoPlay ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Language & Motion */}
        <section className="space-y-6 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
          <div>
            <label className="text-sm font-semibold text-[#f4efe8]">{t.languageLabel}</label>
            <p className="mt-1 text-xs text-[#8c8277]">
              UI labels and AI Gemini explanations follow your selected language.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(['en', 'tj', 'ru'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdatePrefs({ language: lang })}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                    state.language === lang
                      ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                      : 'border-[#2a241f] bg-[#1a1714] text-[#a69c91] hover:text-[#f4efe8]'
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#241f1b] pt-5">
            <label className="text-sm font-semibold text-[#f4efe8]">{t.motionLabel}</label>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  { id: 'system', label: t.motionSystem },
                  { id: 'full', label: t.motionFull },
                  { id: 'reduced', label: t.motionReduced },
                  { id: 'off', label: t.motionOff },
                ] as { id: MotionPreference; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePrefs({ motionPreference: opt.id })}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors ${
                    state.motionPreference === opt.id
                      ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                      : 'border-[#2a241f] bg-[#1a1714] text-[#a69c91] hover:text-[#f4efe8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#241f1b] pt-5">
            <label className="text-sm font-semibold text-[#f4efe8]">{t.goalLabel}</label>
            <div className="mt-3 flex flex-wrap gap-2">
              {[20, 30, 45, 60, 90].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onUpdatePrefs({ dailyGoalMinutes: mins })}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium tabular-nums transition-colors ${
                    state.dailyGoalMinutes === mins
                      ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                      : 'border-[#2a241f] bg-[#1a1714] text-[#a69c91] hover:text-[#f4efe8]'
                  }`}
                >
                  {mins} {t.minutes}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Backup & Restore */}
        <section className="flex flex-col justify-between rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#f4efe8]">{t.backupTitle}</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#a69c91]">{t.backupNote}</p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400"
              >
                <Download className="h-4 w-4" />
                {t.exportBtn}
              </button>

              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2.5 text-sm font-medium text-[#f4efe8] transition-colors hover:bg-[#25201b]"
              >
                <Upload className="h-4 w-4" />
                {t.importBtn}
              </button>
              <input
                ref={backupInputRef}
                type="file"
                accept="application/json,.json"
                onChange={(e) => void handleImportFile(e)}
                className="hidden"
              />
            </div>

            <div className="mt-4 border-t border-[#241f1b] pt-4">
              <button
                type="button"
                disabled={zipBusy}
                onClick={() => void handleDownloadAppZip()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#3a3129] bg-[#1b1815] px-4 py-2.5 text-sm font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/60 hover:text-orange-200 disabled:opacity-50"
              >
                {zipBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin text-orange-400" />
                ) : (
                  <Download className="h-4 w-4 text-orange-400" />
                )}
                <span>{zipBusy ? 'Preparing ZIP…' : 'Download Full App (.zip)'}</span>
              </button>
              <p className="mt-1.5 text-[11px] text-[#8c8277]">
                Exports complete source code, assets, and all 1,000 offline problems (no secrets or
                API keys included).
              </p>
            </div>

            {statusMsg && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                  statusMsg.kind === 'ok'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-red-500/35 bg-red-500/10 text-red-200'
                }`}
              >
                {statusMsg.kind === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                {statusMsg.text}
              </div>
            )}
          </div>

          <div className="mt-8 border-t border-[#241f1b] pt-5">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 hover:text-red-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetBtn}
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-red-300">Erase all local progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetState();
                    setConfirmReset(false);
                    setStatusMsg({ kind: 'ok', text: 'All local progress has been reset.' });
                  }}
                  className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-400"
                >
                  {t.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-[#2a241f] px-3 py-1.5 text-xs text-[#c7bdb2] hover:bg-[#1e1a16]"
                >
                  {t.cancel}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Upcoming Stages Roadmap */}
      <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
        <h2 className="font-display text-lg font-semibold text-[#f4efe8]">{t.upcomingStages}</h2>
        <ul className="mt-4 divide-y divide-[#211d19]">
          {UPCOMING_STAGES.map((line) => (
            <li key={line} className="py-2.5 text-sm text-[#a69c91]">
              {line}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
