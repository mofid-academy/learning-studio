# Button Hover

Source design by [@mvp_Subha](https://21st.dev/@mvp_Subha/components/button-hover).

The published site loads prebuilt React chunks through studio-loader.js. Its component styles are inserted there alongside the existing bundle. The TSX files here are for React source projects. Keep them in components/ui so the shadcn Button import and other shared controls use the same path.

For a separate TypeScript and Tailwind workspace, run these commands from a development directory outside this static Pages site.

```sh
npx create-next-app@latest studio-ui --ts --tailwind --app --no-src-dir --import-alias "@/*"
cd studio-ui
npx shadcn@latest init
npx shadcn@latest add button
```

Copy button-hover.tsx and demo.tsx into components/ui next to button.tsx. Keep Tailwind in app/globals.css. Render DemoOne or pass the course opener to Btn09 via onClick. No extra icons, images or context providers are needed.
