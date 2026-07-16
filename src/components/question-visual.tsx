import type { Visual, WorldId } from "@/types/game";

type QuestionVisualProps = {
  visual: Visual;
  world: WorldId;
};

export function QuestionVisual({ visual, world }: QuestionVisualProps) {
  const cardClassName = `question-visual question-visual--${visual.kind} question-visual--${world}`;

  if (visual.kind === "emoji") {
    return (
      <div className={cardClassName} data-world={world}>
        <span className="question-visual__sparkle question-visual__sparkle--left" aria-hidden="true">
          ✦
        </span>
        <div className="question-visual__emoji-row" aria-label={visual.caption ?? visual.items.join(" ")}>
          {visual.items.map((item, index) => (
            <span className="question-visual__emoji" key={`${item}-${index}`} aria-hidden="true">
              {item}
            </span>
          ))}
        </div>
        {visual.caption ? <p className="question-visual__caption">{visual.caption}</p> : null}
        <span className="question-visual__sparkle question-visual__sparkle--right" aria-hidden="true">
          ✦
        </span>
      </div>
    );
  }

  if (visual.kind === "number") {
    return (
      <div className={cardClassName} data-world={world} aria-label={`Číslo ${visual.value}`}>
        <span className="question-visual__number-decoration" aria-hidden="true">
          ★
        </span>
        <strong className="question-visual__number">{visual.value}</strong>
        <span className="question-visual__number-decoration" aria-hidden="true">
          ★
        </span>
      </div>
    );
  }

  if (visual.kind === "word") {
    return (
      <div className={cardClassName} data-world={world} aria-label={`Slovo ${visual.value}`}>
        <div className="question-visual__word">
          {Array.from(visual.value).map((letter, index) => (
            <span className="question-visual__letter" key={`${letter}-${index}`} aria-hidden="true">
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === "pattern") {
    return (
      <div className={cardClassName} data-world={world} aria-label={`Řada ${visual.items.join(", ")}`}>
        <div className="question-visual__pattern">
          {visual.items.map((item, index) => (
            <span className="question-visual__pattern-part" key={`${item}-${index}`}>
              <span className="question-visual__pattern-item" aria-hidden="true">
                {item}
              </span>
              {index < visual.items.length - 1 ? (
                <span className="question-visual__pattern-arrow" aria-hidden="true">
                  ›
                </span>
              ) : null}
            </span>
          ))}
          <span className="question-visual__pattern-question" aria-hidden="true">
            ?
          </span>
        </div>
      </div>
    );
  }

  const minuteAngle = visual.minute * 6;
  const hourAngle = (visual.hour % 12) * 30 + visual.minute * 0.5;

  return (
    <div
      className={cardClassName}
      data-world={world}
      aria-label={`Hodiny ukazují ${visual.hour}:${String(visual.minute).padStart(2, "0")}`}
    >
      <svg className="question-visual__clock" viewBox="0 0 200 200" role="img" aria-hidden="true">
        <circle className="question-visual__clock-face" cx="100" cy="100" r="88" />
        {Array.from({ length: 12 }, (_, index) => (
          <line
            className="question-visual__clock-tick"
            key={index}
            x1="100"
            y1="20"
            x2="100"
            y2={index % 3 === 0 ? "32" : "27"}
            transform={`rotate(${index * 30} 100 100)`}
          />
        ))}
        <text className="question-visual__clock-number" x="100" y="45" textAnchor="middle">
          12
        </text>
        <text className="question-visual__clock-number" x="159" y="106" textAnchor="middle">
          3
        </text>
        <text className="question-visual__clock-number" x="100" y="169" textAnchor="middle">
          6
        </text>
        <text className="question-visual__clock-number" x="41" y="106" textAnchor="middle">
          9
        </text>
        <line
          className="question-visual__clock-hand question-visual__clock-hand--hour"
          x1="100"
          y1="106"
          x2="100"
          y2="61"
          transform={`rotate(${hourAngle} 100 100)`}
        />
        <line
          className="question-visual__clock-hand question-visual__clock-hand--minute"
          x1="100"
          y1="108"
          x2="100"
          y2="39"
          transform={`rotate(${minuteAngle} 100 100)`}
        />
        <circle className="question-visual__clock-pin" cx="100" cy="100" r="7" />
      </svg>
    </div>
  );
}
