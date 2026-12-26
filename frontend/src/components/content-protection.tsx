'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useToast } from '@/components/toast';

/**
 * Client-side content protection deterrents for Orynez Learn LMS pages.
 * Blocks context menu (outside text inputs), common DevTools/source/save
 * shortcuts, and media dragging. Real access control lives server-side
 * (short-lived signed stream tokens, enrollment checks, private/no-store).
 */
export function ContentProtection() {
  const pathname = usePathname() || '';
  const toast = useToast();
  const lastToastRef = useRef(0);

  useEffect(() => {
    const notify = (msg: string) => {
      const now = Date.now();
      if (now - lastToastRef.current < 3000) return;
      lastToastRef.current = now;
      toast.info('Protected content', msg);
    };

    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      );
    };

    const onContextMenu = (e: MouseEvent) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
    };

    const onDragStart = (e: DragEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'VIDEO' || target.tagName === 'IMG')
      ) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const isDevTools =
        e.key === 'F12' ||
        (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k')) ||
        (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k'));
      const isViewSource = mod && key === 'u';
      const isSavePage = mod && key === 's';
      const isPrint =
        mod && key === 'p' && !pathname.startsWith('/certificates');

      if (isDevTools || isViewSource || isSavePage || isPrint) {
        e.preventDefault();
        e.stopPropagation();
        notify('Inspect, save, and source shortcuts are disabled on Orynez Learn.');
      }
    };

    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [pathname, toast]);

  return null;
}
