<!-- Nitorel Surf mascot glyph, bobbing on its wave -->
<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" {...$$restProps}>
  <g class="bob">
    <rect x="6" y="6" width="52" height="52" rx="15" stroke="currentColor" stroke-width="4.5" />
    <path
      d="M41 6v13l3.6-2.9 3.6 2.9V6"
      stroke="currentColor"
      stroke-width="3.2"
      stroke-linejoin="round"
    />
    <ellipse class="eye" cx="23" cy="29" rx="4.4" ry="5" fill="currentColor" />
    <ellipse class="eye" cx="41" cy="29" rx="4.4" ry="5" fill="currentColor" />
    <path
      d="M27.5 37c2.6 3.1 6.4 3.1 9 0"
      stroke="currentColor"
      stroke-width="3.6"
      stroke-linecap="round"
    />
  </g>
  <path
    d="M8 50c5-4.5 9.5-4.5 14 0s9.5 4.5 14 0 9.5-4.5 14 0 6 3 6 3"
    stroke="currentColor"
    stroke-width="3.6"
    stroke-linecap="round"
  />
</svg>

<style>
  .bob {
    animation: bob 2.4s ease-in-out infinite;
    transform-origin: 32px 32px;
  }
  .eye {
    animation: blink 4.8s infinite;
    transform-box: fill-box;
    transform-origin: center;
  }
  @keyframes bob {
    0%,
    100% {
      transform: translateY(0) rotate(0deg);
    }
    50% {
      transform: translateY(-2px) rotate(-2deg);
    }
  }
  @keyframes blink {
    0%,
    94%,
    100% {
      transform: scaleY(1);
    }
    96% {
      transform: scaleY(0.1);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .bob,
    .eye {
      animation: none;
    }
  }
</style>
