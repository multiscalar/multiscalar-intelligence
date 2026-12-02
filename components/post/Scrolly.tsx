"use client";

import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./post.module.css";

// A figure that changes as you read: the figure stays put in the left column
// while its steps scroll past on the right, and the step in the middle of the
// window sets what it shows. Each paragraph inside <Scrolly> is one step; the
// figure reads the current step with useStep().
//
//   <Scrolly figure={<MyFigure />} caption="…" scale="1:10">
//
//   First step.
//
//   Second step.
//
//   </Scrolly>

const StepContext = createContext(0);
export const useStep = () => useContext(StepContext);

type Props = { figure: ReactNode; caption: string; scale: string; children: ReactNode };

export function Scrolly({ figure, caption, scale, children }: Props) {
  const steps = Children.toArray(children).filter(isValidElement);
  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // The step that crosses the trigger line is current: the middle of the
    // window, or lower on narrow screens, where the figure is pinned on top.
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: narrow ? "-72% 0px -28% 0px" : "-50% 0px -50% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  return (
    <section className={`${styles.wide} ${styles.scrolly}`}>
      <figure className={styles.stage}>
        <StepContext.Provider value={step}>{figure}</StepContext.Provider>
        <figcaption className={styles.caption}>
          <span>{caption}</span>
          <span>{scale}</span>
        </figcaption>
      </figure>
      <ol className={styles.steps}>
        {steps.map((s, i) => (
          <li
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-step={i}
            data-active={i === step || undefined}
            className={styles.step}
          >
            {s}
          </li>
        ))}
      </ol>
    </section>
  );
}
