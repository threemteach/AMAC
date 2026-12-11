"use client";

import { useEffect, useRef, useState } from "react";
import { RouteIllustration } from "./route-illustration";
import styles from "./shipping-routes.module.css";

export type RouteMethod = {
  mode: string;
  title: string;
  description: string;
  icon: { src: string; width: number; height: number };
};

type RevealStage = "static" | "waiting" | "revealed";

export function ShippingRoutesTrack({ methods }: { methods: RouteMethod[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<RevealStage>("static");

  useEffect(() => {
    const target = wrapRef.current;
    if (!target) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || !("IntersectionObserver" in window)) return;

    let frame = 0;
    let observer: IntersectionObserver | undefined;

    const startObserving = () => {
      setStage("waiting");
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer?.disconnect();
            frame = window.requestAnimationFrame(() => setStage("revealed"));
            break;
          }
        },
        { threshold: 0.16, rootMargin: "0px 0px -6% 0px" },
      );
      observer.observe(target);
    };

    const loader = document.querySelector<HTMLDialogElement>("[data-home-loader][open]");
    const onLoaderClose = () => {
      if (loader?.open) return;
      loader?.removeEventListener("close", onLoaderClose);
      startObserving();
    };

    if (loader) {
      setStage("waiting");
      loader.addEventListener("close", onLoaderClose);
    } else {
      startObserving();
    }

    const onPreferenceChange = () => {
      if (preference.matches) {
        observer?.disconnect();
        setStage("static");
      }
    };
    preference.addEventListener("change", onPreferenceChange);

    return () => {
      loader?.removeEventListener("close", onLoaderClose);
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
      preference.removeEventListener("change", onPreferenceChange);
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.trackWrap} data-stage={stage}>
      <div className={styles.trackStage}>
        <svg
          className={styles.desktopTrack}
          viewBox="0 0 1000 480"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          {/* Subtle dashed zigzag route guide */}
          <path
            className={styles.trackGuide}
            d="M 10 190 Q 22 146 44 140 M 290.67 140 Q 312 140 322 158 L 345.33 222 Q 355.33 240 376.67 240 M 623.33 240 Q 644.67 240 654.67 222 L 678 158 Q 688 140 709.33 140 M 956 140 Q 978 146 990 190"
          />

          {/* Animated zigzag route segments drawn step by step */}
          <path
            className={`${styles.trackSegment} ${styles.trackSegment1}`}
            pathLength={1}
            d="M 10 190 Q 22 146 44 140"
          />
          <path
            className={`${styles.trackSegment} ${styles.trackSegment2}`}
            pathLength={1}
            d="M 290.67 140 Q 312 140 322 158 L 345.33 222 Q 355.33 240 376.67 240"
          />
          <path
            className={`${styles.trackSegment} ${styles.trackSegment3}`}
            pathLength={1}
            d="M 623.33 240 Q 644.67 240 654.67 222 L 678 158 Q 688 140 709.33 140"
          />
          <path
            className={`${styles.trackSegment} ${styles.trackSegment4}`}
            pathLength={1}
            d="M 956 140 Q 978 146 990 190"
          />

          {/* Start & End pins */}
          <g className={`${styles.trackNode} ${styles.trackNodeStart}`}>
            <circle className={styles.nodeHalo} cx="10" cy="190" r="6" />
            <circle className={styles.nodeCore} cx="10" cy="190" r="3" />
          </g>
          <g className={`${styles.trackNode} ${styles.trackNodeEnd}`}>
            <circle className={styles.nodeHalo} cx="990" cy="190" r="6.5" />
            <circle className={styles.nodeCore} cx="990" cy="190" r="3.2" />
          </g>

          {/* Card edge connector pins & bridge waypoints */}
          <g className={`${styles.trackNode} ${styles.trackNodeCard1}`}>
            <circle className={styles.nodeHalo} cx="44" cy="140" r="5" />
            <circle className={styles.nodeHalo} cx="290.67" cy="140" r="5" />
          </g>
          <g className={`${styles.trackNode} ${styles.trackNodeBridge1}`}>
            <circle className={styles.nodeHalo} cx="333.67" cy="190" r="5.5" />
            <circle className={styles.nodeCore} cx="333.67" cy="190" r="2.6" />
          </g>
          <g className={`${styles.trackNode} ${styles.trackNodeCard2}`}>
            <circle className={styles.nodeHalo} cx="376.67" cy="240" r="5" />
            <circle className={styles.nodeHalo} cx="623.33" cy="240" r="5" />
          </g>
          <g className={`${styles.trackNode} ${styles.trackNodeBridge2}`}>
            <circle className={styles.nodeHalo} cx="666.33" cy="190" r="5.5" />
            <circle className={styles.nodeCore} cx="666.33" cy="190" r="2.6" />
          </g>
          <g className={`${styles.trackNode} ${styles.trackNodeCard3}`}>
            <circle className={styles.nodeHalo} cx="709.33" cy="140" r="5" />
            <circle className={styles.nodeHalo} cx="956" cy="140" r="5" />
          </g>
        </svg>

        <ol className={styles.routes}>
          {methods.map((route, index) => (
            <li
              className={styles.route}
              key={route.mode}
              data-route={route.mode}
              data-step={index + 1}
            >
              <div className={styles.cardTop}>
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.stepDots} aria-hidden="true">
                  {methods.map((item, dotIndex) => (
                    <span
                      key={item.mode}
                      className={dotIndex === index ? styles.stepDotActive : styles.stepDot}
                    />
                  ))}
                </span>
              </div>

              <div className={styles.visualStage}>
                <RouteIllustration mode={route.mode} />
              </div>

              <div className={styles.cardBody}>
                <h3 className={styles.title}>{route.title}</h3>
                <p className={styles.routeDescription}>{route.description}</p>
              </div>

              {index < methods.length - 1 && (
                <svg
                  className={styles.mobileConnector}
                  data-connector={index + 1}
                  viewBox="0 0 320 52"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    className={styles.trackGuide}
                    d={
                      index === 0
                        ? "M 76 4 Q 76 18 96 22 L 224 30 Q 244 34 244 48"
                        : "M 244 4 Q 244 18 224 22 L 96 30 Q 76 34 76 48"
                    }
                  />
                  <path
                    className={`${styles.mobileSegment} ${
                      index === 0 ? styles.mobileSegment1 : styles.mobileSegment2
                    }`}
                    pathLength={1}
                    d={
                      index === 0
                        ? "M 76 4 Q 76 18 96 22 L 224 30 Q 244 34 244 48"
                        : "M 244 4 Q 244 18 224 22 L 96 30 Q 76 34 76 48"
                    }
                  />
                  <circle
                    className={`${styles.mobileDot} ${
                      index === 0 ? styles.mobileDot1 : styles.mobileDot2
                    }`}
                    cx="160"
                    cy="26"
                    r="4.5"
                  />
                </svg>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
