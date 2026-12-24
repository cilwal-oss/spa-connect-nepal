import animate from "tailwindcss-animate";

const c = (v) => `rgb(${v} / <alpha-value>)`;
const h = (v) => `hsl(var(--${v}))`;

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          accent: c("216 155 55"), bronze: c("177 137 92"), cream: c("250 249 248"), dark: c("7 57 55"),
          hover: c("10 56 52"), ink: c("15 41 61"), line: c("227 226 225"), mint: c("230 243 238"),
          mintText: c("19 92 81"), primary: c("14 74 69"), sand: c("244 241 236"), sub: c("85 105 118"),
        },
        border: h("border"), input: h("input"), ring: h("ring"), background: h("background"), foreground: h("foreground"),
        primary: { DEFAULT: h("primary"), foreground: h("primary-foreground") },
        secondary: { DEFAULT: h("secondary"), foreground: h("secondary-foreground") },
        muted: { DEFAULT: h("muted"), foreground: h("muted-foreground") },
        accent: { DEFAULT: h("accent"), foreground: h("accent-foreground") },
        destructive: { DEFAULT: h("destructive"), foreground: h("destructive-foreground") },
        card: { DEFAULT: h("card"), foreground: h("card-foreground") },
        popover: { DEFAULT: h("popover"), foreground: h("popover-foreground") },
      },
      fontFamily: {
        serif: ['"EB Garamond"', "Georgia", "serif"],
        sans: ["Manrope", "system-ui", "sans-serif"],
      },
      borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 2px)", sm: "calc(var(--radius) - 4px)" },
      keyframes: { "fade-up": { "0%": { opacity: 0, transform: "translateY(14px)" }, to: { opacity: 1, transform: "translateY(0)" } } },
      animation: { "fade-up": "fade-up .7s ease-out both" },
    },
  },
  plugins: [animate],
};
