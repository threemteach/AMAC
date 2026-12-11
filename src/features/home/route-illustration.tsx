import styles from "./shipping-routes.module.css";

export function RouteIllustration({ mode }: { mode: string }) {
  if (mode === "land") {
    return (
      <svg
        className={`${styles.icon} ${styles.iconLand}`}
        viewBox="-24 -12 194 146"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        {/* Scrolling road dashes shown while driving */}
        <g className={styles.roadTrack}>
          <path
            className={styles.roadLine}
            d="M -40 119 H 196"
            stroke="#244B3D"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="16 14"
          />
        </g>

        {/* Speed trails behind the trailer */}
        <g className={styles.speedTrails}>
          <path
            className={styles.speedLine1}
            d="M -22 36 H 0"
            stroke="#244B3D"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            className={styles.speedLine2}
            d="M -16 58 H 2"
            stroke="#244B3D"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>

        <g className={styles.truckRig}>
          {/* Cab and cargo body bounce subtly */}
          <g className={styles.truckBody}>
            <path
              d="M88.676 29.4414H112.112C112.572 29.4414 113.009 29.6446 113.305 29.997L141.31 63.3009C141.546 63.5818 141.676 63.9365 141.676 64.3041V98.0296C141.676 98.8905 140.978 99.5885 140.117 99.5885H121.315C121.347 99.3327 121.371 99.0747 121.387 98.8151C121.403 98.5556 121.411 98.2938 121.411 98.0296C121.411 91.142 115.828 85.5591 108.941 85.5591C102.053 85.5591 96.4701 91.142 96.4701 98.0296C96.4701 98.258 96.4763 98.4848 96.4884 98.7101C96.5043 99.0054 96.5305 99.2985 96.5666 99.5885H88.676C87.8151 99.5885 87.1172 98.8905 87.1172 98.0296V31.0002C87.1172 30.1394 87.8151 29.4414 88.676 29.4414Z"
              strokeWidth="9"
              stroke="#244B3D"
            />
            <path
              d="M87.1176 31V98.0294C87.1176 98.8903 86.4197 99.5882 85.5588 99.5882H54.2899C53.4599 99.5882 52.8235 98.8593 52.8235 98.0294C52.8235 91.1418 47.2402 85.5588 40.3529 85.5588C33.4656 85.5588 27.8824 91.1418 27.8824 98.0294C27.8824 98.8593 27.246 99.5882 26.416 99.5882H11.5C7.63401 99.5882 4.5 96.4542 4.5 92.5882V11.5C4.5 7.63401 7.63401 4.5 11.5 4.5H80.1176C83.9836 4.5 87.1176 7.63401 87.1176 11.5V31Z"
              strokeWidth="9"
              stroke="#244B3D"
            />
          </g>

          {/* Back wheel */}
          <g className={styles.truckWheel}>
            <path
              d="M52.7275 99.588C52.7912 99.0773 52.824 98.5574 52.824 98.0292C52.824 91.1416 47.2407 85.5586 40.3534 85.5586C33.4661 85.5586 27.8828 91.1416 27.8828 98.0292C27.8828 98.5574 27.9156 99.0773 27.9793 99.588C28.7464 105.74 33.994 110.5 40.3534 110.5C46.7128 110.5 51.9604 105.74 52.7275 99.588Z"
              strokeWidth="9"
              stroke="#244B3D"
            />
            <path
              className={styles.wheelSpoke}
              d="M40.3534 91.5 V104.5 M33.8534 98.03 H46.8534"
              stroke="#244B3D"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {/* Front wheel */}
          <g className={styles.truckWheel}>
            <path
              d="M121.315 99.588C121.347 99.3323 121.371 99.0742 121.388 98.8147C121.404 98.5551 121.412 98.2933 121.412 98.0292C121.412 91.1416 115.829 85.5586 108.941 85.5586C102.054 85.5586 96.4707 91.1416 96.4707 98.0292C96.4707 98.2575 96.4768 98.4843 96.489 98.7096C96.5049 99.005 96.5311 99.298 96.5672 99.588C97.3343 105.74 102.582 110.5 108.941 110.5C115.301 110.5 120.548 105.74 121.315 99.588Z"
              strokeWidth="9"
              stroke="#244B3D"
            />
            <path
              className={styles.wheelSpoke}
              d="M108.941 91.5 V104.5 M102.441 98.03 H115.441"
              stroke="#244B3D"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>
    );
  }

  if (mode === "air") {
    return (
      <svg
        className={`${styles.icon} ${styles.iconAir}`}
        viewBox="-22 -18 158 142"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        {/* Drifting clouds in the sky */}
        <g className={styles.skyLayer}>
          <path
            className={styles.cloud1}
            d="M 10 8 C 10 2 18 0 23 3 C 27 -2 36 -1 39 5 C 44 6 46 13 40 16 H 12 C 7 16 6 10 10 8 Z"
            stroke="#244B3D"
            strokeOpacity="0.45"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            className={styles.cloud2}
            d="M 88 94 C 88 89 94 87 99 90 C 103 86 111 87 113 92 C 118 93 119 99 114 102 H 90 C 85 102 84 96 88 94 Z"
            stroke="#244B3D"
            strokeOpacity="0.45"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            className={styles.airStreak1}
            d="M -18 112 L 10 86"
            stroke="#244B3D"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="14 18"
          />
          <path
            className={styles.airStreak2}
            d="M 28 122 L 54 98"
            stroke="#244B3D"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="12 18"
          />
        </g>

        <g className={styles.planeCraft}>
          <path
            d="M7.98711 71.1549H24.3689C24.7037 71.1549 25.0164 70.9872 25.2017 70.7083L34.1494 57.2437C34.4211 56.8348 34.3558 56.2892 33.9953 55.9559L7.60133 31.5601C4.62638 28.8103 7.15447 23.8883 11.1225 24.7047L58.7527 34.504C59.0565 34.5665 59.3722 34.4845 59.6072 34.2819L86.7819 10.8535C89.1057 8.85016 91.9029 7.474 94.9081 6.85573L106.033 4.56702C108.279 4.10484 110.192 6.23208 109.495 8.41715L106.293 18.4571C105.587 20.6689 104.436 22.7128 102.91 24.4628L78.9602 51.9328C78.7732 52.1473 78.6864 52.4312 78.7216 52.7135L84.2516 97.159C84.7319 101.019 79.9769 103.224 77.3407 100.363L52.7042 73.6278C52.364 73.2586 51.8027 73.1989 51.3924 73.4883L36.9877 83.6492C36.7221 83.8365 36.5641 84.1413 36.5641 84.4663V99.3149C36.5641 99.6139 36.4304 99.8971 36.1995 100.087L32.1852 103.391C31.7469 103.751 31.0967 103.675 30.7534 103.223L18.5169 87.1114C18.4578 87.0335 18.3875 86.9647 18.3085 86.9073L4.91332 77.1722C4.49625 76.8691 4.37799 76.2986 4.64021 75.8547L7.1261 71.6463C7.30599 71.3417 7.63339 71.1549 7.98711 71.1549Z"
            strokeWidth="9"
            stroke="#244B3D"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      className={`${styles.icon} ${styles.iconSea}`}
      viewBox="-20 -12 162 146"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.shipCraft}>
        <path
          d="M98.4557 64.8547L59.8624 48.6607L21.5638 64.8547L11.1019 69.2784C10.7712 69.4182 10.54 69.72 10.5051 70.0773C9.75205 77.7886 11.2486 94.6362 23.0805 104.833M59.8624 48.6607V69.5045M104.607 97.7673C111.114 92.256 110.7 77.3407 109.621 70.0496C109.57 69.708 109.343 69.4233 109.025 69.2896L98.4557 64.8547M104.607 97.7673C109.158 97.7673 115.289 101.128 117.5 104.833M104.607 97.7673L101.638 100.188C101.595 100.223 101.56 100.257 101.517 100.292C100.472 101.154 87.0084 110.028 75.4094 110.486C63.4582 110.957 58.9298 99.6884 46.9698 99.887C36.3289 100.064 32.2051 109.219 21.5638 109.072C14.6678 108.977 10.5311 107.95 4.5 104.833M21.5638 64.8547V22.811C21.5638 22.2587 22.0115 21.811 22.5638 21.811H60.2416M98.4557 64.8547L98.9086 22.8218C98.9146 22.2653 98.4651 21.811 97.9086 21.811H60.2416M60.2416 21.811V4.5"
          strokeWidth="9"
          strokeLinecap="round"
          stroke="#244B3D"
        />
      </g>

      {/* Rolling ocean waves beneath the ship */}
      <g className={styles.seaWaves}>
        <path
          className={styles.seaWaveTrack}
          d="M -30 121 Q -15 113 0 121 T 30 121 T 60 121 T 90 121 T 120 121 T 150 121 T 180 121"
          stroke="#244B3D"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
