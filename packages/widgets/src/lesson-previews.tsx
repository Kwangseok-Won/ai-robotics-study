"use client"

import { useEffect, useId, useState } from "react"
import {
  autoUpdate,
  flip,
  FloatingPortal,
  hide,
  inline,
  offset,
  shift,
  size,
  useFloating,
} from "@floating-ui/react"

import { FormulaSvg, LessonEquation } from "./lesson-equation"
import {
  previewTarget,
  readPreview,
  type Preview,
  type Trigger,
} from "./preview-content"
import type { PreviewIndex } from "./preview-index"
import { previewPress } from "./preview-press"

type Active = { target: Trigger; preview: Preview; dismiss?: () => void }

function inPreview(node: EventTarget | null) {
  return node instanceof Element && node.closest("[data-lesson-preview]")
}

// One set of listeners also covers client-side navigation, links created by
// either theme, and <img> rendered by components inside the MDX.
function usePreview(index: PreviewIndex) {
  const [active, setActive] = useState<Active | null>(null)

  useEffect(() => {
    let pending: number | undefined
    let touch = false
    let pinned: Trigger | null = null
    const press = previewPress()
    let hovered: Trigger | null = null
    let dismissed: Trigger | null = null
    function close() {
      window.clearTimeout(pending)
      press.cancel()
      pinned = null
      setActive(null)
    }
    function dismiss() {
      const trigger = pinned
      dismissed = trigger ?? hovered
      close()
      trigger?.focus({ preventScroll: true })
    }
    function show(target: Trigger, pin = false) {
      if (!target.isConnected) return
      pinned = pin ? target : null
      setActive({
        target,
        preview: readPreview(target, index),
        dismiss: pin ? dismiss : undefined,
      })
    }
    function enter(event: MouseEvent) {
      if (touch || pinned) return
      if (inPreview(event.target)) {
        window.clearTimeout(pending)
        return
      }
      const target = previewTarget(event.target)
      hovered = target
      if (target !== dismissed) dismissed = null
      if (
        !target ||
        target === dismissed ||
        target === previewTarget(event.relatedTarget)
      )
        return
      close()
      pending = window.setTimeout(() => show(target), 300)
    }
    function leave(event: MouseEvent) {
      if (touch || pinned) return
      const target = previewTarget(event.target)
      if (!target && !inPreview(event.target)) return
      if (
        inPreview(event.relatedTarget) ||
        (target && target === previewTarget(event.relatedTarget))
      )
        return
      window.clearTimeout(pending)
      // Leave enough time to cross the gap from the reference to the card.
      pending = window.setTimeout(close, 180)
    }
    function focus(event: FocusEvent) {
      if (touch || inPreview(event.target)) return
      close()
      const target = previewTarget(event.target)
      if (target !== dismissed && target?.matches(":focus-visible"))
        show(target)
      dismissed = null
    }
    function blur(event: FocusEvent) {
      if (!touch && !inPreview(event.relatedTarget)) close()
    }
    function key(event: KeyboardEvent) {
      touch = false
      if (event.key === "Escape") {
        // Removing a large image popup can send mouseover again to the
        // image under it. Require a genuine re-entry after Escape.
        dismiss()
      }
    }
    function pointer(event: PointerEvent) {
      touch = event.pointerType === "touch"
      if (event.type === "pointerover") {
        if (touch && !pinned && !press.active) close()
        return
      }
      press.reset()
      if (inPreview(event.target)) return
      close()
      if (
        !touch ||
        !event.isPrimary ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return
      const target = previewTarget(event.target)
      if (!target || target.closest("button,summary,[role=button]")) return
      const link = target.closest("a[href]")
      if (link && !previewTarget(link)) return
      target.setAttribute("data-preview-press", "")
      press.begin(
        event,
        !link,
        () => show(target, true),
        () => target.removeAttribute("data-preview-press")
      )
    }
    function click(event: MouseEvent) {
      if (press.consume(event)) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      if (!inPreview(event.target)) close()
    }
    function scroll(event: Event) {
      if ((press.active || pinned) && !inPreview(event.target)) close()
    }

    const controller = new AbortController()
    const options = { signal: controller.signal, capture: true }
    document.addEventListener("pointerover", pointer, options)
    document.addEventListener("pointerdown", pointer, options)
    document.addEventListener("pointermove", press.move, options)
    document.addEventListener("pointerup", press.end, options)
    document.addEventListener("pointercancel", press.cancel, options)
    document.addEventListener(
      "contextmenu",
      (event) => {
        if (press.opened && touch) event.preventDefault()
      },
      options
    )
    // The compatibility mousedown after pointerup can take focus from the
    // dialog even when the subsequent navigation click is consumed.
    document.addEventListener(
      "mousedown",
      (event) => {
        if (press.opened && touch) event.preventDefault()
      },
      options
    )
    document.addEventListener("scroll", scroll, options)
    document.addEventListener("mouseover", enter, options)
    document.addEventListener("mouseout", leave, options)
    document.addEventListener("focusin", focus, options)
    document.addEventListener("focusout", blur, options)
    document.addEventListener("keydown", key, options)
    document.addEventListener("click", click, options)
    window.addEventListener("blur", close, { signal: controller.signal })
    window.addEventListener("popstate", close, options)
    window.addEventListener("hashchange", close, options)
    return () => {
      controller.abort()
      press.cancel()
      window.clearTimeout(pending)
    }
  }, [index])

  return active
}

function PreviewCard({ target, preview, dismiss }: Active) {
  const id = useId()
  const image = target instanceof HTMLImageElement
  const link = dismiss && target.closest("a[href]")
  const side =
    !dismiss &&
    (image || (window.innerWidth >= 900 && target.closest("aside,nav")))
  const { refs, floatingStyles, isPositioned, middlewareData } = useFloating({
    elements: { reference: target },
    placement: side ? "right" : "bottom",
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [
      inline(),
      offset(10),
      flip({
        padding: 12,
        crossAxis: false,
        fallbackPlacements: side ? ["left", "bottom", "top"] : ["top"],
      }),
      // A citation must remain clickable even with a large PDF thumbnail on a short screen.
      shift({ padding: 12, crossAxis: image || !!dismiss }),
      !dismiss &&
        !image &&
        size({
          padding: 12,
          apply({ availableHeight, elements }) {
            elements.floating.style.setProperty(
              "--preview-height",
              Math.max(0, Math.floor(availableHeight)) + "px"
            )
          },
        }),
      hide(),
    ],
  })

  useEffect(() => {
    if (dismiss) {
      if (isPositioned)
        refs.floating.current
          ?.querySelector("button")
          ?.focus({ preventScroll: true })
      return
    }
    const previous = target.getAttribute("aria-describedby")
    target.setAttribute("aria-describedby", previous ? previous + " " + id : id)
    return () => {
      if (previous === null) target.removeAttribute("aria-describedby")
      else target.setAttribute("aria-describedby", previous)
    }
  }, [target, id, dismiss, isPositioned, refs.floating])

  return (
    <FloatingPortal>
      <div
        ref={refs.setFloating}
        id={id}
        role={dismiss ? "dialog" : "tooltip"}
        aria-labelledby={dismiss ? id + "-title" : undefined}
        data-lesson-preview={image ? "image" : "link"}
        className="preview"
        style={{
          ...floatingStyles,
          pointerEvents:
            !dismiss && image && target.closest("a,button")
              ? "none"
              : undefined,
          visibility:
            !isPositioned || middlewareData.hide?.referenceHidden
              ? "hidden"
              : "visible",
        }}
      >
        {dismiss && (
          <div className="actions">
            {link instanceof HTMLAnchorElement && (
              <button type="button" onClick={() => link.click()}>
                링크 열기
              </button>
            )}
            <button type="button" onClick={dismiss}>
              닫기
            </button>
          </div>
        )}
        <div className="meta">
          <span>{preview.label}</span>
          {preview.detail && <small>{preview.detail}</small>}
        </div>
        {preview.images?.length ? (
          <div className="images">
            {preview.images.map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        ) : null}
        <strong id={id + "-title"}>{preview.title}</strong>
        {preview.description && (
          <p>
            {typeof preview.description === "string"
              ? preview.description
              : preview.description.map((part) =>
                  typeof part === "string" ? (
                    part
                  ) : (
                    <FormulaSvg key={part.id} formula={part} />
                  )
                )}
          </p>
        )}
        <style jsx>{`
          .preview {
            box-sizing: border-box;
            z-index: 1500;
            padding: 14px 16px;
            border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
            border-radius: 13px;
            background: var(--popover, var(--ifm-background-surface-color));
            color: var(--popover-foreground, var(--ifm-font-color-base));
            box-shadow:
              0 10px 38px #07172d26,
              0 2px 6px #07172d12;
            width: min(23rem, calc(100vw - 24px));
            max-height: min(calc(100dvh - 24px), var(--preview-height, 100vh));
            overflow: auto;
            font-size: 0.93rem;
            line-height: 1.52;
            word-break: keep-all;
            overflow-wrap: anywhere;
            text-align: left;
          }
          .preview[data-lesson-preview="image"] {
            width: min(39rem, calc(100vw - 24px));
          }
          .actions {
            display: flex;
            gap: 8px;
            justify-content: flex-end;
            position: sticky;
            top: -14px;
            padding-block: 8px;
            margin-top: -14px;
            background: inherit;
          }
          .actions button {
            min-height: 44px;
            padding: 6px 16px;
            border-radius: 8px;
            font: inherit;
            font-weight: 600;
            cursor: pointer;
            color: inherit;
            background: color-mix(in srgb, currentColor 8%, transparent);
            border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
          }
          .actions button:first-child:not(:last-child) {
            color: white;
            background: #175dac;
          }
          .meta {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;
          }
          .meta span {
            flex: none;
            font-size: 0.78rem;
            font-weight: 650;
            padding: 2px 7px;
            color: var(--ifm-color-primary, #155e75);
            background: color-mix(in srgb, currentColor 9%, transparent);
            border-radius: 5px;
          }
          :global(.dark) .meta span {
            color: #88dcfa;
          }
          small {
            font-size: 0.8rem;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          strong {
            display: block;
            font-size: 1.02rem;
            font-weight: 650;
          }
          p {
            margin: 6px 0 0;
            font-size: 0.91rem;
            line-height: 1.6;
          }
          .images {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 4px;
            margin-bottom: 10px;
          }
          img {
            display: block;
            min-width: 0;
            width: 100%;
            max-height: clamp(
              64px,
              calc(var(--preview-height, 100vh) - 116px),
              32vh
            );
            object-fit: contain;
            border-radius: 6px;
          }
          .preview[data-lesson-preview="image"] img {
            max-height: min(65vh, 38rem);
          }
          @media print {
            .preview {
              display: none;
            }
          }
        `}</style>
      </div>
    </FloatingPortal>
  )
}

export function LessonPreviews({ index }: { index: PreviewIndex }) {
  const active = usePreview(index)
  return (
    <>
      <LessonEquation />
      <style jsx global>{`
        [data-preview-press] {
          -webkit-touch-callout: none;
        }
      `}</style>
      {active && <PreviewCard {...active} />}
    </>
  )
}
